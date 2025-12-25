import React from 'react';
import './FilterPanel.css';

const FilterPanel = ({ cities, selectedCity, onCityChange }) => {
  return (
    <div className="filter-panel">
      <div className="filter-group">
        <label className="filter-label">Город</label>
        <div className="city-filters">
          {cities.map(city => (
            <button
              key={city}
              className={`city-filter ${selectedCity === city ? 'active' : ''}`}
              onClick={() => onCityChange(city)}
            >
              {city === 'all' ? 'Все города' : city}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;