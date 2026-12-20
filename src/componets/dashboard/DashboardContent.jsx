import React, { useMemo } from 'react';
import { ProductThumb, EmptyState, formatarData, valoresUnicos, ESTOQUE_BAIXO } from './ui';

const saudacao = () => {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
};

const StatCard = ({ icon, tone = 'blue', label, value, hint, onClick }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`pn-stat pn-stat--${tone} ${onClick ? 'is-clickable' : ''}`} onClick={onClick}>
      <span className="pn-stat__icon"><i className={`fa-solid ${icon}`} aria-hidden="true"></i></span>
      <div>
        <p className="pn-stat__label">{label}</p>
        <p className="pn-stat__value">{value}</p>
        {hint && <p className="pn-stat__hint">{hint}</p>}
      </div>
    </Tag>
  );
};

const DashboardContent = ({ produtos, usuarios, user, carregado, onCadastrarFuncionario, onNavigate }) => {
  const isAdmin = user?.role === 'ADMIN';
  const primeiroNome = (user?.nome || '').split(' ')[0];

  const dados = useMemo(() => {
    const categorias = valoresUnicos(produtos, 'categoria').sort((a, b) => b.total - a.total);
    const semFoto = produtos.filter((p) => !p.foto).length;
    const estoqueBaixo = produtos
      .filter((p) => Number(p.quantidade) <= ESTOQUE_BAIXO)
      .sort((a, b) => Number(a.quantidade) - Number(b.quantidade));
    const recentes = [...produtos]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 5);
    return { categorias, semFoto, estoqueBaixo, recentes };
  }, [produtos]);

  const maiorCategoria = dados.categorias[0]?.total || 1;

  return (
    <div className="pn-page">
      <section className="pn-hello">
        <div>
          <h2>{saudacao()}{primeiroNome ? `, ${primeiroNome}` : ''}</h2>
          <p>Aqui está um resumo do catálogo da Limpa Tech.</p>
        </div>
        <div className="pn-hello__actions">
          <button type="button" className="pn-btn pn-btn--primary" onClick={() => onNavigate('cadastrar-produto')}>
            <i className="fa-solid fa-plus" aria-hidden="true"></i> Novo produto
          </button>
          {isAdmin && (
            <button type="button" className="pn-btn pn-btn--ghost" onClick={onCadastrarFuncionario}>
              <i className="fa-solid fa-user-plus" aria-hidden="true"></i> Novo funcionário
            </button>
          )}
        </div>
      </section>

      <section className="pn-stats">
        <StatCard
          icon="fa-boxes-stacked"
          label="Produtos no catálogo"
          value={carregado ? produtos.length : '—'}
          hint="Ver todos"
          onClick={() => onNavigate('gerenciar-produtos')}
        />
        <StatCard icon="fa-tags" tone="teal" label="Categorias" value={carregado ? dados.categorias.length : '—'} />
        <StatCard
          icon="fa-triangle-exclamation"
          tone={dados.estoqueBaixo.length ? 'amber' : 'green'}
          label={`Estoque baixo (≤ ${ESTOQUE_BAIXO})`}
          value={carregado ? dados.estoqueBaixo.length : '—'}
          hint={dados.estoqueBaixo.length ? 'Precisam de reposição' : 'Tudo em dia'}
        />
        {isAdmin ? (
          <StatCard
            icon="fa-users"
            tone="violet"
            label="Usuários com acesso"
            value={usuarios.length}
            hint="Gerenciar equipe"
            onClick={() => onNavigate('gerenciar-usuarios')}
          />
        ) : (
          <StatCard icon="fa-image" tone="violet" label="Produtos sem foto" value={carregado ? dados.semFoto : '—'} />
        )}
      </section>

      <div className="pn-grid-2">
        <section className="pn-card">
          <header className="pn-card__header">
            <div>
              <h3>Adicionados recentemente</h3>
              <p>Últimos produtos cadastrados</p>
            </div>
            <button type="button" className="pn-link" onClick={() => onNavigate('gerenciar-produtos')}>
              Ver todos <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </header>
          {!carregado ? (
            <div className="pn-list-skeleton">{[0, 1, 2, 3].map((i) => <div key={i} className="pn-shimmer" />)}</div>
          ) : dados.recentes.length === 0 ? (
            <EmptyState icon="fa-box-open" title="Nenhum produto ainda" text="Cadastre o primeiro produto do catálogo." />
          ) : (
            <ul className="pn-list">
              {dados.recentes.map((p) => (
                <li key={p.id}>
                  <ProductThumb src={p.foto} alt={p.nome} />
                  <div className="pn-list__main">
                    <strong>{p.nome}</strong>
                    <span>{p.marca} · {p.categoria}</span>
                  </div>
                  <span className="pn-list__meta">{formatarData(p.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="pn-card">
          <header className="pn-card__header">
            <div>
              <h3>Produtos por categoria</h3>
              <p>Como o catálogo está distribuído</p>
            </div>
          </header>
          {!carregado ? (
            <div className="pn-list-skeleton">{[0, 1, 2, 3].map((i) => <div key={i} className="pn-shimmer" />)}</div>
          ) : dados.categorias.length === 0 ? (
            <EmptyState icon="fa-tags" title="Sem categorias" text="As categorias aparecem aqui conforme você cadastra produtos." />
          ) : (
            <ul className="pn-bars">
              {dados.categorias.slice(0, 6).map((c) => (
                <li key={c.valor}>
                  <div className="pn-bars__label">
                    <span>{c.valor}</span>
                    <strong>{c.total}</strong>
                  </div>
                  <div className="pn-bars__track">
                    <span style={{ width: `${Math.max((c.total / maiorCategoria) * 100, 4)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {carregado && dados.estoqueBaixo.length > 0 && (
        <section className="pn-card">
          <header className="pn-card__header">
            <div>
              <h3><i className="fa-solid fa-triangle-exclamation pn-text-amber" aria-hidden="true"></i> Estoque baixo</h3>
              <p>Produtos com {ESTOQUE_BAIXO} unidades ou menos</p>
            </div>
            <button type="button" className="pn-link" onClick={() => onNavigate('gerenciar-produtos')}>
              Gerenciar <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </header>
          <ul className="pn-list pn-list--cols">
            {dados.estoqueBaixo.slice(0, 6).map((p) => (
              <li key={p.id}>
                <ProductThumb src={p.foto} alt={p.nome} />
                <div className="pn-list__main">
                  <strong>{p.nome}</strong>
                  <span>{p.marca}</span>
                </div>
                <span className={`pn-badge ${Number(p.quantidade) === 0 ? 'pn-badge--danger' : 'pn-badge--amber'}`}>
                  {Number(p.quantidade) === 0 ? 'Esgotado' : `${p.quantidade} un.`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default DashboardContent;
