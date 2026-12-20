import React, { useState } from 'react';
import { usuarioService } from '../../service/usuarioService';
import RoleSelector from './RoleSelector';
import { Field, Modal, usePainelUI } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EditarUsuarioModal = ({ usuario, isSelf, onClose, onSuccess }) => {
  const { notify } = usePainelUI();
  const [form, setForm] = useState({
    nome: usuario.nome || '',
    email: usuario.email || '',
    role: usuario.role || 'USER'
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.nome.trim()) found.nome = 'Informe o nome.';
    if (!EMAIL_RE.test(form.email.trim())) found.email = 'Informe um e-mail válido.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await usuarioService.atualizar(usuario.id, { nome: form.nome.trim(), email: form.email.trim(), role: form.role });
      notify('success', `Dados de ${form.nome.trim()} atualizados.`);
      onSuccess?.();
    } catch (error) {
      setErrors({ submit: error.message || 'Não foi possível salvar.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Editar usuário" subtitle={usuario.email} icon="fa-user-pen" onClose={onClose} busy={saving}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="pn-modal__body pn-stack">
          {errors.submit && (
            <div className="pn-alert pn-alert--error" role="alert">
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {errors.submit}
            </div>
          )}
          <Field label="Nome completo" htmlFor="eu-nome" required error={errors.nome}>
            <input id="eu-nome" className="pn-input" value={form.nome} onChange={(e) => handleChange('nome', e.target.value)} disabled={saving} autoComplete="off" />
          </Field>
          <Field label="E-mail" htmlFor="eu-email" required error={errors.email}>
            <input id="eu-email" type="email" className="pn-input" value={form.email} onChange={(e) => handleChange('email', e.target.value)} disabled={saving} autoComplete="off" />
          </Field>
          <Field
            label="Nível de acesso"
            hint={isSelf ? 'Você não pode alterar o seu próprio nível de acesso.' : undefined}
          >
            <RoleSelector value={form.role} onChange={(v) => handleChange('role', v)} disabled={saving || isSelf} name="eu-role" />
          </Field>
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

export default EditarUsuarioModal;
