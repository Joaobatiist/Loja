import React, { useEffect, useMemo, useRef, useState } from 'react';
import ProdutoFields, { validarProduto } from './ProdutoFields';
import { PhotoDropzone, usePainelUI, validarFoto, valoresUnicos } from './ui';

const CadastroForm = ({ novoProduto, setNovoProduto, onSubmit, produtos = [], onNavigate }) => {
  const { notify } = usePainelUI();
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  const marcas = useMemo(() => valoresUnicos(produtos, 'marca'), [produtos]);
  const categorias = useMemo(() => valoresUnicos(produtos, 'categoria'), [produtos]);

  // URL temporária para pré-visualizar a foto escolhida
  const previewUrl = useMemo(
    () => (novoProduto.foto instanceof Blob ? URL.createObjectURL(novoProduto.foto) : null),
    [novoProduto.foto]
  );
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const handleChange = (field, value) => {
    setNovoProduto((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFoto = (file) => {
    const erro = validarFoto(file);
    if (erro) {
      setErrors((prev) => ({ ...prev, foto: erro }));
      return;
    }
    setErrors((prev) => ({ ...prev, foto: undefined }));
    handleChange('foto', file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validarProduto(novoProduto);
    setErrors(found);
    if (Object.keys(found).length) {
      formRef.current?.querySelector(`#cad-${Object.keys(found)[0] === 'quantidade' ? 'qtd' : Object.keys(found)[0]}`)?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSubmit();
      notify('success', `"${novoProduto.nome.trim()}" foi cadastrado e já aparece na loja.`);
      setErrors({});
      formRef.current?.querySelector('#cad-nome')?.focus();
    } catch (error) {
      notify('error', error.message || 'Não foi possível cadastrar o produto.');
    } finally {
      setSaving(false);
    }
  };

  const handleLimpar = () => {
    setNovoProduto({ nome: '', marca: '', categoria: '', quantidade: 1, foto: null });
    setErrors({});
  };

  const temConteudo = novoProduto.nome || novoProduto.marca || novoProduto.categoria || novoProduto.foto;

  return (
    <form ref={formRef} className="pn-page pn-product-form" onSubmit={handleSubmit} noValidate>
      <div className="pn-product-form__grid">
        <section className="pn-card">
          <header className="pn-card__header">
            <div>
              <h3>Informações do produto</h3>
              <p>Campos marcados com * são obrigatórios.</p>
            </div>
          </header>
          <ProdutoFields
            idPrefix="cad"
            values={novoProduto}
            onChange={handleChange}
            errors={errors}
            disabled={saving}
            marcas={marcas}
            categorias={categorias}
          />
        </section>

        <aside className="pn-product-form__side">
          <section className="pn-card">
            <header className="pn-card__header">
              <div>
                <h3>Foto</h3>
                <p>Opcional, mas aumenta muito a procura.</p>
              </div>
            </header>
            <PhotoDropzone
              previewUrl={previewUrl}
              onSelect={handleFoto}
              onRemove={() => handleChange('foto', null)}
              disabled={saving}
              error={errors.foto}
            />
            {errors.foto && <p className="pn-field__error" role="alert"><i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{errors.foto}</p>}
            <p className="pn-field__hint">A imagem é otimizada automaticamente antes do envio.</p>
          </section>

          <section className="pn-card pn-preview">
            <p className="pn-preview__label"><i className="fa-regular fa-eye" aria-hidden="true"></i> Prévia na loja</p>
            <div className="pn-preview__card">
              <div className="pn-preview__media">
                {previewUrl ? <img src={previewUrl} alt="" /> : <i className="fa-solid fa-pump-soap" aria-hidden="true"></i>}
                {novoProduto.categoria && <span>{novoProduto.categoria}</span>}
              </div>
              <div className="pn-preview__body">
                <small>{novoProduto.marca || 'Marca'}</small>
                <strong>{novoProduto.nome || 'Nome do produto'}</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div className="pn-form-bar">
        <button type="button" className="pn-btn pn-btn--ghost" onClick={() => onNavigate?.('gerenciar-produtos')} disabled={saving}>
          Ver produtos
        </button>
        <div className="pn-form-bar__right">
          {temConteudo && (
            <button type="button" className="pn-btn pn-btn--text" onClick={handleLimpar} disabled={saving}>
              Limpar
            </button>
          )}
          <button type="submit" className="pn-btn pn-btn--primary" disabled={saving}>
            {saving ? (
              <><span className="pn-spinner" aria-hidden="true" /> Salvando…</>
            ) : (
              <><i className="fa-solid fa-check" aria-hidden="true"></i> Cadastrar produto</>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

export default CadastroForm;
