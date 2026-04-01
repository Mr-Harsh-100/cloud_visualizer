import { useCallback, useState, useTransition } from 'react';
import type { Edge, Node } from 'reactflow';
import { fetchStack, expandNode as apiExpandNode } from '../api/cloudformation';
import type { NodeData, ResourceNode } from '../types';
import { applyDagreLayout } from '../utils/graphLayout';
import { getNodeComponentType } from '../utils/nodeFactory';

// ─── Converters ───────────────────────────────────────────────────────────────

function toFlowNode(
  resource: ResourceNode,
  onExpand: (id: string, type: string) => void,
  onSelect: (node: ResourceNode) => void
): Node<NodeData> {
  return {
    id: resource.id,
    type: getNodeComponentType(resource.type),
    position: { x: 0, y: 0 }, // overwritten by layout
    data: {
      ...resource,
      onExpand,
      onSelect,
    },
  };
}

function toFlowEdge(edge: {
  id: string;
  source: string;
  target: string;
  label?: string;
  edgeType?: string;
}): Edge {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    type: 'smoothstep',
    animated: edge.edgeType === 'trigger' || edge.edgeType === 'invoke',
    style: { stroke: '#4b5563', strokeWidth: 2 },
    labelStyle: { fill: '#9ca3af', fontSize: 11 },
    labelBgPadding: [4, 2],
    labelBgBorderRadius: 4,
    labelBgStyle: { fill: '#1f2937', fillOpacity: 0.9 },
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseCloudFormationReturn {
  nodes: Node<NodeData>[];
  edges: Edge[];
  isPending: boolean;
  error: string | null;
  stackInfo: { name: string; region: string; status: string } | null;
  selectedNode: ResourceNode | null;
  setSelectedNode: (node: ResourceNode | null) => void;
  loadStack: (stackName: string) => Promise<void>;
  handleExpandNode: (nodeId: string, nodeType: string) => Promise<void>;
}

export function useCloudFormation(): UseCloudFormationReturn {
  const [nodes, setNodes] = useState<Node<NodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [stackInfo, setStackInfo] = useState<{
    name: string;
    region: string;
    status: string;
  } | null>(null);
  const [selectedNode, setSelectedNode] = useState<ResourceNode | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  
  const [isPending, startTransition] = useTransition();

  // ── handleExpandNode ────────────────────────────────────────────────────────

  const handleExpandNode = useCallback(
    async (nodeId: string, nodeType: string) => {
      if (expandedIds.has(nodeId)) return;

      startTransition(async () => {
        try {
          const response = await apiExpandNode(nodeId, nodeType);

          setNodes((prevNodes) => {
            // Mark the expanded node
            const updated = prevNodes.map((n) =>
              n.id === nodeId ? { ...n, data: { ...n.data, expanded: true } } : n
            );

            const newFlowNodes = response.nodes.map((r) =>
              toFlowNode(r, handleExpandNode, setSelectedNode)
            );

            const merged = [...updated, ...newFlowNodes];
            const mergedEdges = [
              ...edges,
              ...response.edges?.map(toFlowEdge),
            ];

            const laid = applyDagreLayout(merged, mergedEdges);
            // Update edges in a separate state set below
            return laid;
          });

          setEdges((prev) => [...prev, ...response.edges?.map(toFlowEdge)]);
          setExpandedIds((prev) => new Set([...prev, nodeId]));
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to expand node');
        }
      });
    },
    [expandedIds, edges, startTransition]
  );

  // ── loadStack ───────────────────────────────────────────────────────────────

  const loadStack = useCallback(
    async (stackName: string) => {
      setError(null);
      setSelectedNode(null);
      setExpandedIds(new Set());

      startTransition(async () => {
        try {
          const response = await fetchStack(stackName);
          setStackInfo({
            name: response.stackName,
            region: response.region,
            status: response.status,
          });

          const flowEdges = response.edges?.map(toFlowEdge);
          const flowNodes = response.nodes.map((r) =>
            toFlowNode(r, handleExpandNode, setSelectedNode)
          );
          const laidOut = applyDagreLayout(flowNodes, flowEdges);

          setNodes(laidOut);
          setEdges(flowEdges);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load stack');
        }
      });
    },
    [handleExpandNode, startTransition]
  );

  return {
    nodes,
    edges,
    isPending,
    error,
    stackInfo,
    selectedNode,
    setSelectedNode,
    loadStack,
    handleExpandNode,
  };
}
