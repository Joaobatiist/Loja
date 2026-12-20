import React from 'react';

const ProductFilters = ({ searchTerm, onSearchChange, categories, selectedCategory, onSelectCategory }) => (
  <div className="lt-filters">
    <div className="lt-search">
      <i className="fa-solid fa-magnifying-glass lt-search__icon" aria-hidden="true"></i>
      <input
        type="search"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Buscar por produto ou marca…"
        aria-label="Buscar produtos"
        className="lt-search__input"
      />
      {searchTerm && (
        <button type="button" className="lt-search__clear" onClick={() => onSearchChange('')} aria-label="Limpar busca">
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      )}
    </div>

    <div className="lt-chips" role="tablist" aria-label="Categorias">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={selectedCategory === category}
          className={`lt-chip ${selectedCategory === category ? 'is-active' : ''}`}
          onClick={() => onSelectCategory(category)}
        >
          {category}
        </button>
      ))}
    </div>
  </div>
);

export default ProductFilters;
