import React from 'react';
import { Handle, Position } from 'reactflow';
import { Box } from 'lucide-react';
import type { NodeProps } from 'reactflow';
import type { NodeData } from '../../types';
import { RESOURCE_COLORS, RESOURCE_DISPLAY_NAMES } from '../../utils/nodeFactory';
import './NodeBase.css';

const GenericNode: React.FC<NodeProps<NodeData>> = ({ data, selected }) => {
  const color = RESOURCE_COLORS[data.type] ?? '#95A5A6';
  const displayName = RESOURCE_DISPLAY_NAMES[data.type] ?? data.type;
  const props = Object.entries(data.properties).slice(0, 3);

  return (
    <div className={`resource-node${selected ? ' selected' : ''}`}
         style={{ borderTopColor: color, borderTopWidth: 2 }}
         onClick={() => data.onSelect?.(data)}>
      <Handle type="target" position={Position.Left} style={{ background: color }} />

      <div className="node-header">
        <div className="node-icon-wrap" style={{ background: `${color}22` }}>
          <Box size={16} color={color} />
        </div>
        <div className="node-title-group">
          <div className="node-type-label">{displayName}</div>
          <div className="node-label" title={data.label}>{data.label}</div>
        </div>
      </div>

      <div className="node-body">
        {props.map(([k, v]) => (
          <div className="node-prop" key={k}>
            <span className="prop-key">{k}</span>
            <span className="prop-val" title={String(v)}>{String(v)}</span>
          </div>
        ))}
      </div>

      <Handle type="source" position={Position.Right} style={{ background: color }} />
    </div>
  );
};

export default GenericNode;
