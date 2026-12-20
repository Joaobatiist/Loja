import React, { useMemo, useState } from 'react';
import EditarUsuarioModal from './EditarUsuarioModal';
import { Avatar, EmptyState, usePainelUI, formatarData, normalizar } from './ui';

const RoleBadge = ({ role }) =>
  role === 'ADMIN' ? (
    <span className="pn-badge pn-badge--violet"><i className="fa-solid fa-user-shield" aria-hidden="true"></i> Administrador</span>
  ) : (
    <span className="pn-badge pn-badge--blue"><i className="fa-solid fa-user" aria-hidden="true"></i> Funcionário</span>
  );

const GerenciarUsuarios = ({ usuarios, carregado, user, onDeleteUsuario, onUpdateUsuario, onNovoUsuario }) => {
  const { notify, confirm } = usePainelUI();
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [busca, setBusca] = useState('');
  const [filtroRole, setFiltroRole] = useState('');
  const [excluindo, setExcluindo] = useState(null);

  const contagem = useMemo(() => ({
    total: usuarios.length,
    admins: usuarios.filter((u) => u.role === 'ADMIN').length
  }), [usuarios]);

  const filtrados = useMemo(() => {
    const termo = normalizar(busca);
    return usuarios
      .filter((u) => !filtroRole || u.role === filtroRole)
      .filter((u) => !termo || normalizar(`${u.nome} ${u.email}`).includes(termo));
  }, [usuarios, busca, filtroRole]);

  const handleExcluir = async (usuario) => {
    const ok = await confirm({
      title: 'Remover acesso?',
      message: `${usuario.nome || usuario.email} não poderá mais entrar no painel. Esta ação não pode ser desfeita.`,
      confirmLabel: 'Remover usuário',
      danger: true
    });
    if (!ok) return;

    setExcluindo(usuario.id);
    try {
      await onDeleteUsuario(usuario.id);
      notify('success', `${usuario.nome || 'Usuário'} foi removido.`);
    } catch (error) {
      notify('error', error.message || 'Não foi possível remover o usuário.');
    } finally {
      setExcluindo(null);
    }
  };

  const renderAcoes = (u) => {
    const souEu = u.id === user?.id;
    return (
      <div className="pn-row-actions">
        <button type="button" className="pn-icon-btn" onClick={() => setUsuarioEditando(u)} title="Editar" aria-label={`Editar ${u.nome}`}>
          <i className="fa-regular fa-pen-to-square" aria-hidden="true"></i>
        </button>
        <button
          type="button"
          className="pn-icon-btn pn-icon-btn--danger"
          onClick={() => handleExcluir(u)}
          disabled={souEu || excluindo === u.id}
          title={souEu ? 'Você não pode remover o seu próprio acesso' : 'Remover'}
          aria-label={`Remover ${u.nome}`}
        >
          {excluindo === u.id ? <span className="pn-spinner pn-spinner--dark" aria-hidden="true" /> : <i className="fa-regular fa-trash-can" aria-hidden="true"></i>}
        </button>
      </div>
    );
  };

  return (
    <div className="pn-page">
      <section className="pn-card pn-card--flush">
        <div className="pn-toolbar">
          <div className="pn-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome ou e-mail…"
              aria-label="Buscar usuários"
            />
            {busca && (
              <button type="button" onClick={() => setBusca('')} aria-label="Limpar busca">
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            )}
          </div>
          <div className="pn-segmented" role="group" aria-label="Filtrar por nível">
            {[['', `Todos (${contagem.total})`], ['ADMIN', `Admins (${contagem.admins})`], ['USER', `Funcionários (${contagem.total - contagem.admins})`]].map(([v, l]) => (
              <button key={v || 'all'} type="button" className={filtroRole === v ? 'is-active' : ''} onClick={() => setFiltroRole(v)} aria-pressed={filtroRole === v}>
                {l}
              </button>
            ))}
          </div>
          <button type="button" className="pn-btn pn-btn--primary pn-toolbar__cta" onClick={onNovoUsuario}>
            <i className="fa-solid fa-user-plus" aria-hidden="true"></i> Novo funcionário
          </button>
        </div>

        {!carregado ? (
          <div className="pn-table-skeleton">{Array.from({ length: 4 }, (_, i) => <div key={i} className="pn-shimmer" />)}</div>
        ) : filtrados.length === 0 ? (
          <EmptyState
            icon="fa-users"
            title={usuarios.length ? 'Nenhum resultado' : 'Nenhum usuário'}
            text={usuarios.length ? 'Ninguém corresponde à busca.' : 'Cadastre o primeiro funcionário.'}
            action={usuarios.length
              ? <button type="button" className="pn-btn pn-btn--ghost" onClick={() => { setBusca(''); setFiltroRole(''); }}>Limpar filtros</button>
              : <button type="button" className="pn-btn pn-btn--primary" onClick={onNovoUsuario}>Novo funcionário</button>}
          />
        ) : (
          <>
            <div className="pn-table-wrap">
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th>Nível de acesso</th>
                    <th className="pn-col-date">Desde</th>
                    <th className="pn-th-actions"><span className="pn-sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="pn-cell-product">
                          <Avatar nome={u.nome || u.email} size={40} />
                          <div>
                            <strong>{u.nome || 'Sem nome'} {u.id === user?.id && <span className="pn-you">você</span>}</strong>
                            <span>{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td><RoleBadge role={u.role} /></td>
                      <td className="pn-muted pn-col-date">{formatarData(u.created_at)}</td>
                      <td>{renderAcoes(u)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="pn-mobile-list">
              {filtrados.map((u) => (
                <li key={u.id} className="pn-mobile-item">
                  <Avatar nome={u.nome || u.email} size={48} />
                  <div className="pn-mobile-item__main">
                    <strong>{u.nome || 'Sem nome'} {u.id === user?.id && <span className="pn-you">você</span>}</strong>
                    <span>{u.email}</span>
                    <RoleBadge role={u.role} />
                  </div>
                  {renderAcoes(u)}
                </li>
              ))}
            </ul>

            <div className="pn-card__footer">
              <p className="pn-pagination__info">
                <strong>{filtrados.length}</strong> {filtrados.length === 1 ? 'usuário' : 'usuários'}
              </p>
            </div>
          </>
        )}
      </section>

      {usuarioEditando && (
        <EditarUsuarioModal
          usuario={usuarioEditando}
          isSelf={usuarioEditando.id === user?.id}
          onClose={() => setUsuarioEditando(null)}
          onSuccess={() => { setUsuarioEditando(null); onUpdateUsuario?.(); }}
        />
      )}
    </div>
  );
};

export default GerenciarUsuarios;
