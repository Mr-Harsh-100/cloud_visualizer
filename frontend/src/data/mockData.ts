import type { StackResponse, ExpandResponse } from '../types';

// ─── Sample CloudFormation Stack ──────────────────────────────────────────────
// Simulates a real-world stack with:
//   API Gateway → Lambda (handler) → SQS → Lambda (processor)
//                                   ↓
//                              DynamoDB + SNS (expandable)

export const MOCK_STACK_RESPONSE: StackResponse = {
  stackName: 'my-serverless-app',
  region: 'us-east-1',
  status: 'CREATE_COMPLETE',
  nodes: [
    {
      id: 'apigw-1',
      type: 'ApiGateway',
      label: 'API Gateway',
      properties: {
        Name: 'my-api',
        Stage: 'prod',
        Protocol: 'HTTP',
        Endpoint: 'https://abc123.execute-api.us-east-1.amazonaws.com/prod',
      },
    },
    {
      id: 'lambda-handler',
      type: 'Lambda',
      label: 'RequestHandler',
      properties: {
        FunctionName: 'my-app-request-handler',
        Runtime: 'nodejs20.x',
        MemorySize: 256,
        Timeout: 30,
        Handler: 'src/handler.main',
      },
    },
    {
      id: 'sqs-1',
      type: 'SQS',
      label: 'Orders Queue',
      properties: {
        QueueName: 'orders-queue',
        VisibilityTimeout: 60,
        MessageRetentionPeriod: 345600,
        MaxReceiveCount: 3,
      },
    },
    {
      id: 'lambda-processor',
      type: 'Lambda',
      label: 'OrderProcessor',
      properties: {
        FunctionName: 'my-app-order-processor',
        Runtime: 'nodejs20.x',
        MemorySize: 512,
        Timeout: 60,
        Handler: 'src/processor.main',
      },
    },
    {
      id: 'dynamo-1',
      type: 'DynamoDB',
      label: 'Orders Table',
      properties: {
        TableName: 'orders',
        BillingMode: 'PAY_PER_REQUEST',
        PartitionKey: 'orderId (String)',
        StreamEnabled: true,
      },
    },
    {
      id: 'sns-1',
      type: 'SNS',
      label: 'Notification Topic',
      properties: {
        TopicName: 'order-notifications',
        DisplayName: 'Order Notifications',
        Subscriptions: 3,
      },
      canExpand: true,
    },
    {
      id: 's3-1',
      type: 'S3',
      label: 'Assets Bucket',
      properties: {
        BucketName: 'my-app-assets-bucket',
        Versioning: 'Enabled',
        Region: 'us-east-1',
        AccessControl: 'Private',
      },
    },
  ],
  edges: [
    {
      id: 'e1',
      source: 'apigw-1',
      target: 'lambda-handler',
      label: 'invoke',
      edgeType: 'invoke',
    },
    {
      id: 'e2',
      source: 'lambda-handler',
      target: 'sqs-1',
      label: 'send',
      edgeType: 'write',
    },
    {
      id: 'e3',
      source: 'sqs-1',
      target: 'lambda-processor',
      label: 'trigger',
      edgeType: 'trigger',
    },
    {
      id: 'e4',
      source: 'lambda-processor',
      target: 'dynamo-1',
      label: 'read/write',
      edgeType: 'write',
    },
    {
      id: 'e5',
      source: 'lambda-processor',
      target: 'sns-1',
      label: 'publish',
      edgeType: 'write',
    },
    {
      id: 'e6',
      source: 'lambda-handler',
      target: 's3-1',
      label: 'read',
      edgeType: 'read',
    },
  ],
};

// ─── SNS Expansion Mock ───────────────────────────────────────────────────────
// Fetched when user clicks "Expand" on the SNS node

export const MOCK_SNS_EXPAND: ExpandResponse = {
  nodes: [
    {
      id: 'lambda-email',
      type: 'Lambda',
      label: 'EmailProcessor',
      properties: {
        FunctionName: 'my-app-email-processor',
        Runtime: 'nodejs20.x',
        MemorySize: 128,
        Timeout: 15,
        Handler: 'src/email.main',
      },
    },
    {
      id: 'sqs-archive',
      type: 'SQS',
      label: 'Archive Queue',
      properties: {
        QueueName: 'notifications-archive',
        VisibilityTimeout: 30,
        MessageRetentionPeriod: 1209600,
        MaxReceiveCount: 5,
      },
    },
    {
      id: 'lambda-sms',
      type: 'Lambda',
      label: 'SMSProcessor',
      properties: {
        FunctionName: 'my-app-sms-processor',
        Runtime: 'nodejs20.x',
        MemorySize: 128,
        Timeout: 10,
        Handler: 'src/sms.main',
      },
    },
  ],
  edges: [
    {
      id: 'exp-e1',
      source: 'sns-1',
      target: 'lambda-email',
      label: 'subscribe',
      edgeType: 'subscribe',
    },
    {
      id: 'exp-e2',
      source: 'sns-1',
      target: 'sqs-archive',
      label: 'subscribe',
      edgeType: 'subscribe',
    },
    {
      id: 'exp-e3',
      source: 'sns-1',
      target: 'lambda-sms',
      label: 'subscribe',
      edgeType: 'subscribe',
    },
  ],
};

// ─── Per-node Expand Registry ─────────────────────────────────────────────────
// Add additional node IDs here as needed for other expandable resources

export const MOCK_EXPAND_REGISTRY: Record<string, ExpandResponse> = {
  'sns-1': MOCK_SNS_EXPAND,
};
