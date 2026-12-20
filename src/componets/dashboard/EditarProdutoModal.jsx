import React, { useEffect, useMemo, useState } from 'react';
import { produtoService } from '../../service/produtoService';
import ProdutoFields, { validarProduto } from './ProdutoFields';
import { Modal, PhotoDropzone, usePainelUI, validarFoto, valoresUnicos } from './ui';

const EditarProdutoModal = ({ produto, produtos = [], onClose, onProdutoUpdated }) => {
  const { notify } = usePainelUI();
  const [values, setValues] = useState({
    nome: produto.nome || '',
    marca: produto.marca || '',
    categoria: produto.categoria || '',
    quantidade: produto.quantidade ?? 0
  });
  const [novaFoto, setNovaFoto] = useState(null);
  const [removerFoto, setRemoverFoto] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const marcas = useMemo(() => valoresUnicos(produtos, 'marca'), [produtos]);
  const categorias = useMemo(() => valoresUnicos(produtos, 'categoria'), [produtos]);

  const novaFotoUrl = useMemo(() => (novaFoto ? URL.createObjectURL(novaFoto) : null), [novaFoto]);
  useEffect(() => () => novaFotoUrl && URL.revokeObjectURL(novaFotoUrl), [novaFotoUrl]);
  const previewUrl = novaFotoUrl || (removerFoto ? null : produto.foto);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFoto = (file) => {
    const erro = validarFoto(file);
    setErrors((prev) => ({ ...prev, foto: erro || undefined }));
    if (!erro) { setNovaFoto(file); setRemoverFoto(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validarProduto(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const dados = {
        nome: values.nome.trim(),
        marca: values.marca.trim(),
        categoria: values.categoria.trim(),
        quantidade: Number(values.quantidade)
      };
      if (novaFoto) dados.foto = await produtoService.uploadFoto(novaFoto);
      else if (removerFoto) dados.foto = null;

      await produtoService.atualizarProduto(produto.id, dados);
      notify('success', `"${dados.nome}" foi atualizado.`);
      onProdutoUpdated();
    } catch (error) {
      setErrors({ submit: error.message || 'Não foi possível salvar as alterações.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Editar produto"
      subtitle={produto.nome}
      icon="fa-pen-to-square"
      onClose={onClose}
      busy={saving}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="pn-modal__body pn-edit-product">
          {errors.submit && (
            <div className="pn-alert pn-alert--error" role="alert">
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {errors.submit}
            </div>
          )}
          <div className="pn-edit-product__grid">
            <ProdutoFields
              idPrefix="edit"
              values={values}
              onChange={handleChange}
              errors={errors}
              disabled={saving}
              marcas={marcas}
              categorias={categorias}
            />
            <div className="pn-edit-product__photo">
              <p className="pn-label">Foto</p>
              <PhotoDropzone
                previewUrl={previewUrl}
                onSelect={handleFoto}
                onRemove={() => { setNovaFoto(null); setRemoverFoto(true); }}
                disabled={saving}
                error={errors.foto}
              />
              {errors.foto && <p className="pn-field__error"><i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{errors.foto}</p>}
            </div>
          </div>
        </div>
        <div className="pn-modal__footer">
          <button type="button" className="pn-btn pn-btn--ghost" onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="submit" className="pn-btn pn-btn--primary" disabled={saving}>
            {saving ? <><span className="pn-spinner" aria-hidden="true" /> Salvando…</> : <><i className="fa-solid fa-check" aria-hidden="true"></i> Salvar alterações</>}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditarProdutoModal;
