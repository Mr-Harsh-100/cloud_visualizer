import React from 'react';
import { CloudCog } from 'lucide-react';
import SearchBar from './SearchBar';
import './Header.css';

interface HeaderProps {
  onSearch: (name: string) => void;
  loading: boolean;
  stackInfo: { name: string; region: string; status: string } | null;
}

const STATUS_COLORS: Record<string, string> = {
  CREATE_COMPLETE:   '#4ade80',
  UPDATE_COMPLETE:   '#60a5fa',
  DELETE_COMPLETE:   '#f87171',
  ROLLBACK_COMPLETE: '#fb923c',
  CREATE_IN_PROGRESS:'#facc15',
};

const Header: React.FC<HeaderProps> = ({ onSearch, loading, stackInfo }) => (
  <header className="app-header" id="app-header">
    <div className="header-brand">
      <CloudCog size={22} className="header-brand__icon" />
      <span className="header-brand__name">CloudFormation Visualizer</span>
      <span className="header-brand__badge">AWS</span>
    </div>

    <div className="header-center">
      <SearchBar onSearch={onSearch} loading={loading} />
    </div>

    <div className="header-meta">
      {stackInfo && (
        <>
          <span className="meta-item">
            <span className="meta-label">Stack</span>
            <span className="meta-value">{stackInfo.name}</span>
          </span>
          <span className="meta-divider" />
          <span className="meta-item">
            <span className="meta-label">Region</span>
            <span className="meta-value">{stackInfo.region}</span>
          </span>
          <span className="meta-divider" />
          <span
            className="meta-status"
            style={{ color: STATUS_COLORS[stackInfo.status] ?? '#9ca3af' }}
          >
            {stackInfo.status}
          </span>
        </>
      )}
    </div>
  </header>
);

export default Header;
