import React from "react";
import { SearchIcon } from "@/modules/components/icons/index.ts";
import "./searchInput.css";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = React.memo(
  ({
    value,
    onChange,
    placeholder = "Поиск...",
    className = "",
    autoFocus = false,
  }) => {
    return (
      <div className={`search-input ${className}`.trim()}>
        <SearchIcon className="search-input__icon" size={15} />
        <input
          type="text"
          className="search-input__field"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoFocus={autoFocus}
        />
        {value && (
          <button
            type="button"
            className="search-input__clear"
            onClick={() => onChange("")}
            aria-label="Очистить поиск"
          >
            ×
          </button>
        )}
      </div>
    );
  },
);

SearchInput.displayName = "SearchInput";
