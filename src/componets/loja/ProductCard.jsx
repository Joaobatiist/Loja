import React, { useState } from 'react';

const ProductCard = ({ product, onAddToCart, onOpenCart, isInCart }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = product.image && !imgFailed;

  return (
    <article className="lt-card">
      <div className="lt-card__media">
        {showImage ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="lt-card__placeholder" aria-hidden="true">
            <i className="fa-solid fa-pump-soap"></i>
          </div>
        )}
        {product.category && <span className="lt-card__badge">{product.category}</span>}
      </div>

      <div className="lt-card__body">
        <p className="lt-card__brand">{product.brand}</p>
        <h3 className="lt-card__name" title={product.name}>{product.name}</h3>

        {isInCart ? (
          <button type="button" className="lt-btn lt-btn--added lt-btn--block" onClick={onOpenCart}>
            <i className="fa-solid fa-check" aria-hidden="true"></i>
            Na lista
          </button>
        ) : (
          <button type="button" className="lt-btn lt-btn--outline lt-btn--block" onClick={() => onAddToCart(product)}>
            <i className="fa-solid fa-plus" aria-hidden="true"></i>
            Adicionar à lista
          </button>
        )}
      </div>
    </article>
  );
};

export default React.memo(ProductCard);
