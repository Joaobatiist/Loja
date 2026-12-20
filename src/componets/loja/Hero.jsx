import React from 'react';
import { linkWhatsApp } from '../../config/contato';

const Hero = ({ totalProdutos, totalCategorias, loading }) => {
  return (
    <section id="inicio" className="lt-hero">
      <div className="lt-container lt-hero__inner">
        <div className="lt-hero__content">
          <span className="lt-eyebrow">
            <span className="lt-eyebrow__dot" />
            Limpeza geral · Hospitalar · Piscinas
          </span>
          <h1 className="lt-hero__title">
            Produtos de limpeza profissional para o seu <span>negócio</span> e para a sua casa
          </h1>
          <p className="lt-hero__text">
            Monte sua lista com os produtos que precisa e receba o orçamento direto no WhatsApp,
            com atendimento rápido e personalizado.
          </p>
          <div className="lt-hero__ctas">
            <a href="#produtos" className="lt-btn lt-btn--primary lt-btn--lg">
              Ver catálogo
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </a>
            <a
              href={linkWhatsApp('Olá! Gostaria de um orçamento.')}
              target="_blank"
              rel="noopener noreferrer"
              className="lt-btn lt-btn--ghost lt-btn--lg"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
              Falar com um consultor
            </a>
          </div>

          <dl className="lt-hero__stats">
            <div>
              <dt>{loading ? '—' : `${totalProdutos}+`}</dt>
              <dd>produtos no catálogo</dd>
            </div>
            <div>
              <dt>{loading ? '—' : totalCategorias}</dt>
              <dd>categorias</dd>
            </div>
            <div>
              <dt>20+</dt>
              <dd>empresas atendidas</dd>
            </div>
          </dl>
        </div>

        <div className="lt-hero__visual" aria-hidden="true">
          <div className="lt-hero__blob" />
          <div className="lt-hero__card lt-hero__card--main">
            <img src="/img/logo.png" alt="" />
          </div>
          <div className="lt-hero__card lt-hero__card--float lt-hero__card--a">
            <i className="fa-solid fa-hospital"></i>
            <div>
              <strong>Linha hospitalar</strong>
              <span>Higiene e desinfecção</span>
            </div>
          </div>
          <div className="lt-hero__card lt-hero__card--float lt-hero__card--b">
            <i className="fa-solid fa-spray-can-sparkles"></i>
            <div>
              <strong>Aromatização</strong>
              <span>Parceria Capim Cheiroso</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
