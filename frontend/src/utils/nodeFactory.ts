import type { ResourceType } from '../types';

// ─── Node colour palette ──────────────────────────────────────────────────────

export const RESOURCE_COLORS: Record<ResourceType, string> = {
  Lambda:        '#FF9900',
  SQS:           '#9B59B6',
  SNS:           '#E91E8C',
  DynamoDB:      '#4B9EE6',
  S3:            '#3FB549',
  ApiGateway:    '#00BCD4',
  EventBridge:   '#F4B942',
  StepFunctions: '#E74C3C',
  RDS:           '#1A73E8',
  ElastiCache:   '#E67E22',
  CloudWatch:    '#27AE60',
  IAM:           '#7F8C8D',
  Generic:       '#95A5A6',
};

// ─── Node display labels ──────────────────────────────────────────────────────

export const RESOURCE_DISPLAY_NAMES: Record<ResourceType, string> = {
  Lambda:        'Lambda',
  SQS:           'SQS Queue',
  SNS:           'SNS Topic',
  DynamoDB:      'DynamoDB',
  S3:            'S3 Bucket',
  ApiGateway:    'API Gateway',
  EventBridge:   'EventBridge',
  StepFunctions: 'Step Functions',
  RDS:           'RDS',
  ElastiCache:   'ElastiCache',
  CloudWatch:    'CloudWatch',
  IAM:           'IAM',
  Generic:       'Resource',
};

// ─── React Flow node type string map ─────────────────────────────────────────
// Maps ResourceType → custom node component name registered in nodeTypes

export function getNodeComponentType(resourceType: ResourceType): string {
  const map: Record<ResourceType, string> = {
    Lambda:        'LambdaNode',
    SQS:           'SQSNode',
    SNS:           'SNSNode',
    DynamoDB:      'DynamoDBNode',
    S3:            'S3Node',
    ApiGateway:    'ApiGatewayNode',
    EventBridge:   'GenericNode',
    StepFunctions: 'GenericNode',
    RDS:           'GenericNode',
    ElastiCache:   'GenericNode',
    CloudWatch:    'GenericNode',
    IAM:           'GenericNode',
    Generic:       'GenericNode',
  };
  return map[resourceType] ?? 'GenericNode';
}
