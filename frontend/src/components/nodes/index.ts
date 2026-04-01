/**
 * Central registry of all custom React Flow node types.
 * Add new resource node components here to make them available.
 */
import type { NodeTypes } from 'reactflow';
import LambdaNode from './LambdaNode';
import SQSNode from './SQSNode';
import SNSNode from './SNSNode';
import DynamoDBNode from './DynamoDBNode';
import S3Node from './S3Node';
import ApiGatewayNode from './ApiGatewayNode';
import GenericNode from './GenericNode';

export const nodeTypes: NodeTypes = {
  LambdaNode,
  SQSNode,
  SNSNode,
  DynamoDBNode,
  S3Node,
  ApiGatewayNode,
  GenericNode,
};
