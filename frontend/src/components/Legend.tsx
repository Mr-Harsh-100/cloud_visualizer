import React, { useMemo } from 'react';
import type { Node } from 'reactflow';
import { RESOURCE_COLORS, RESOURCE_DISPLAY_NAMES } from '../utils/nodeFactory';
import type { NodeData, ResourceType } from '../types';
import './Legend.css';

interface LegendProps {
  nodes: Node<NodeData>[];
}

const Legend: React.FC<LegendProps> = ({ nodes }) => {
  const showTypes = useMemo(() => {
    const typesSet = new Set<ResourceType>();
    for (const node of nodes) {
      if (node.data?.type) {
        typesSet.add(node.data.type);
      }
    }
    return Array.from(typesSet).sort();
  }, [nodes]);

  if (showTypes.length === 0) return null;

  return (
    <div className="legend" id="graph-legend">
      <div className="legend__title">Resources</div>
      {showTypes.map((type) => (
        <div className="legend__item" key={type}>
          <span className="legend__dot" style={{ background: RESOURCE_COLORS[type] ?? '#95A5A6' }} />
          <span className="legend__label">{RESOURCE_DISPLAY_NAMES[type] ?? type}</span>
        </div>
      ))}
    </div>
  );
};

export default Legend;
