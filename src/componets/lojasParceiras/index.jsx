import React from 'react';

const ARQUIVOS = [
  'academia agoge.png', 'academia evidence.png', 'arabaiano.jpg', 'bambina.jpg',
  'banco santander.png', 'casa da manteiga.jpg', 'casafazendeiro.jpg', 'cemedi.jpg',
  'clinica integrare.png', 'dinamo.png', 'ideal fisio.jpg', 'imperio das bolsas.jpg',
  'juliana persan.jpg', 'paraisonativo.png', 'mersan.jpg', 'multimagem.png',
  'osab.webp', 'procura.png', 'rc florestal.jpg', 'via di uso.png'
];

// Gera um nome legível a partir do arquivo (ex.: "clinica integrare.png" -> "Clinica Integrare")
const nomeDoArquivo = (arquivo) =>
  arquivo.replace(/\.[^.]+$/, '').replace(/\b\w/g, (letra) => letra.toUpperCase());

const PARCEIROS = ARQUIVOS.map((arquivo) => ({
  src: `/img/${encodeURI(arquivo)}`,
  alt: nomeDoArquivo(arquivo)
}));

function PartnerScroller() {
  return (
    <section id="parceiros" className="lt-section lt-section--tight">
      <div className="lt-container">
        <div className="lt-section__head">
          <span className="lt-kicker">Clientes</span>
          <h2 className="lt-title">Empresas que confiam na Limpa Tech</h2>
        </div>
      </div>
      <div className="lt-marquee">
        <div className="lt-marquee__track">
          {[...PARCEIROS, ...PARCEIROS].map((logo, index) => (
            <div className="lt-marquee__item" key={index} aria-hidden={index >= PARCEIROS.length}>
              <img src={logo.src} alt={index < PARCEIROS.length ? logo.alt : ''} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PartnerScroller;
