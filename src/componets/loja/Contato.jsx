import React from 'react';
import { CONTATO, linkWhatsApp } from '../../config/contato';

const CANAIS = [
  {
    icon: 'fa-brands fa-whatsapp',
    title: 'WhatsApp',
    value: CONTATO.whatsappExibicao,
    href: linkWhatsApp('Olá! Vim pelo site e gostaria de mais informações.'),
    external: true,
    accent: 'whatsapp'
  },
  { icon: 'fa-solid fa-phone', title: 'Telefone', value: CONTATO.telefoneExibicao, href: `tel:${CONTATO.telefone}` },
  { icon: 'fa-regular fa-envelope', title: 'E-mail', value: CONTATO.email, href: `mailto:${CONTATO.email}` },
  {
    icon: 'fa-brands fa-instagram',
    title: 'Instagram',
    value: CONTATO.instagramUsuario,
    href: CONTATO.instagram,
    external: true,
    accent: 'instagram'
  }
];

const Contato = () => (
  <section id="contato" className="lt-section">
    <div className="lt-container">
      <div className="lt-section__head">
        <span className="lt-kicker">Contato</span>
        <h2 className="lt-title">Fale com a gente</h2>
        <p className="lt-subtitle">
          Tem alguma dúvida ou quer fazer um pedido especial? Escolha o canal que preferir.
        </p>
      </div>

      <div className="lt-contact-grid">
        {CANAIS.map((canal) => (
          <a
            key={canal.title}
            href={canal.href}
            className={`lt-contact ${canal.accent ? `lt-contact--${canal.accent}` : ''}`}
            {...(canal.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span className="lt-contact__icon"><i className={canal.icon} aria-hidden="true"></i></span>
            <span className="lt-contact__title">{canal.title}</span>
            <span className="lt-contact__value">{canal.value}</span>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default Contato;
