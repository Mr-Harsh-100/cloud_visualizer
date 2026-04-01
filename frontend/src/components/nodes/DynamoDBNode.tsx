import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import type { NodeData } from '../../types';
import './NodeBase.css';

const COLOR = '#4B9EE6';

const DynamoDBNode: React.FC<NodeProps<NodeData>> = ({ data, selected }) => {
  const props = Object.entries(data.properties).slice(0, 3);

  return (
    <div className={`resource-node${selected ? ' selected' : ''}`}
         style={{ borderTopColor: COLOR, borderTopWidth: 2 }}
         onClick={() => data.onSelect?.(data)}>
      <Handle type="target" position={Position.Left} style={{ background: COLOR }} />

      <div className="node-header">
        <div className="node-icon-wrap" style={{ background: `${COLOR}22` }}>
          <img src="/nodeIcons/DynamoDB.svg" alt="DynamoDB" style={{ width: 20, height: 20 }} />
        </div>
        <div className="node-title-group">
          <div className="node-type-label">DynamoDB</div>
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

      <Handle type="source" position={Position.Right} style={{ background: COLOR }} />
    </div>
  );
};

export default DynamoDBNode;
