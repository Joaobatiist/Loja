import React, { useMemo } from 'react';
import ProductCard from './ProductCard';

const SKELETON_COUNT = 8;

export const ProductListSkeleton = () => (
  <div className="lt-grid" aria-busy="true" aria-label="Carregando produtos">
    {Array.from({ length: SKELETON_COUNT }, (_, i) => (
      <div key={i} className="lt-card lt-card--skeleton">
        <div className="lt-card__media lt-shimmer" />
        <div className="lt-card__body">
          <div className="lt-shimmer lt-skel-line lt-skel-line--sm" />
          <div className="lt-shimmer lt-skel-line" />
          <div className="lt-shimmer lt-skel-line lt-skel-line--btn" />
        </div>
      </div>
    ))}
  </div>
);

const ProductList = ({ products, onAddToCart, onOpenCart, cartItems, onClearFilters }) => {
  const cartIds = useMemo(() => new Set(cartItems.map((item) => item.id)), [cartItems]);

  if (products.length === 0) {
    return (
      <div className="lt-empty">
        <span className="lt-empty__icon"><i className="fa-solid fa-box-open" aria-hidden="true"></i></span>
        <h3>Nenhum produto encontrado</h3>
        <p>Tente outro termo de busca ou veja todas as categorias.</p>
        <button type="button" className="lt-btn lt-btn--primary" onClick={onClearFilters}>
          Limpar filtros
        </button>
      </div>
    );
  }

  return (
    <div className="lt-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onOpenCart={onOpenCart}
          isInCart={cartIds.has(product.id)}
        />
      ))}
    </div>
  );
};

export default React.memo(ProductList);
