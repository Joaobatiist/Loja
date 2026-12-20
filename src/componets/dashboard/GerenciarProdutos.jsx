import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import EditarProdutoModal from './EditarProdutoModal';
import {
  EmptyState, Pagination, ProductThumb, usePainelUI,
  formatarData, normalizar, valoresUnicos, ESTOQUE_BAIXO
} from './ui';

const POR_PAGINA = 12;

const ORDENACOES = {
  recentes: { label: 'Mais recentes', fn: (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0) },
  nome: { label: 'Nome (A–Z)', fn: (a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR') },
  estoque: { label: 'Menor estoque', fn: (a, b) => Number(a.quantidade) - Number(b.quantidade) }
};

const StockBadge = ({ quantidade }) => {
  const q = Number(quantidade);
  if (q === 0) return <span className="pn-badge pn-badge--danger">Esgotado</span>;
  if (q <= ESTOQUE_BAIXO) return <span className="pn-badge pn-badge--amber">{q} un. · baixo</span>;
  return <span className="pn-badge pn-badge--green">{q} un.</span>;
};

const GerenciarProdutos = ({ produtos, carregado, onDeleteProduto, onProdutoUpdated, onNavigate }) => {
  const { notify, confirm } = usePainelUI();
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [ordem, setOrdem] = useState('recentes');
  const [pagina, setPagina] = useState(1);
  const [excluindo, setExcluindo] = useState(null);
  const buscaAdiada = useDeferredValue(busca);

  const categorias = useMemo(() => valoresUnicos(produtos, 'categoria'), [produtos]);

  const filtrados = useMemo(() => {
    const termo = normalizar(buscaAdiada);
    return produtos
      .filter((p) => !categoria || normalizar(p.categoria) === normalizar(categoria))
      .filter((p) => !termo || normalizar(`${p.nome} ${p.marca} ${p.categoria}`).includes(termo))
      .sort(ORDENACOES[ordem].fn);
  }, [produtos, buscaAdiada, categoria, ordem]);

  const totalPaginas = Math.max(Math.ceil(filtrados.length / POR_PAGINA), 1);
  useEffect(() => { setPagina(1); }, [buscaAdiada, categoria, ordem]);
  useEffect(() => { if (pagina > totalPaginas) setPagina(totalPaginas); }, [pagina, totalPaginas]);

  const visiveis = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const filtrosAtivos = Boolean(busca || categoria);

  const handleExcluir = async (produto) => {
    const ok = await confirm({
      title: 'Excluir produto?',
      message: `"${produto.nome}" será removido do catálogo e da loja. Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir produto',
      danger: true
    });
    if (!ok) return;

    setExcluindo(produto.id);
    try {
      await onDeleteProduto(produto.id);
      notify('success', `"${produto.nome}" foi excluído.`);
    } catch (error) {
      notify('error', error.message || 'Não foi possível excluir o produto.');
    } finally {
      setExcluindo(null);
    }
  };

  const limparFiltros = () => { setBusca(''); setCategoria(''); };

  const renderAcoes = (produto, labels = false) => (
    <div className="pn-row-actions">
      <button type="button" className="pn-icon-btn" onClick={() => setProdutoEditando(produto)} title="Editar" aria-label={`Editar ${produto.nome}`}>
        <i className="fa-regular fa-pen-to-square" aria-hidden="true"></i>{labels && <span>Editar</span>}
      </button>
      <button
        type="button"
        className="pn-icon-btn pn-icon-btn--danger"
        onClick={() => handleExcluir(produto)}
        disabled={excluindo === produto.id}
        title="Excluir"
        aria-label={`Excluir ${produto.nome}`}
      >
        {excluindo === produto.id ? <span className="pn-spinner pn-spinner--dark" aria-hidden="true" /> : <i className="fa-regular fa-trash-can" aria-hidden="true"></i>}
        {labels && <span>Excluir</span>}
      </button>
    </div>
  );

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
              placeholder="Buscar por nome, marca ou categoria…"
              aria-label="Buscar produtos"
            />
            {busca && (
              <button type="button" onClick={() => setBusca('')} aria-label="Limpar busca">
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            )}
          </div>
          <select className="pn-select" value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Filtrar por categoria">
            <option value="">Todas as categorias</option>
            {categorias.map((c) => <option key={c.valor} value={c.valor}>{c.valor} ({c.total})</option>)}
          </select>
          <select className="pn-select" value={ordem} onChange={(e) => setOrdem(e.target.value)} aria-label="Ordenar">
            {Object.entries(ORDENACOES).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
          </select>
          <button type="button" className="pn-btn pn-btn--primary pn-toolbar__cta" onClick={() => onNavigate('cadastrar-produto')}>
            <i className="fa-solid fa-plus" aria-hidden="true"></i> Novo produto
          </button>
        </div>

        {!carregado ? (
          <div className="pn-table-skeleton">{Array.from({ length: 6 }, (_, i) => <div key={i} className="pn-shimmer" />)}</div>
        ) : produtos.length === 0 ? (
          <EmptyState
            icon="fa-box-open"
            title="Nenhum produto cadastrado"
            text="Comece adicionando o primeiro item do catálogo."
            action={<button type="button" className="pn-btn pn-btn--primary" onClick={() => onNavigate('cadastrar-produto')}>Cadastrar produto</button>}
          />
        ) : filtrados.length === 0 ? (
          <EmptyState
            icon="fa-magnifying-glass"
            title="Nenhum resultado"
            text="Nenhum produto corresponde aos filtros aplicados."
            action={<button type="button" className="pn-btn pn-btn--ghost" onClick={limparFiltros}>Limpar filtros</button>}
          />
        ) : (
          <>
            <div className="pn-table-wrap">
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Estoque</th>
                    <th className="pn-col-date">Cadastro</th>
                    <th className="pn-th-actions"><span className="pn-sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visiveis.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="pn-cell-product">
                          <ProductThumb src={p.foto} alt={p.nome} />
                          <div>
                            <strong>{p.nome}</strong>
                            <span>{p.marca}</span>
                          </div>
                        </div>
                      </td>
                      <td><span className="pn-tag">{p.categoria}</span></td>
                      <td><StockBadge quantidade={p.quantidade} /></td>
                      <td className="pn-muted pn-col-date">{formatarData(p.created_at)}</td>
                      <td>{renderAcoes(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="pn-mobile-list">
              {visiveis.map((p) => (
                <li key={p.id} className="pn-mobile-item">
                  <ProductThumb src={p.foto} alt={p.nome} size={56} />
                  <div className="pn-mobile-item__main">
                    <strong>{p.nome}</strong>
                    <span>{p.marca} · {p.categoria}</span>
                    <StockBadge quantidade={p.quantidade} />
                  </div>
                  {renderAcoes(p)}
                </li>
              ))}
            </ul>

            <div className="pn-card__footer">
              {filtrosAtivos && (
                <button type="button" className="pn-link" onClick={limparFiltros}>
                  <i className="fa-solid fa-filter-circle-xmark" aria-hidden="true"></i> Limpar filtros
                </button>
              )}
              <Pagination
                page={pagina}
                totalPages={totalPaginas}
                totalItems={filtrados.length}
                pageSize={POR_PAGINA}
                onChange={setPagina}
                itemLabel={filtrados.length === 1 ? 'produto' : 'produtos'}
              />
            </div>
          </>
        )}
      </section>

      {produtoEditando && (
        <EditarProdutoModal
          produto={produtoEditando}
          produtos={produtos}
          onClose={() => setProdutoEditando(null)}
          onProdutoUpdated={() => { onProdutoUpdated(); setProdutoEditando(null); }}
        />
      )}
    </div>
  );
};

export default GerenciarProdutos;
