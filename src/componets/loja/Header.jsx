import React, { useEffect, useState } from 'react';
import { CONTATO, linkWhatsApp } from '../../config/contato';

const NAV_LINKS = [
  { href: '#produtos', label: 'Produtos' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#contato', label: 'Contato' }
];

const Header = ({ onToggleCart, cartCount, isMenuOpen, onToggleMenu }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="lt-topbar">
        <div className="lt-container lt-topbar__inner">
          <span>
            <i className="fa-solid fa-truck-fast" aria-hidden="true"></i>
            Atendemos empresas, clínicas e residências
          </span>
          <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
            <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
            {CONTATO.whatsappExibicao}
          </a>
        </div>
      </div>

      <header className={`lt-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="lt-container lt-header__inner">
          <a href="#inicio" className="lt-brand" onClick={() => onToggleMenu(false)}>
            <img src="/img/logo.png" alt="" className="lt-brand__logo" />
            <span className="lt-brand__name">
              Limpa<strong>Tech</strong>
            </span>
          </a>

          <nav
            id="lt-nav"
            className={`lt-nav ${isMenuOpen ? 'is-open' : ''}`}
            aria-label="Navegação principal"
          >
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => onToggleMenu(false)}>
                {link.label}
              </a>
            ))}
            <a href="/dashboard" className="lt-nav__login">
              <i className="fa-regular fa-user" aria-hidden="true"></i>
              Área restrita
            </a>
          </nav>

          <div className="lt-header__actions">
            <a href="/dashboard" className="lt-icon-btn lt-hide-mobile" aria-label="Área restrita" title="Área restrita">
              <i className="fa-regular fa-user" aria-hidden="true"></i>
            </a>
            <button type="button" className="lt-cart-btn" onClick={onToggleCart} aria-label={`Abrir lista de orçamento (${cartCount} itens)`}>
              <i className="fa-solid fa-clipboard-list" aria-hidden="true"></i>
              <span className="lt-hide-mobile">Orçamento</span>
              {cartCount > 0 && <span className="lt-cart-btn__badge">{cartCount}</span>}
            </button>
            <button
              type="button"
              className="lt-icon-btn lt-menu-toggle"
              onClick={() => onToggleMenu(!isMenuOpen)}
              aria-expanded={isMenuOpen}
              aria-controls="lt-nav"
              aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              <i className={`fa-solid ${isMenuOpen ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </header>
      {isMenuOpen && <div className="lt-nav-backdrop" onClick={() => onToggleMenu(false)} />}
    </>
  );
};

export default Header;
