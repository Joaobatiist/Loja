import React from 'react';

const PASSOS = [
  {
    icon: 'fa-magnifying-glass',
    title: 'Encontre os produtos',
    text: 'Pesquise por nome ou marca e filtre por categoria.'
  },
  {
    icon: 'fa-clipboard-list',
    title: 'Monte sua lista',
    text: 'Adicione os itens e ajuste as quantidades que você precisa.'
  },
  {
    icon: 'fa-whatsapp',
    brand: true,
    title: 'Receba o orçamento',
    text: 'Envie a lista pelo WhatsApp e receba preços e prazos.'
  }
];

const ComoFunciona = () => (
  <section id="como-funciona" className="lt-steps-section">
    <div className="lt-container">
      <ol className="lt-steps">
        {PASSOS.map((passo, index) => (
          <li key={passo.title} className="lt-step">
            <span className="lt-step__icon">
              <i className={`${passo.brand ? 'fa-brands' : 'fa-solid'} ${passo.icon}`} aria-hidden="true"></i>
            </span>
            <div>
              <span className="lt-step__num">Passo {index + 1}</span>
              <h3>{passo.title}</h3>
              <p>{passo.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default ComoFunciona;
