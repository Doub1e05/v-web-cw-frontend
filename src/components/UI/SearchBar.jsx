import React, { useState } from 'react';
import './SearchBar.css';

const SearchBar = ({ onSearch, placeholder = "Поиск..." }) => {
    const [query, setQuery] = useState('');

    const handleChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        onSearch(value);
    };

    const handleClear = () => {
        setQuery('');
        onSearch('');
    };

    return (
        <div className="modern-search">
            <div className="search-icon">
                🔍
            </div>
            <input
                type="text"
                value={query}
                onChange={handleChange}
                placeholder={placeholder}
                className="search-input"
            />
            {query && (
                <button 
                    onClick={handleClear} 
                    className="clear-button"
                    aria-label="Очистить поиск"
                >
                    ×
                </button>
            )}
        </div>
    );
};

export default SearchBar;