import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  type Node,
  type Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { nodeTypes } from './nodes';
import Legend from './Legend';
import type { NodeData } from '../types';
import './CloudFormationCanvas.css';

interface CloudFormationCanvasProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  onNodesChange?: (changes: unknown[]) => void;
}

const CloudFormationCanvas: React.FC<CloudFormationCanvasProps> = ({
  nodes,
  edges,
}) => {
  const minimapStyle = {
    background: '#0d1117',
    border: '1px solid rgba(255,255,255,0.06)',
  };

  const minimapNodeColor = useCallback((node: Node<NodeData>) => {
    const colors: Record<string, string> = {
      LambdaNode:     '#FF9900',
      SQSNode:        '#9B59B6',
      SNSNode:        '#E91E8C',
      DynamoDBNode:   '#4B9EE6',
      S3Node:         '#3FB549',
      ApiGatewayNode: '#00BCD4',
      GenericNode:    '#95A5A6',
    };
    return colors[node.type ?? ''] ?? '#95A5A6';
  }, []);

  return (
    <div className="canvas-wrap" id="flow-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="rgba(255,255,255,0.06)"
        />
        <Controls
          style={{
            background: 'rgba(13,17,23,0.9)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8,
          }}
        />
        <MiniMap
          style={minimapStyle}
          nodeColor={minimapNodeColor}
          maskColor="rgba(0,0,0,0.5)"
        />
        <Legend nodes={nodes} />
      </ReactFlow>
    </div>
  );
};

export default CloudFormationCanvas;
