import React from 'react';

const LINHAS = [
  { icon: 'fa-broom', title: 'Limpeza geral', text: 'Produtos para o dia a dia de casas, escritórios e comércios.' },
  { icon: 'fa-hospital', title: 'Linha hospitalar', text: 'Higienização e desinfecção para clínicas e ambientes de saúde.' },
  { icon: 'fa-water-ladder', title: 'Piscinas', text: 'Tratamento e manutenção para água limpa e cristalina.' },
  { icon: 'fa-spray-can-sparkles', title: 'Aromatizadores', text: 'Parceria exclusiva com a Capim Cheiroso.' }
];

const Sobre = () => (
  <section id="sobre" className="lt-section lt-section--muted">
    <div className="lt-container lt-about">
      <div className="lt-about__text">
        <span className="lt-kicker">Sobre nós</span>
        <h2 className="lt-title">Soluções completas em limpeza e bem-estar</h2>
        <p>
          A Limpa Tech nasceu para facilitar o seu dia a dia com soluções completas em limpeza e bem-estar.
          Trabalhamos com produtos de limpeza geral, hospitalar e para piscinas, sempre prezando pela
          qualidade e confiança que seu ambiente merece.
        </p>
        <div className="lt-highlight">
          <span className="lt-highlight__icon"><i className="fa-solid fa-wind" aria-hidden="true"></i></span>
          <div>
            <h3>Marketing olfativo</h3>
            <p>
              Alugamos a máquina e fornecemos as essências para que seu empreendimento tenha sempre o aroma
              perfeito, liberado em intervalos de tempo pré-definidos.
            </p>
          </div>
        </div>
      </div>

      <ul className="lt-features">
        {LINHAS.map((linha) => (
          <li key={linha.title} className="lt-feature">
            <span className="lt-feature__icon"><i className={`fa-solid ${linha.icon}`} aria-hidden="true"></i></span>
            <h3>{linha.title}</h3>
            <p>{linha.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Sobre;
