import React, { useEffect, useRef } from 'react';
import { linkWhatsApp } from '../../config/contato';

const Catalog = ({ cartItems, onRemoveItem, onUpdateQuantity, onClearCart, isOpen, onClose }) => {
  const closeRef = useRef(null);
  const totalUnidades = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Fecha com ESC, trava a rolagem do fundo e foca o botão de fechar
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKey = (e) => e.key === 'Escape' && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const handleConsultPrice = () => {
    const productList = cartItems
      .map((item) => `• ${item.quantity}x ${item.name}${item.brand ? ` (${item.brand})` : ''}`)
      .join('\n');

    window.open(
      linkWhatsApp(`Olá! Gostaria de um orçamento dos seguintes itens:\n\n${productList}`),
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className={`lt-drawer-overlay ${isOpen ? 'is-open' : ''}`} onClick={onClose} aria-hidden={!isOpen}>
      <aside
        className={`lt-drawer ${isOpen ? 'is-open' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-drawer-title"
      >
        <header className="lt-drawer__header">
          <div>
            <h2 id="lt-drawer-title">Lista de orçamento</h2>
            <p>
              {cartItems.length === 0
                ? 'Nenhum item ainda'
                : `${cartItems.length} ${cartItems.length === 1 ? 'produto' : 'produtos'} · ${totalUnidades} ${totalUnidades === 1 ? 'unidade' : 'unidades'}`}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="lt-icon-btn lt-icon-btn--muted" aria-label="Fechar lista">
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </header>

        {cartItems.length === 0 ? (
          <div className="lt-drawer__empty">
            <span className="lt-empty__icon"><i className="fa-solid fa-clipboard-list" aria-hidden="true"></i></span>
            <h3>Sua lista está vazia</h3>
            <p>Adicione produtos do catálogo para solicitar um orçamento pelo WhatsApp.</p>
            <a href="#produtos" className="lt-btn lt-btn--primary" onClick={onClose}>
              Explorar produtos
            </a>
          </div>
        ) : (
          <>
            <ul className="lt-drawer__list">
              {cartItems.map((item) => (
                <li key={item.id} className="lt-line">
                  <div className="lt-line__thumb">
                    {item.image ? (
                      <img src={item.image} alt="" loading="lazy" />
                    ) : (
                      <i className="fa-solid fa-pump-soap" aria-hidden="true"></i>
                    )}
                  </div>
                  <div className="lt-line__info">
                    <span className="lt-line__brand">{item.brand}</span>
                    <span className="lt-line__name">{item.name}</span>
                    <div className="lt-stepper">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity === 1}
                        aria-label={`Diminuir quantidade de ${item.name}`}
                      >
                        <i className="fa-solid fa-minus" aria-hidden="true"></i>
                      </button>
                      <input
                        type="number"
                        min="1"
                        inputMode="numeric"
                        value={item.quantity}
                        onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value, 10) || 1)}
                        aria-label={`Quantidade de ${item.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Aumentar quantidade de ${item.name}`}
                      >
                        <i className="fa-solid fa-plus" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="lt-icon-btn lt-icon-btn--danger"
                    aria-label={`Remover ${item.name}`}
                  >
                    <i className="fa-regular fa-trash-can" aria-hidden="true"></i>
                  </button>
                </li>
              ))}
            </ul>

            <footer className="lt-drawer__footer">
              <p className="lt-drawer__note">
                <i className="fa-solid fa-circle-info" aria-hidden="true"></i>
                Os preços e prazos são enviados pelo nosso time no WhatsApp.
              </p>
              <button type="button" onClick={handleConsultPrice} className="lt-btn lt-btn--whatsapp lt-btn--block lt-btn--lg">
                <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                Solicitar orçamento
              </button>
              <button type="button" onClick={onClearCart} className="lt-link-btn">
                Limpar lista
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
};

export default Catalog;
