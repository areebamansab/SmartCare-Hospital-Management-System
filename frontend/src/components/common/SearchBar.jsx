
import "./SearchBar.css";

function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  onClear
}) {
  const handleClear = () => {
    onChange("");

    if (onClear) {
      onClear();
    }
  };

  return (
    <div className="search-bar">
      <span className="search-icon" aria-hidden="true">
        ⌕
      </span>

      <input
        type="text"
        name="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />

      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}

export default SearchBar;
