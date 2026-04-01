import React from 'react';
import { Handle, Position } from 'reactflow';
import { ChevronDown } from 'lucide-react';
import type { NodeProps } from 'reactflow';
import type { NodeData } from '../../types';
import './NodeBase.css';

const COLOR = '#E91E8C';

const SNSNode: React.FC<NodeProps<NodeData>> = ({ data, selected }) => {
  const props = Object.entries(data.properties).slice(0, 3);

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!data.expanded) {
      data.onExpand?.(data.id, data.type);
    }
  };

  return (
    <div className={`resource-node${selected ? ' selected' : ''}`}
         style={{ borderTopColor: COLOR, borderTopWidth: 2 }}
         onClick={() => data.onSelect?.(data)}>
      <Handle type="target" position={Position.Left} style={{ background: COLOR }} />

      <div className="node-header">
        <div className="node-icon-wrap" style={{ background: `${COLOR}22` }}>
          <img src="/nodeIcons/SNS.svg" alt="SNS" style={{ width: 20, height: 20 }} />
        </div>
        <div className="node-title-group">
          <div className="node-type-label">SNS Topic</div>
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

      {data.canExpand && (
        <button
          className={`expand-btn${data.expanded ? ' expanded' : ''}`}
          style={{ borderColor: `${COLOR}55`, color: COLOR }}
          onClick={handleExpand}
        >
          <ChevronDown size={12} />
          {data.expanded ? 'Subscribers Loaded' : 'Show Subscribers'}
        </button>
      )}

      <Handle type="source" position={Position.Right} style={{ background: COLOR }} />
    </div>
  );
};

export default SNSNode;
