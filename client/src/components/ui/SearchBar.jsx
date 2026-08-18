import { Search, X } from 'lucide-react';
import Spinner from './Spinner.jsx';

const SearchBar = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search…',
  isLoading = false,
  className = '',
  autoFocus = false,
  onFocus,
  onBlur,
}) => {
  return (
    <div className={`search-bar-wrapper ${className}`}>
      <div className="search-bar">
        <Search size={18} className="search-bar-icon" />
        <input
          type="text"
          className="search-bar-input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoFocus={autoFocus}
          onFocus={onFocus}
          onBlur={onBlur}
          aria-label={placeholder}
          autoComplete="off"
        />
        {isLoading && (
          <span className="search-bar-spinner">
            <Spinner size="sm" />
          </span>
        )}
        {!isLoading && value && (
          <button
            className="search-bar-clear"
            onClick={onClear}
            aria-label="Clear search"
            type="button"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
