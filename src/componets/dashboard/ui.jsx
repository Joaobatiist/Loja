import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

/* =========================================================
   Kit de UI do painel: toasts, diálogo de confirmação, modal,
   upload de foto, paginação, estados vazios e avatar.
   ========================================================= */

const PainelUIContext = createContext({
  notify: () => {},
  confirm: async () => false
});

export const usePainelUI = () => useContext(PainelUIContext);

const TOAST_ICONS = {
  success: 'fa-circle-check',
  error: 'fa-circle-exclamation',
  info: 'fa-circle-info'
};

// Estado dos toasts + diálogo de confirmação (substitui alert/confirm do navegador)
export const usePainelFeedback = () => {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const notify = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((list) => [...list.slice(-3), { id, type, message }]);
    setTimeout(() => dismiss(id), type === 'error' ? 6000 : 3500);
  }, [dismiss]);

  const confirm = useCallback(
    (options) => new Promise((resolve) => setDialog({ ...options, resolve })),
    []
  );

  const closeDialog = useCallback((result) => {
    setDialog((current) => {
      current?.resolve(result);
      return null;
    });
  }, []);

  const api = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return { api, toasts, dismiss, dialog, closeDialog };
};

export const PainelUIProvider = ({ feedback, children }) => (
  <PainelUIContext.Provider value={feedback.api}>
    {children}
    <ToastStack toasts={feedback.toasts} onDismiss={feedback.dismiss} />
    {feedback.dialog && <ConfirmDialog {...feedback.dialog} onClose={feedback.closeDialog} />}
  </PainelUIContext.Provider>
);

const ToastStack = ({ toasts, onDismiss }) => (
  <div className="pn-toasts" role="region" aria-live="polite" aria-label="Notificações">
    {toasts.map((t) => (
      <div key={t.id} className={`pn-toast pn-toast--${t.type}`} role={t.type === 'error' ? 'alert' : 'status'}>
        <i className={`fa-solid ${TOAST_ICONS[t.type] || TOAST_ICONS.info}`} aria-hidden="true"></i>
        <p>{t.message}</p>
        <button type="button" onClick={() => onDismiss(t.id)} aria-label="Fechar notificação">
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
    ))}
  </div>
);

const ConfirmDialog = ({ title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger, onClose }) => {
  const confirmRef = useRef(null);
  useEffect(() => { confirmRef.current?.focus(); }, []);

  return (
    <Modal onClose={() => onClose(false)} size="sm" labelledBy="pn-confirm-title" role="alertdialog">
      <div className="pn-confirm">
        <span className={`pn-confirm__icon ${danger ? 'is-danger' : ''}`}>
          <i className={`fa-solid ${danger ? 'fa-trash-can' : 'fa-circle-question'}`} aria-hidden="true"></i>
        </span>
        <h3 id="pn-confirm-title">{title}</h3>
        {message && <p>{message}</p>}
      </div>
      <div className="pn-modal__footer">
        <button type="button" className="pn-btn pn-btn--ghost" onClick={() => onClose(false)}>{cancelLabel}</button>
        <button
          ref={confirmRef}
          type="button"
          className={`pn-btn ${danger ? 'pn-btn--danger' : 'pn-btn--primary'}`}
          onClick={() => onClose(true)}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

/* ---------- Modal ---------- */
export const Modal = ({ title, subtitle, icon, onClose, children, footer, size = 'md', busy = false, labelledBy, role = 'dialog' }) => {
  const titleId = labelledBy || 'pn-modal-title';

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, busy]);

  return (
    <div className="pn-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className={`pn-modal pn-modal--${size}`} role={role} aria-modal="true" aria-labelledby={titleId}>
        {title && (
          <header className="pn-modal__header">
            {icon && <span className="pn-modal__icon"><i className={`fa-solid ${icon}`} aria-hidden="true"></i></span>}
            <div>
              <h3 id={titleId}>{title}</h3>
              {subtitle && <p>{subtitle}</p>}
            </div>
            <button type="button" className="pn-icon-btn" onClick={onClose} disabled={busy} aria-label="Fechar">
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </header>
        )}
        {children}
        {footer && <div className="pn-modal__footer">{footer}</div>}
      </div>
    </div>
  );
};

/* ---------- Campo de formulário ---------- */
export const Field = ({ label, htmlFor, required, hint, error, children, className = '' }) => (
  <div className={`pn-field ${error ? 'has-error' : ''} ${className}`}>
    {label && (
      <label htmlFor={htmlFor}>
        {label}
        {required && <span className="pn-field__req" aria-hidden="true">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="pn-field__error" role="alert"><i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{error}</p>
    ) : (
      hint && <p className="pn-field__hint">{hint}</p>
    )}
  </div>
);

/* ---------- Upload de foto com arrastar e soltar ---------- */
const MAX_FOTO_MB = 5;

export const validarFoto = (file) => {
  if (!file) return null;
  if (!file.type.startsWith('image/')) return 'Selecione um arquivo de imagem (JPG, PNG ou WEBP).';
  if (file.size > MAX_FOTO_MB * 1024 * 1024) return `A imagem deve ter no máximo ${MAX_FOTO_MB} MB.`;
  return null;
};

export const PhotoDropzone = ({ previewUrl, onSelect, onRemove, disabled, error }) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) onSelect(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
      className={`pn-dropzone ${dragging ? 'is-dragging' : ''} ${previewUrl ? 'has-image' : ''} ${error ? 'has-error' : ''}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (!disabled) handleFiles(e.dataTransfer.files); }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="pn-sr-only"
        id="pn-foto-input"
        onChange={(e) => handleFiles(e.target.files)}
        disabled={disabled}
      />

      {previewUrl ? (
        <>
          <img src={previewUrl} alt="Pré-visualização da foto do produto" />
          <div className="pn-dropzone__actions">
            <label htmlFor="pn-foto-input" className="pn-btn pn-btn--light pn-btn--sm">
              <i className="fa-solid fa-arrows-rotate" aria-hidden="true"></i> Trocar
            </label>
            {onRemove && (
              <button type="button" className="pn-btn pn-btn--light pn-btn--sm" onClick={onRemove} disabled={disabled}>
                <i className="fa-regular fa-trash-can" aria-hidden="true"></i> Remover
              </button>
            )}
          </div>
        </>
      ) : (
        <label htmlFor="pn-foto-input" className="pn-dropzone__empty">
          <span className="pn-dropzone__icon"><i className="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i></span>
          <strong>Arraste a foto aqui</strong>
          <span>ou <u>clique para escolher</u></span>
          <small>JPG, PNG ou WEBP · até {MAX_FOTO_MB} MB</small>
        </label>
      )}
    </div>
  );
};

/* ---------- Paginação ---------- */
const getPages = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = [...new Set([1, total, current, current - 1, current + 1])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  return set.reduce((acc, page, i) => {
    if (i > 0 && page - set[i - 1] > 1) acc.push(`gap-${page}`);
    acc.push(page);
    return acc;
  }, []);
};

export const Pagination = ({ page, totalPages, totalItems, pageSize, onChange, itemLabel = 'itens' }) => {
  if (totalItems === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <div className="pn-pagination">
      <p>Mostrando <strong>{from}–{to}</strong> de <strong>{totalItems}</strong> {itemLabel}</p>
      {totalPages > 1 && (
        <nav aria-label="Paginação">
          <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Página anterior">
            <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
          </button>
          {getPages(page, totalPages).map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="pn-pagination__gap">…</span>
            ) : (
              <button
                key={p}
                type="button"
                className={p === page ? 'is-active' : ''}
                onClick={() => onChange(p)}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </button>
            )
          )}
          <button type="button" onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label="Próxima página">
            <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          </button>
        </nav>
      )}
    </div>
  );
};

/* ---------- Estado vazio ---------- */
export const EmptyState = ({ icon = 'fa-box-open', title, text, action }) => (
  <div className="pn-empty">
    <span className="pn-empty__icon"><i className={`fa-solid ${icon}`} aria-hidden="true"></i></span>
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action}
  </div>
);

/* ---------- Avatar com iniciais ---------- */
const AVATAR_COLORS = ['#1f5f9e', '#0e7490', '#7c3aed', '#be185d', '#b45309', '#047857', '#4338ca'];

export const iniciais = (nome = '') =>
  nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

export const Avatar = ({ nome, size = 36 }) => {
  const color = AVATAR_COLORS[[...(nome || '?')].reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
  return (
    <span className="pn-avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.38 }} aria-hidden="true">
      {iniciais(nome)}
    </span>
  );
};

/* ---------- Miniatura de produto ---------- */
export const ProductThumb = ({ src, alt, size = 44 }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span className="pn-thumb" style={{ width: size, height: size }}>
      {src && !failed ? (
        <img src={src} alt={alt || ''} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <i className="fa-solid fa-image" aria-hidden="true"></i>
      )}
    </span>
  );
};

/* ---------- Utilidades ---------- */
export const formatarData = (valor) => {
  if (!valor) return '—';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const normalizar = (texto = '') =>
  texto.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Junta categorias/marcas que só diferem por maiúsculas/acentos e devolve a grafia mais usada
export const valoresUnicos = (lista, campo) => {
  const contagem = new Map();
  lista.forEach((item) => {
    const valor = (item[campo] || '').trim();
    if (!valor) return;
    const chave = normalizar(valor);
    const atual = contagem.get(chave) || { total: 0, grafias: new Map() };
    atual.total += 1;
    atual.grafias.set(valor, (atual.grafias.get(valor) || 0) + 1);
    contagem.set(chave, atual);
  });
  return [...contagem.values()]
    .map(({ total, grafias }) => ({ valor: [...grafias.entries()].sort((a, b) => b[1] - a[1])[0][0], total }))
    .sort((a, b) => a.valor.localeCompare(b.valor, 'pt-BR'));
};

export const ESTOQUE_BAIXO = 5;
