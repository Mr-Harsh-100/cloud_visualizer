// ─── Resource Types ───────────────────────────────────────────────────────────

export type ResourceType =
  | 'Lambda'
  | 'SQS'
  | 'SNS'
  | 'DynamoDB'
  | 'S3'
  | 'ApiGateway'
  | 'EventBridge'
  | 'StepFunctions'
  | 'RDS'
  | 'ElastiCache'
  | 'CloudWatch'
  | 'IAM'
  | 'Generic';

// ─── Resource Node ────────────────────────────────────────────────────────────

export interface ResourceNode {
  id: string;
  type: ResourceType;
  label: string;
  /** Human-readable display properties shown in the detail panel */
  properties: Record<string, string | number | boolean>;
  /** Whether this node supports expansion to fetch downstream resources */
  canExpand?: boolean;
  /** True after expansion has been triggered */
  expanded?: boolean;
}

// ─── Resource Edge ────────────────────────────────────────────────────────────

export interface ResourceEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  /** Relationship type for styling */
  edgeType?: 'trigger' | 'subscribe' | 'read' | 'write' | 'invoke';
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface StackResponse {
  stackName: string;
  region: string;
  status: string;
  nodes: ResourceNode[];
  edges?: ResourceEdge[];
}

export interface ExpandResponse {
  nodes: ResourceNode[];
  edges: ResourceEdge[];
}

// ─── React Flow Extended Types ────────────────────────────────────────────────

export interface NodeData extends ResourceNode {
  /** Callback to trigger expansion (injected by canvas) */
  onExpand?: (id: string, type: ResourceType) => void;
  /** Callback to select a node for detail panel */
  onSelect?: (node: ResourceNode) => void;
  isSelected?: boolean;
}
