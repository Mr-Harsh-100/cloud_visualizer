import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import './SearchBar.css';

interface SearchBarProps {
  onSearch: (stackName: string) => void;
  loading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, loading }) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) onSearch(trimmed);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-bar__input-wrap">
        <Search size={16} className="search-bar__icon" />
        <input
          id="stack-name-input"
          className="search-bar__input"
          type="text"
          placeholder="Enter CloudFormation stack name…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={loading}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <button
        id="search-stack-btn"
        className="search-bar__btn"
        type="submit"
        disabled={loading || !value.trim()}
      >
        {loading ? (
          <Loader2 size={15} className="spin" />
        ) : (
          'Visualize'
        )}
      </button>
    </form>
  );
};

export default SearchBar;
