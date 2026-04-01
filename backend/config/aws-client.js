import { fromIni } from "@aws-sdk/credential-providers";
import { STSClient, AssumeRoleCommand } from "@aws-sdk/client-sts";
import { CloudFormationClient } from "@aws-sdk/client-cloudformation";
import { LambdaClient } from "@aws-sdk/client-lambda";
import { SQSClient } from "@aws-sdk/client-sqs";
import { SNSClient } from "@aws-sdk/client-sns";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { APIGatewayClient } from "@aws-sdk/client-api-gateway";
import { EventBridgeClient } from "@aws-sdk/client-eventbridge";
import { SFNClient } from "@aws-sdk/client-sfn";
import { ElastiCacheClient } from "@aws-sdk/client-elasticache";
import { RDSClient } from "@aws-sdk/client-rds";
import { CloudWatchClient } from "@aws-sdk/client-cloudwatch";
import { IAMClient } from "@aws-sdk/client-iam";
import { KinesisClient } from "@aws-sdk/client-kinesis";
import { config } from "./config.js";
import { sessionManager } from "./session.js";

// Create STS client using the "wickes" profile
const getBaseSTSClient = () => {
  return new STSClient({
    region: process.env.REGION,
    credentials: fromIni({ profile: process.env.PROFILE })
  });
};

const baseSTS = getBaseSTSClient();

export const assumeRole = async (mfaCode) => {
  const command = new AssumeRoleCommand({
    RoleArn: config.roleArn,
    RoleSessionName: "api-session",
    SerialNumber: config.mfaSerial,
    TokenCode: mfaCode,
    DurationSeconds: config.sessionDuration
  });
  
  return await baseSTS.send(command);
};

export const getCloudFormationClient = () => {
  const session = sessionManager.get();
  
  if (!session) return null;
  
  return new CloudFormationClient({
    region: config.region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getLambdaClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new LambdaClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getSQSClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new SQSClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getSNSClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new SNSClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getDynamoDBClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new DynamoDBClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getS3Client = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new S3Client({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getAPIGatewayClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new APIGatewayClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getEventBridgeClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new EventBridgeClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getSFNClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new SFNClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getElastiCacheClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new ElastiCacheClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getRDSClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new RDSClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getCloudWatchClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new CloudWatchClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getIAMClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new IAMClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};

export const getKinesisClient = (region) => {
  const session = sessionManager.get();

  if (!session) return null;

  return new KinesisClient({
    region,
    credentials: {
      accessKeyId: session.accessKeyId,
      secretAccessKey: session.secretAccessKey,
      sessionToken: session.sessionToken
    }
  });
};