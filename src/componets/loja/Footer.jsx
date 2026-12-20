import React from 'react';
import { CONTATO, linkWhatsApp } from '../../config/contato';

const Footer = () => (
  <footer className="lt-footer">
    <div className="lt-container lt-footer__grid">
      <div className="lt-footer__brand">
        <a href="#inicio" className="lt-brand lt-brand--light">
          <img src="/img/logo.png" alt="" className="lt-brand__logo" />
          <span className="lt-brand__name">Limpa<strong>Tech</strong></span>
        </a>
        <p>Produtos de limpeza geral, hospitalar, piscinas e aromatização de ambientes.</p>
      </div>

      <div>
        <h4>Navegação</h4>
        <ul>
          <li><a href="#produtos">Produtos</a></li>
          <li><a href="#como-funciona">Como funciona</a></li>
          <li><a href="#sobre">Sobre</a></li>
          <li><a href="#contato">Contato</a></li>
        </ul>
      </div>

      <div>
        <h4>Atendimento</h4>
        <ul>
          <li>
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
              <i className="fa-brands fa-whatsapp" aria-hidden="true"></i> {CONTATO.whatsappExibicao}
            </a>
          </li>
          <li>
            <a href={`mailto:${CONTATO.email}`}>
              <i className="fa-regular fa-envelope" aria-hidden="true"></i> E-mail
            </a>
          </li>
          <li>
            <a href={CONTATO.instagram} target="_blank" rel="noopener noreferrer">
              <i className="fa-brands fa-instagram" aria-hidden="true"></i> {CONTATO.instagramUsuario}
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div className="lt-footer__bottom">
      <div className="lt-container">
        <span>© {new Date().getFullYear()} {CONTATO.empresa}. Todos os direitos reservados.</span>
        <span>CNPJ {CONTATO.cnpj}</span>
      </div>
    </div>
  </footer>
);

export default Footer;
