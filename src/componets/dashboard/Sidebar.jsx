import React from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from './ui';

export const NAV_SECTIONS = [
  {
    title: 'Geral',
    items: [{ id: 'dashboard', icon: 'fa-gauge-high', label: 'Visão geral' }]
  },
  {
    title: 'Catálogo',
    items: [
      { id: 'cadastrar-produto', icon: 'fa-square-plus', label: 'Cadastrar produto' },
      { id: 'gerenciar-produtos', icon: 'fa-boxes-stacked', label: 'Produtos' }
    ]
  },
  {
    title: 'Administração',
    adminOnly: true,
    items: [{ id: 'gerenciar-usuarios', icon: 'fa-users', label: 'Usuários' }]
  }
];

const Sidebar = ({ user, currentPage, setCurrentPage, isSidebarOpen, setIsSidebarOpen, isMobile, handleLogout, produtosCount }) => {
  const isAdmin = user?.role === 'ADMIN';

  const go = (id) => {
    setCurrentPage(id);
    if (isMobile) setIsSidebarOpen(false);
  };

  return (
    <aside className={`pn-sidebar ${isSidebarOpen ? 'is-open' : ''}`} aria-label="Menu do painel">
      <div className="pn-sidebar__brand">
        <span className="pn-sidebar__logo"><img src="/img/logo.png" alt="" /></span>
        <div>
          <strong>Limpa<span>Tech</span></strong>
          <small>Painel administrativo</small>
        </div>
        {isMobile && (
          <button type="button" className="pn-icon-btn pn-icon-btn--onDark" onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu">
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        )}
      </div>

      <nav className="pn-sidebar__nav">
        {NAV_SECTIONS.filter((s) => !s.adminOnly || isAdmin).map((section) => (
          <div key={section.title} className="pn-sidebar__section">
            <p className="pn-sidebar__title">{section.title}</p>
            {section.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pn-sidebar__item ${currentPage === item.id ? 'is-active' : ''}`}
                onClick={() => go(item.id)}
                aria-current={currentPage === item.id ? 'page' : undefined}
              >
                <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                <span>{item.label}</span>
                {item.id === 'gerenciar-produtos' && produtosCount > 0 && (
                  <span className="pn-sidebar__count">{produtosCount}</span>
                )}
              </button>
            ))}
          </div>
        ))}

        <div className="pn-sidebar__section">
          <p className="pn-sidebar__title">Loja</p>
          <Link className="pn-sidebar__item" to="/">
            <i className="fa-solid fa-store" aria-hidden="true"></i>
            <span>Voltar para a loja</span>
          </Link>
        </div>
      </nav>

      <div className="pn-sidebar__user">
        <Avatar nome={user?.nome || user?.email} size={38} />
        <div className="pn-sidebar__user-info">
          <strong>{user?.nome || 'Usuário'}</strong>
          <span>{isAdmin ? 'Administrador' : 'Funcionário'}</span>
        </div>
        <button type="button" className="pn-icon-btn pn-icon-btn--onDark" onClick={handleLogout} title="Sair" aria-label="Sair do painel">
          <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
