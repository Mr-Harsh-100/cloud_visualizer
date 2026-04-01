import React from 'react';
import { X } from 'lucide-react';
import type { ResourceNode } from '../types';
import { RESOURCE_COLORS, RESOURCE_DISPLAY_NAMES } from '../utils/nodeFactory';
import './NodeDetail.css';

interface NodeDetailProps {
  node: ResourceNode;
  onClose: () => void;
}

const NodeDetail: React.FC<NodeDetailProps> = ({ node, onClose }) => {
  const color = RESOURCE_COLORS[node.type] ?? '#95A5A6';
  const displayName = RESOURCE_DISPLAY_NAMES[node.type] ?? node.type;

  return (
    <aside className="node-detail" id="node-detail-panel">
      {/* Header */}
      <div className="nd-header" style={{ borderLeftColor: color }}>
        <div>
          <div className="nd-type" style={{ color }}>{displayName}</div>
          <div className="nd-name">{node.label}</div>
        </div>
        <button className="nd-close" onClick={onClose} id="close-detail-btn">
          <X size={16} />
        </button>
      </div>

      {/* Resource ID */}
      <div className="nd-section">
        <div className="nd-section-title">Resource ID</div>
        <div className="nd-id">{node.id}</div>
      </div>

      {/* Properties */}
      <div className="nd-section">
        <div className="nd-section-title">Properties</div>
        <div className="nd-props">
          {Object.entries(node.properties).map(([k, v]) => (
            <div className="nd-prop" key={k}>
              <span className="nd-prop-key">{k}</span>
              <span className="nd-prop-val">{String(v)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div className="nd-badges">
        {node.canExpand && (
          <span className="nd-badge" style={{ background: `${color}22`, color }}>
            Expandable
          </span>
        )}
        {node.expanded && (
          <span className="nd-badge" style={{ background: '#16a34a22', color: '#4ade80' }}>
            Expanded
          </span>
        )}
      </div>
    </aside>
  );
};

export default NodeDetail;
