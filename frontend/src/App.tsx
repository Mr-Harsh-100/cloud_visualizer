import React, { useEffect } from 'react';
import { ReactFlowProvider } from 'reactflow';
import Header from './components/Header';
import CloudFormationCanvas from './components/CloudFormationCanvas';
import NodeDetail from './components/NodeDetail';
import { useCloudFormation } from './hooks/useCloudFormation';
import './App.css';

const App: React.FC = () => {
  const {
    nodes,
    edges,
    isPending,
    error,
    stackInfo,
    selectedNode,
    setSelectedNode,
    loadStack,
    handleExpandNode,
  } = useCloudFormation();

  // Auto-load sample stack on mount
  useEffect(() => {
    loadStack('my-serverless-app');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Inject onExpand into node data so nodes can call back to the hook
  const nodesWithCallbacks = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      onExpand: handleExpandNode,
      onSelect: setSelectedNode,
    },
  }));

  return (
    <div className="app-shell">
      <Header
        onSearch={loadStack}
        loading={isPending}
        stackInfo={stackInfo}
      />

      <div className="app-body">
        {/* Loading overlay */}
        {isPending && (
          <div className="loading-overlay" id="loading-overlay">
            <div className="loading-spinner" />
            <span className="loading-text">Fetching stack resources…</span>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="error-banner" id="error-banner">
            {error}
          </div>
        )}

        {/* Empty state */}
        {!isPending && nodes.length === 0 && !error && (
          <div className="empty-state" id="empty-state">
            <div className="empty-state__icon">☁️</div>
            <div className="empty-state__title">No resources to display</div>
            <div className="empty-state__sub">
              Enter a CloudFormation stack name and click Visualize
            </div>
          </div>
        )}

        {/* Main canvas */}
        <ReactFlowProvider>
          <CloudFormationCanvas
            nodes={nodesWithCallbacks}
            edges={edges}
          />
        </ReactFlowProvider>

        {/* Node detail panel */}
        {selectedNode && (
          <NodeDetail
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    </div>
  );
};

export default App;
