import React from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from './ui';

export const PAGE_META = {
  dashboard: { title: 'Visão geral', subtitle: 'Resumo do catálogo e atalhos rápidos' },
  'cadastrar-produto': { title: 'Cadastrar produto', subtitle: 'Adicione um novo item ao catálogo da loja' },
  'gerenciar-produtos': { title: 'Produtos', subtitle: 'Pesquise, edite e organize o catálogo' },
  'gerenciar-usuarios': { title: 'Usuários', subtitle: 'Equipe com acesso ao painel' }
};

const Header = ({ currentPage, setIsSidebarOpen, isMobile, user }) => {
  const meta = PAGE_META[currentPage] || PAGE_META.dashboard;

  return (
    <header className="pn-topbar">
      {isMobile && (
        <button type="button" className="pn-icon-btn" onClick={() => setIsSidebarOpen(true)} aria-label="Abrir menu">
          <i className="fa-solid fa-bars" aria-hidden="true"></i>
        </button>
      )}
      <div className="pn-topbar__title">
        <h1>{meta.title}</h1>
        <p>{meta.subtitle}</p>
      </div>
      <div className="pn-topbar__actions">
        <Link to="/" className="pn-btn pn-btn--ghost pn-btn--sm pn-hide-sm">
          <i className="fa-solid fa-store" aria-hidden="true"></i> Voltar para a loja
        </Link>
        <span className="pn-topbar__user" title={user?.email}>
          <Avatar nome={user?.nome || user?.email} size={34} />
        </span>
      </div>
    </header>
  );
};

export default Header;
