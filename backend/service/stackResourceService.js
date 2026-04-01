import {
  ListStackResourcesCommand,
} from "@aws-sdk/client-cloudformation";
import { GetBucketLocationCommand, GetBucketVersioningCommand, GetBucketAclCommand } from "@aws-sdk/client-s3";
import { GetFunctionCommand } from "@aws-sdk/client-lambda";
import { GetQueueAttributesCommand } from "@aws-sdk/client-sqs";
import { GetTopicAttributesCommand } from "@aws-sdk/client-sns";
import { DescribeTableCommand } from "@aws-sdk/client-dynamodb";
import { GetRestApiCommand } from "@aws-sdk/client-api-gateway";
import { DescribeRuleCommand, ListEventBusesCommand } from "@aws-sdk/client-eventbridge";
import { DescribeStateMachineCommand } from "@aws-sdk/client-sfn";
import { DescribeDBInstancesCommand } from "@aws-sdk/client-rds";
import { DescribeCacheClustersCommand } from "@aws-sdk/client-elasticache";
import { DescribeAlarmsCommand } from "@aws-sdk/client-cloudwatch";
import { GetRoleCommand } from "@aws-sdk/client-iam";
import { DescribeStreamCommand } from "@aws-sdk/client-kinesis";

import {
  getCloudFormationClient,
  getLambdaClient,
  getSQSClient,
  getSNSClient,
  getDynamoDBClient,
  getS3Client,
  getAPIGatewayClient,
  getEventBridgeClient,
  getSFNClient,
  getRDSClient,
  getElastiCacheClient,
  getCloudWatchClient,
  getIAMClient,
  getKinesisClient
} from "../config/aws-client.js";

/**
 * Extract region from ARN if present
 */
function extractRegionFromArn(arn) {
  if (arn && arn.startsWith('arn:aws:')) {
    const parts = arn.split(':');
    // Skip iam and s3 which are global services
    return parts[3] !== 'iam' && parts[3] !== 's3' ? parts[3] : null;
  }
  return null;
}

/**
 * Extract name from ARN based on service
 */
function extractNameFromArn(arn, service) {
  if (!arn || !arn.startsWith('arn:aws:')) return arn;

  const parts = arn.split(':');
  const resource = parts[5] || '';

  switch (service) {
    case 'lambda':
      // Format: arn:aws:lambda:region:account:function:function-name:version
      const functionParts = resource.split(':');
      return functionParts[1] || resource;
    case 'iam':
      // Format: arn:aws:iam::account:role/role-name
      return resource.split('/').pop();
    case 'sns':
      return resource.split(':').pop();
    case 'sqs':
      return resource.split(':').pop();
    default:
      return resource.split('/').pop() || resource;
  }
}

/**
 * Extract Lambda function info from ARN (improved version)
 */
function extractFunctionInfoFromArn(arn) {
  if (!arn || !arn.startsWith('arn:aws:lambda:')) return null;
  
  // ARN format: arn:aws:lambda:region:account:function:function-name:version
  const parts = arn.split(':');
  if (parts.length < 7) return null;
  
  const region = parts[3];
  const resourcePart = parts[6];
  const resourceParts = resourcePart.split(':');
  
  // Handle different ARN formats
  let functionName = null;
  let version = null;
  let isVersion = false;
  
  if (resourceParts[0] === 'function') {
    functionName = resourceParts[1];
    if (resourceParts.length > 2) {
      version = resourceParts[2];
      isVersion = true;
    }
  } else {
    // Some ARNs might be in different format
    functionName = resourceParts[0];
    if (resourceParts.length > 1) {
      version = resourceParts[1];
      isVersion = true;
    }
  }
  
  // Clean function name - remove any trailing version indicators
  if (functionName && functionName.includes(':')) {
    const nameParts = functionName.split(':');
    functionName = nameParts[0];
  }
  
  return {
    region: region,
    functionName: functionName,
    version: version,
    isVersion: isVersion,
    fullArn: arn,
  };
}

/**
 * Determine the correct region for a resource
 */
function determineResourceRegion(physicalId, stackRegion, defaultRegion = "us-east-1") {
  // First try to extract from ARN
  const arnRegion = extractRegionFromArn(physicalId);
  if (arnRegion) return arnRegion;

  // Check for region hints in the physical ID
  const regionMatch = physicalId.match(/(?:eu|us|ap|sa|ca)-(?:west|east|north|south|central)-[0-9]/);
  if (regionMatch) return regionMatch[0];

  // Use stack region or default
  return stackRegion || defaultRegion;
}

// Map CloudFormation resource types → simplified type and a fetcher function
const resourceHandlers = {
"AWS::Lambda::Function": {
  type: "Lambda",
  fetcher: async (physicalId, region, stackRegion) => {
    // First, try to extract info from ARN if it's an ARN
    const arnInfo = extractFunctionInfoFromArn(physicalId);
    let effectiveRegion = region || stackRegion || "us-east-1";
    let functionName = physicalId;
    
    if (arnInfo) {
      effectiveRegion = arnInfo.region;
      functionName = arnInfo.functionName;
    } else {
      // If it's not an ARN, determine region from the physical ID
      effectiveRegion = determineResourceRegion(physicalId, stackRegion, "us-east-1");
      
      // Clean up function name - remove any stack-specific suffixes
      if (functionName.includes('-')) {
        const parts = functionName.split('-');
        // Check if the last part looks like a random suffix
        const lastPart = parts[parts.length - 1];
        if (/^[A-Z0-9]{8,}$/.test(lastPart)) {
          functionName = parts.slice(0, -1).join('-');
        }
      }
    }
    
    console.log(`Fetching Lambda function - Name: ${functionName}, Region: ${effectiveRegion}, Original: ${physicalId}`);
    
    const client = getLambdaClient(effectiveRegion);
    if (!client) throw new Error(`No active session for Lambda in region ${effectiveRegion}`);
    
    try {
      const data = await client.send(new GetFunctionCommand({ FunctionName: functionName }));
      const config = data.Configuration;
      return {
        id: config.FunctionArn,
        label: config.FunctionName,
        type: "Lambda",
        properties: {
          FunctionName: config.FunctionName,
          FunctionArn: config.FunctionArn,
          Runtime: config.Runtime,
          Handler: config.Handler,
          MemorySize: config.MemorySize,
          Timeout: config.Timeout,
          Role: config.Role,
          LastModified: config.LastModified,
          Description: config.Description || '',
          Environment: config.Environment?.Variables || {},
          Architectures: config.Architectures,
          CodeSize: config.CodeSize,
          Version: config.Version,
          Region: effectiveRegion,
          CodeSha256: config.CodeSha256,
        },
      };
    } catch (err) {
      console.error(`Error fetching Lambda function ${functionName} in region ${effectiveRegion}:`, err.message);
      
      // If function not found and the name contains a version, try without version
      if (err.message.includes('not found') && functionName.includes(':')) {
        const baseName = functionName.split(':')[0];
        try {
          const data = await client.send(new GetFunctionCommand({ FunctionName: baseName }));
          const config = data.Configuration;
          return {
            id: config.FunctionArn,
            label: `${config.FunctionName} (version not found)`,
            type: "Lambda",
            properties: {
              ...config,
              Region: effectiveRegion,
              warning: `Function ${functionName} not found, showing ${config.FunctionName} instead`,
            },
          };
        } catch (fallbackErr) {
          // Fallback failed
        }
      }
      
      return {
        id: physicalId,
        label: functionName,
        type: "Lambda",
        properties: { 
          error: err.message,
          attemptedRegion: effectiveRegion,
          attemptedFunctionName: functionName,
          physicalId: physicalId,
        },
      };
    }
  },
},

"AWS::Lambda::Version": {
  type: "Lambda",
  fetcher: async (physicalId, region, stackRegion) => {
    let effectiveRegion = region || stackRegion || "us-east-1";
    let functionName = null;
    let version = 'latest';
    let originalArn = physicalId;
    
    console.log(`Processing Lambda Version - Physical ID: ${physicalId}`);
    
    // Handle ARN format: arn:aws:lambda:region:account:function:function-name:version
    if (physicalId.startsWith('arn:aws:lambda:')) {
      const parts = physicalId.split(':');
      
      if (parts.length >= 7) {
        // Region is at index 3
        effectiveRegion = parts[3];
        
        // Get the resource part (everything after the 6th colon)
        // This could be "function:function-name:version" or "function:function-name"
        const resourcePart = parts.slice(6).join(':');
        
        // Now split by colon to get function and version
        const resourceParts = resourcePart.split(':');
        
        console.log(`Resource parts: ${JSON.stringify(resourceParts)}`);
        
        // Format: ["function", "function-name", "version"] or ["function", "function-name"]
        if (resourceParts[0] === 'function') {
          functionName = resourceParts[1];
          if (resourceParts.length >= 3) {
            version = resourceParts[2];
          }
        } else {
          // Handle alternative format
          functionName = resourceParts[0];
          if (resourceParts.length >= 2) {
            version = resourceParts[1];
          }
        }
        
        console.log(`Parsed - Function: ${functionName}, Version: ${version}, Region: ${effectiveRegion}`);
      }
    } else {
      // If not an ARN, try to extract function name from physical ID
      functionName = physicalId;
      effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
    }
    
    // Validate we have a function name
    if (!functionName || functionName === 'function') {
      console.error(`Could not extract function name from physicalId: ${physicalId}`);
      return {
        id: physicalId,
        label: physicalId,
        type: "Lambda",
        properties: { 
          error: "Could not extract function name from ARN",
          originalArn: physicalId,
          attemptedRegion: effectiveRegion,
          debug: {
            arnParts: physicalId.split(':'),
          },
        },
      };
    }
    
    const client = getLambdaClient(effectiveRegion);
    if (!client) throw new Error(`No active session for Lambda in region ${effectiveRegion}`);
    
    try {
      // First, try to get the function with just the name (without version)
      console.log(`Attempting to get Lambda function: ${functionName} in region ${effectiveRegion}`);
      const data = await client.send(new GetFunctionCommand({ FunctionName: functionName }));
      const config = data.Configuration;
      
      // Try to get the specific version if it's not latest
      let versionConfig = null;
      let versionExists = false;
      
      if (version !== 'latest' && version !== '$LATEST' && version !== '1') {
        try {
          console.log(`Attempting to get specific version: ${version}`);
          const versionData = await client.send(new GetFunctionCommand({ 
            FunctionName: functionName,
            Qualifier: version 
          }));
          versionConfig = versionData.Configuration;
          versionExists = true;
          console.log(`Found version ${version}`);
        } catch (versionErr) {
          console.log(`Version ${version} not found, using latest:`, versionErr.message);
          versionExists = false;
        }
      } else {
        // If version is 1 or latest, just use the main function
        versionExists = true;
      }
      
      const activeConfig = versionConfig || config;
      const displayVersion = versionExists ? (version === '1' ? '1' : version) : 'latest';
      
      return {
        id: activeConfig.FunctionArn,
        label: `${activeConfig.FunctionName}${versionExists ? ` (version: ${displayVersion})` : ''}`,
        type: "Lambda",
        properties: {
          FunctionName: activeConfig.FunctionName,
          FunctionArn: activeConfig.FunctionArn,
          Runtime: activeConfig.Runtime,
          Handler: activeConfig.Handler,
          MemorySize: activeConfig.MemorySize,
          Timeout: activeConfig.Timeout,
          Role: activeConfig.Role,
          LastModified: activeConfig.LastModified,
          Description: activeConfig.Description || '',
          Environment: activeConfig.Environment?.Variables || {},
          Architectures: activeConfig.Architectures,
          CodeSize: activeConfig.CodeSize,
          Version: displayVersion,
          Region: effectiveRegion,
          ...(versionConfig && versionConfig.CodeSha256 !== config.CodeSha256 && {
            VersionCodeSha256: versionConfig.CodeSha256,
          }),
          ...(!versionExists && version !== 'latest' && {
            warning: `Version ${version} not found, showing latest version instead`,
          }),
        },
      };
    } catch (err) {
      console.error(`Error fetching Lambda version for ${functionName} in region ${effectiveRegion}:`, err.message);
      
      // If function not found, try to get it by the full ARN
      if (err.message.includes('not found') && physicalId.includes(':')) {
        try {
          // Extract just the function name without the version
          const functionNameOnly = functionName;
          const data = await client.send(new GetFunctionCommand({ FunctionName: functionNameOnly }));
          const config = data.Configuration;
          
          return {
            id: config.FunctionArn,
            label: `${config.FunctionName} (version: ${version} - not found, showing latest)`,
            type: "Lambda",
            properties: {
              FunctionName: config.FunctionName,
              FunctionArn: config.FunctionArn,
              Runtime: config.Runtime,
              Handler: config.Handler,
              MemorySize: config.MemorySize,
              Timeout: config.Timeout,
              Role: config.Role,
              LastModified: config.LastModified,
              Version: 'latest',
              Region: effectiveRegion,
              warning: `Version ${version} not found, showing latest version instead`,
              originalRequestedVersion: version,
            },
          };
        } catch (fallbackErr) {
          console.error(`Fallback also failed: ${fallbackErr.message}`);
        }
      }
      
      return {
        id: physicalId,
        label: functionName || physicalId,
        type: "Lambda",
        properties: { 
          error: err.message,
          attemptedRegion: effectiveRegion,
          attemptedFunctionName: functionName,
          version: version,
          originalArn: physicalId,
        },
      };
    }
  },
},

 "AWS::Lambda::Permission": {
  type: "LambdaPermission",
  fetcher: async (physicalId, region, stackRegion) => {
    // Try to extract useful information from the permission resource
    const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
    
    // Parse the permission name to extract function and source
    let functionName = null;
    let sourceArn = null;
    let action = null;
    
    // Common patterns: FunctionNamePermissionSourceRandom
    // Example: activeSkuPersistLambdaPermissionEventsRuleSchedule1
    const patterns = [
      /(.*)LambdaPermission(.*)/i,
      /(.*)Permission(.*)/i,
    ];
    
    for (const pattern of patterns) {
      const match = physicalId.match(pattern);
      if (match) {
        functionName = match[1];
        sourceArn = match[2];
        break;
      }
    }
    
    // Clean up function name
    if (functionName) {
      // Remove stack name prefix if present
      functionName = functionName.replace(/^[a-z0-9-]+-/, '');
    }
    
    return {
      id: physicalId,
      label: physicalId,
      type: "LambdaPermission",
      properties: {
        message: "Lambda permission resource - this grants another AWS service permission to invoke a Lambda function",
        resourceId: physicalId,
        region: effectiveRegion,
        ...(functionName && { 
          likelyTargetFunction: functionName,
          note: "This permission likely grants invoke access to the Lambda function"
        }),
        ...(sourceArn && { 
          likelySource: sourceArn,
        }),
        howToGetDetails: "Use AWS CLI: aws lambda get-policy --function-name <function-name>",
      },
    };
  },
},

  // Enhanced EventBridge handler with full event bus support
  "AWS::Events::Rule": {
    type: "EventBridge",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getEventBridgeClient(effectiveRegion);
      if (!client) throw new Error(`No active session for EventBridge in region ${effectiveRegion}`);

      try {
        // Clean the rule name - remove random suffixes
        let ruleName = physicalId;

        // Strategy 1: Remove random suffix (pattern: -XXXXX where X are random chars)
        const randomSuffixMatch = physicalId.match(/-[A-Z0-9]{8,}$/);
        if (randomSuffixMatch) {
          ruleName = physicalId.substring(0, randomSuffixMatch.index);
        }

        // Strategy 2: If it contains stack name pattern, try to get the base name
        if (ruleName === physicalId && physicalId.includes('-')) {
          const parts = physicalId.split('-');
          // Try removing the last part if it looks like random characters
          const lastPart = parts[parts.length - 1];
          if (/^[A-Z0-9]{8,}$/.test(lastPart)) {
            ruleName = parts.slice(0, -1).join('-');
          }
        }

        // First, try to find the rule on the default event bus
        let ruleFound = false;
        let ruleData = null;
        let eventBusName = 'default';

        try {
          ruleData = await client.send(new DescribeRuleCommand({ Name: ruleName }));
          ruleFound = true;
          eventBusName = ruleData.EventBusName || 'default';
        } catch (defaultBusError) {
          // Rule not on default bus, try to find it on custom event buses
          console.log(`Rule ${ruleName} not found on default bus, searching custom buses...`);

          try {
            // List all event buses
            let nextToken = undefined;
            let customBusesFound = false;

            do {
              const listBusesCommand = new ListEventBusesCommand({
                NextToken: nextToken,
                Limit: 50
              });
              const buses = await client.send(listBusesCommand);

              if (buses.EventBuses && buses.EventBuses.length > 0) {
                for (const bus of buses.EventBuses) {
                  // Skip default bus as we already tried it
                  if (bus.Name === 'default') continue;

                  try {
                    const data = await client.send(new DescribeRuleCommand({
                      Name: ruleName,
                      EventBusName: bus.Name
                    }));

                    ruleFound = true;
                    ruleData = data;
                    eventBusName = bus.Name;
                    customBusesFound = true;
                    console.log(`Found rule ${ruleName} on event bus: ${bus.Name}`);
                    break;
                  } catch (busError) {
                    // Rule not on this bus, continue searching
                    continue;
                  }
                }
              }

              nextToken = buses.NextToken;
            } while (nextToken && !customBusesFound);

          } catch (listError) {
            console.error(`Error listing event buses: ${listError.message}`);
          }
        }

        if (!ruleFound || !ruleData) {
          // Rule not found on any bus
          return {
            id: physicalId,
            label: physicalId,
            type: "EventBridge",
            properties: {
              error: `Rule "${ruleName}" not found on any event bus in region ${effectiveRegion}`,
              attemptedName: ruleName,
              originalPhysicalId: physicalId,
              region: effectiveRegion,
              note: "The rule may have been deleted or created with a different name",
            },
          };
        }

        // Parse event pattern if present
        let eventPattern = 'N/A';
        if (ruleData.EventPattern) {
          try {
            const parsedPattern = JSON.parse(ruleData.EventPattern);
            eventPattern = JSON.stringify(parsedPattern, null, 2);
          } catch (e) {
            eventPattern = ruleData.EventPattern;
          }
        }

        // Get additional rule details
        const ruleDetails = {
          Name: ruleData.Name,
          Arn: ruleData.Arn,
          State: ruleData.State,
          EventBusName: eventBusName,
          Region: effectiveRegion,
          Description: ruleData.Description || '',
          ScheduleExpression: ruleData.ScheduleExpression || 'N/A',
          EventPattern: eventPattern,
          RoleArn: ruleData.RoleArn || 'N/A',
          ManagedBy: ruleData.ManagedBy || 'N/A',
        };

        // If it's a scheduled rule, get schedule details
        if (ruleData.ScheduleExpression) {
          ruleDetails.ScheduleType = 'Scheduled';
          ruleDetails.ScheduleExpression = ruleData.ScheduleExpression;
        }

        // If it's an event pattern rule, get pattern details
        if (ruleData.EventPattern) {
          ruleDetails.ScheduleType = 'Event Pattern';
          try {
            const pattern = JSON.parse(ruleData.EventPattern);
            ruleDetails.Source = pattern.source || 'N/A';
            ruleDetails.DetailType = pattern['detail-type'] || 'N/A';
          } catch (e) {
            // Ignore parsing errors
          }
        }

        // Try to get targets for this rule (requires additional permission)
        try {
          const { ListTargetsByRuleCommand } = await import("@aws-sdk/client-eventbridge");
          const targetsCommand = new ListTargetsByRuleCommand({
            Rule: ruleData.Name,
            EventBusName: eventBusName,
          });
          const targetsData = await client.send(targetsCommand);

          if (targetsData.Targets && targetsData.Targets.length > 0) {
            ruleDetails.Targets = targetsData.Targets.map(target => ({
              Id: target.Id,
              Arn: target.Arn,
              Input: target.Input ? JSON.parse(target.Input) : null,
              InputTransformer: target.InputTransformer,
              RetryPolicy: target.RetryPolicy,
              DeadLetterConfig: target.DeadLetterConfig,
            }));
          }
        } catch (targetsError) {
          // Targets might not be accessible due to permissions
          ruleDetails.TargetsError = targetsError.message;
        }

        return {
          id: ruleData.Arn,
          label: ruleData.Name,
          type: "EventBridge",
          properties: ruleDetails,
        };

      } catch (err) {
        console.error(`Error fetching EventBridge rule ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "EventBridge",
          properties: {
            error: err.message,
            attemptedName: physicalId,
            region: effectiveRegion,
            timestamp: new Date().toISOString(),
          },
        };
      }
    },
  },

  // Add EventBus resource handler for completeness
  "AWS::Events::EventBus": {
    type: "EventBridge",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getEventBridgeClient(effectiveRegion);
      if (!client) throw new Error(`No active session for EventBridge in region ${effectiveRegion}`);

      try {
        // Event bus ARN is typically the physical ID
        const eventBusArn = physicalId;
        const eventBusName = eventBusArn.split('/').pop() || eventBusArn.split(':').pop();

        // Get event bus details
        const { DescribeEventBusCommand } = await import("@aws-sdk/client-eventbridge");
        const data = await client.send(new DescribeEventBusCommand({ Name: eventBusName }));

        return {
          id: data.Arn,
          label: data.Name,
          type: "EventBridge",
          properties: {
            Name: data.Name,
            Arn: data.Arn,
            Policy: data.Policy ? JSON.parse(data.Policy) : null,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching EventBus ${physicalId}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "EventBridge",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::Logs::LogGroup": {
    type: "CloudWatchLogs",
    fetcher: async (physicalId, region, stackRegion) => {
      return {
        id: physicalId,
        label: physicalId.split('/').pop(),
        type: "CloudWatchLogs",
        properties: {
          message: "CloudWatch Log Group - additional details would require logs:DescribeLogGroups permission",
          logGroupName: physicalId,
          region: region || stackRegion,
        },
      };
    },
  },

  "AWS::SQS::Queue": {
    type: "SQS",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getSQSClient(effectiveRegion);
      if (!client) throw new Error(`No active session for SQS in region ${effectiveRegion}`);

      try {
        const data = await client.send(
          new GetQueueAttributesCommand({
            QueueUrl: physicalId,
            AttributeNames: ["All"],
          })
        );
        const attrs = data.Attributes;
        return {
          id: attrs.QueueArn,
          label: physicalId.split("/").pop(),
          type: "SQS",
          properties: {
            VisibilityTimeout: attrs.VisibilityTimeout,
            MessageRetentionPeriod: attrs.MessageRetentionPeriod,
            DelaySeconds: attrs.DelaySeconds,
            ReceiveMessageWaitTimeSeconds: attrs.ReceiveMessageWaitTimeSeconds,
            Arn: attrs.QueueArn,
            FifoQueue: attrs.FifoQueue === 'true',
            ContentBasedDeduplication: attrs.ContentBasedDeduplication === 'true',
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching SQS queue ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId.split("/").pop(),
          type: "SQS",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::SNS::Topic": {
    type: "SNS",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getSNSClient(effectiveRegion);
      if (!client) throw new Error(`No active session for SNS in region ${effectiveRegion}`);

      try {
        const data = await client.send(new GetTopicAttributesCommand({ TopicArn: physicalId }));
        return {
          id: physicalId,
          label: physicalId.split(":").pop(),
          type: "SNS",
          properties: {
            ...data.Attributes,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching SNS topic ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId.split(":").pop(),
          type: "SNS",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::DynamoDB::Table": {
    type: "DynamoDB",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getDynamoDBClient(effectiveRegion);
      if (!client) throw new Error(`No active session for DynamoDB in region ${effectiveRegion}`);

      try {
        const data = await client.send(new DescribeTableCommand({ TableName: physicalId }));
        const table = data.Table;
        return {
          id: table.TableArn,
          label: table.TableName,
          type: "DynamoDB",
          properties: {
            TableStatus: table.TableStatus,
            ProvisionedThroughput: {
              ReadCapacityUnits: table.ProvisionedThroughput?.ReadCapacityUnits,
              WriteCapacityUnits: table.ProvisionedThroughput?.WriteCapacityUnits,
            },
            ItemCount: table.ItemCount,
            TableSizeBytes: table.TableSizeBytes,
            KeySchema: table.KeySchema,
            GlobalSecondaryIndexes: table.GlobalSecondaryIndexes?.length || 0,
            BillingModeSummary: table.BillingModeSummary,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching DynamoDB table ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "DynamoDB",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::S3::Bucket": {
    type: "S3",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getS3Client(effectiveRegion);
      if (!client) throw new Error(`No active session for S3 in region ${effectiveRegion}`);

      try {
        const locationData = await client.send(new GetBucketLocationCommand({ Bucket: physicalId }));
        const bucketRegion = locationData.LocationConstraint || "us-east-1";
        const regionClient = getS3Client(bucketRegion);
        if (!regionClient) throw new Error(`No active session for bucket region ${bucketRegion}`);

        const [versioningData, aclData] = await Promise.all([
          regionClient.send(new GetBucketVersioningCommand({ Bucket: physicalId })),
          regionClient.send(new GetBucketAclCommand({ Bucket: physicalId })),
        ]);

        const versioningStatus = versioningData.Status || "Disabled";
        const acl = aclData.Grants ? "Custom" : "Private";

        return {
          id: `arn:aws:s3:::${physicalId}`,
          label: physicalId,
          type: "S3",
          properties: {
            BucketName: physicalId,
            Region: bucketRegion,
            Versioning: versioningStatus,
            AccessControl: acl,
            Owner: aclData.Owner?.DisplayName,
          },
        };
      } catch (err) {
        console.error(`Error fetching S3 bucket ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: `arn:aws:s3:::${physicalId}`,
          label: physicalId,
          type: "S3",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::ApiGateway::RestApi": {
    type: "ApiGateway",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getAPIGatewayClient(effectiveRegion);
      if (!client) throw new Error(`No active session for API Gateway in region ${effectiveRegion}`);

      try {
        const data = await client.send(new GetRestApiCommand({ restApiId: physicalId }));
        return {
          id: data.id,
          label: data.name,
          type: "ApiGateway",
          properties: {
            Description: data.description,
            CreatedDate: data.createdDate,
            ApiKeySource: data.apiKeySource,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching API Gateway ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "ApiGateway",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::StepFunctions::StateMachine": {
    type: "StepFunctions",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getSFNClient(effectiveRegion);
      if (!client) throw new Error(`No active session for Step Functions in region ${effectiveRegion}`);

      try {
        const data = await client.send(new DescribeStateMachineCommand({ stateMachineArn: physicalId }));
        return {
          id: data.stateMachineArn,
          label: data.name,
          type: "StepFunctions",
          properties: {
            status: data.status,
            definition: data.definition.substring(0, 200) + (data.definition.length > 200 ? "..." : ""),
            roleArn: data.roleArn,
            creationDate: data.creationDate,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching StepFunctions state machine ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "StepFunctions",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::RDS::DBInstance": {
    type: "RDS",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getRDSClient(effectiveRegion);
      if (!client) throw new Error(`No active session for RDS in region ${effectiveRegion}`);

      try {
        const data = await client.send(new DescribeDBInstancesCommand({ DBInstanceIdentifier: physicalId }));
        const instance = data.DBInstances[0];
        if (!instance) throw new Error("Instance not found");
        return {
          id: instance.DBInstanceArn,
          label: instance.DBInstanceIdentifier,
          type: "RDS",
          properties: {
            Engine: instance.Engine,
            EngineVersion: instance.EngineVersion,
            DBInstanceClass: instance.DBInstanceClass,
            DBInstanceStatus: instance.DBInstanceStatus,
            AllocatedStorage: instance.AllocatedStorage,
            Endpoint: instance.Endpoint,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching RDS instance ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "RDS",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::ElastiCache::CacheCluster": {
    type: "ElastiCache",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getElastiCacheClient(effectiveRegion);
      if (!client) throw new Error(`No active session for ElastiCache in region ${effectiveRegion}`);

      try {
        const data = await client.send(new DescribeCacheClustersCommand({ CacheClusterId: physicalId }));
        const cluster = data.CacheClusters[0];
        if (!cluster) throw new Error("Cluster not found");
        return {
          id: cluster.ARN,
          label: cluster.CacheClusterId,
          type: "ElastiCache",
          properties: {
            Engine: cluster.Engine,
            EngineVersion: cluster.EngineVersion,
            CacheNodeType: cluster.CacheNodeType,
            NumCacheNodes: cluster.NumCacheNodes,
            CacheClusterStatus: cluster.CacheClusterStatus,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching ElastiCache cluster ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "ElastiCache",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::CloudWatch::Alarm": {
    type: "CloudWatch",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getCloudWatchClient(effectiveRegion);
      if (!client) throw new Error(`No active session for CloudWatch in region ${effectiveRegion}`);

      try {
        const data = await client.send(new DescribeAlarmsCommand({ AlarmNames: [physicalId] }));
        const alarm = data.MetricAlarms[0];
        if (!alarm) throw new Error("Alarm not found");
        return {
          id: alarm.AlarmArn,
          label: alarm.AlarmName,
          type: "CloudWatch",
          properties: {
            AlarmDescription: alarm.AlarmDescription,
            AlarmConfigurationUpdatedTimestamp: alarm.AlarmConfigurationUpdatedTimestamp,
            ActionsEnabled: alarm.ActionsEnabled,
            StateValue: alarm.StateValue,
            MetricName: alarm.MetricName,
            Namespace: alarm.Namespace,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching CloudWatch alarm ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "CloudWatch",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  "AWS::IAM::Role": {
    type: "IAM",
    fetcher: async (physicalId, region, stackRegion) => {
      const client = getIAMClient();
      if (!client) throw new Error("No active session for IAM");

      try {
        // Extract role name from ARN if it's an ARN
        const roleName = extractNameFromArn(physicalId, 'iam');

        const data = await client.send(new GetRoleCommand({ RoleName: roleName }));
        const role = data.Role;

        // Decode the assume role policy document
        let decodedPolicy = role.AssumeRolePolicyDocument;
        try {
          decodedPolicy = JSON.parse(decodeURIComponent(role.AssumeRolePolicyDocument));
        } catch (e) {
          // Keep as is if parsing fails
        }

        return {
          id: role.Arn,
          label: role.RoleName,
          type: "IAM",
          properties: {
            Path: role.Path,
            CreateDate: role.CreateDate,
            Description: role.Description || '',
            AssumeRolePolicyDocument: decodedPolicy,
            MaxSessionDuration: role.MaxSessionDuration,
          },
        };
      } catch (err) {
        console.error(`Error fetching IAM role ${physicalId}:`, err.message);
        return {
          id: physicalId,
          label: extractNameFromArn(physicalId, 'iam') || physicalId,
          type: "IAM",
          properties: {
            error: err.message,
          },
        };
      }
    },
  },

  "AWS::Kinesis::Stream": {
    type: "Kinesis",
    fetcher: async (physicalId, region, stackRegion) => {
      const effectiveRegion = determineResourceRegion(physicalId, stackRegion, region);
      const client = getKinesisClient(effectiveRegion);
      if (!client) throw new Error(`No active session for Kinesis in region ${effectiveRegion}`);

      try {
        const data = await client.send(new DescribeStreamCommand({ StreamName: physicalId }));
        const stream = data.StreamDescription;
        return {
          id: stream.StreamARN,
          label: stream.StreamName,
          type: "Kinesis",
          properties: {
            StreamStatus: stream.StreamStatus,
            RetentionPeriodHours: stream.RetentionPeriodHours,
            ShardCount: stream.Shards ? stream.Shards.length : 0,
            StreamModeDetails: stream.StreamModeDetails,
            Region: effectiveRegion,
          },
        };
      } catch (err) {
        console.error(`Error fetching Kinesis stream ${physicalId} in region ${effectiveRegion}:`, err.message);
        return {
          id: physicalId,
          label: physicalId,
          type: "Kinesis",
          properties: {
            error: err.message,
            region: effectiveRegion,
          },
        };
      }
    },
  },

  // Fallback for other resource types
  Generic: {
    type: "Generic",
    fetcher: async (physicalId, region, stackRegion) => ({
      id: physicalId,
      label: physicalId,
      type: "Generic",
      properties: {
        message: "No detailed properties available for this resource type",
        resourceId: physicalId,
        resourceType: "unknown",
      },
    }),
  },
};

/**
 * Fetches all resources of a CloudFormation stack and enriches them with detailed properties.
 * @param {string} stackName - Name of the CloudFormation stack
 * @param {string} region - AWS region (defaults to env or us-east-1)
 * @returns {Promise<Array>} List of resources with id, type, label, properties
 */
async function getStackResourcesWithDetails(stackName, region = process.env.AWS_REGION || "us-east-1") {
  const cloudformation = getCloudFormationClient();
  if (!cloudformation) throw new Error("No active session for CloudFormation");

  const resources = [];
  const seenResources = new Set(); // Track seen resources to avoid duplicates

  let nextToken;
  do {
    const command = new ListStackResourcesCommand({
      StackName: stackName,
      NextToken: nextToken,
    });
    const data = await cloudformation.send(command);

    // Process each resource
    for (const summary of data.StackResourceSummaries || []) {
      const physicalId = summary.PhysicalResourceId;
      if (!physicalId) continue;

      // Skip duplicate resources
      const resourceKey = `${summary.ResourceType}:${physicalId}`;
      if (seenResources.has(resourceKey)) continue;
      seenResources.add(resourceKey);

      const cfType = summary.ResourceType;
      const handler = resourceHandlers[cfType] || resourceHandlers.Generic;

      let detailed;
      try {
        // Pass the stack region and physical ID to the fetcher
        detailed = await handler.fetcher(physicalId, region, region);
      } catch (err) {
        console.error(`Failed to fetch details for ${cfType} ${physicalId}:`, err.message);
        detailed = {
          id: physicalId,
          label: physicalId,
          type: handler.type,
          properties: {
            error: err.message,
            resourceType: cfType,
          },
        };
      }

      resources.push({
        id: detailed.id,
        type: detailed.type || handler.type,
        label: detailed.label,
        properties: detailed.properties,
        cloudFormationType: cfType, // Keep original CF type for reference
        resourceStatus: summary.ResourceStatus,
        lastUpdatedTimestamp: summary.LastUpdatedTimestamp,
      });
    }

    nextToken = data.NextToken;
  } while (nextToken);

  return resources;
}

/**
 * Debug function to identify problematic resources
 * @param {string} stackName - Name of the CloudFormation stack
 * @param {string} region - AWS region
 * @returns {Promise<Object>} Debug information
 */
async function debugResourceLookup(stackName, region = process.env.AWS_REGION || "us-east-1") {
  const resources = await getStackResourcesWithDetails(stackName, region);

  // Group by type and identify problematic resources
  const problematic = resources.filter(r => r.properties && r.properties.error);
  const successful = resources.filter(r => !(r.properties && r.properties.error));

  // Group by type
  const byType = {};
  resources.forEach(r => {
    if (!byType[r.type]) byType[r.type] = [];
    byType[r.type].push(r);
  });

  console.log("\n=== Resource Summary ===");
  console.log(`Total Resources: ${resources.length}`);
  console.log(`Successful: ${successful.length}`);
  console.log(`Problematic: ${problematic.length}`);

  console.log("\n=== Resources by Type ===");
  Object.keys(byType).sort().forEach(type => {
    const total = byType[type].length;
    const errors = byType[type].filter(r => r.properties?.error).length;
    console.log(`${type}: ${total} (${errors} errors)`);
  });

  if (problematic.length > 0) {
    console.log("\n=== Problematic Resources ===");
    problematic.forEach((r, idx) => {
      console.log(`\n${idx + 1}. Type: ${r.type} (${r.cloudFormationType})`);
      console.log(`   ID: ${r.id}`);
      console.log(`   Label: ${r.label}`);
      console.log(`   Status: ${r.resourceStatus}`);
      console.log(`   Error: ${r.properties.error}`);
      if (r.properties.attemptedRegion) {
        console.log(`   Attempted Region: ${r.properties.attemptedRegion}`);
      }
      if (r.properties.attemptedFunctionName) {
        console.log(`   Attempted Function: ${r.properties.attemptedFunctionName}`);
      }
    });
  }

  return {
    total: resources.length,
    successful: successful.length,
    problematic: problematic.length,
    resources: resources,
    byType: byType,
    problematicList: problematic,
  };
}

export { getStackResourcesWithDetails, debugResourceLookup, resourceHandlers };