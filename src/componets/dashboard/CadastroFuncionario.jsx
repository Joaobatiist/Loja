import React, { useState } from 'react';
import { usuarioService } from '../../service/usuarioService';
import RoleSelector from './RoleSelector';
import { Field, Modal, usePainelUI } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const forcaSenha = (senha) => {
  let pontos = 0;
  if (senha.length >= 8) pontos += 1;
  if (/[A-Z]/.test(senha) && /[a-z]/.test(senha)) pontos += 1;
  if (/\d/.test(senha)) pontos += 1;
  if (/[^A-Za-z0-9]/.test(senha)) pontos += 1;
  if (senha.length < 6) return { nivel: 0, label: 'Muito curta' };
  return [
    { nivel: 1, label: 'Fraca' },
    { nivel: 1, label: 'Fraca' },
    { nivel: 2, label: 'Razoável' },
    { nivel: 3, label: 'Boa' },
    { nivel: 4, label: 'Forte' }
  ][pontos];
};

const CadastroFuncionario = ({ onClose, onSuccess, user }) => {
  const { notify } = usePainelUI();
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmarSenha: '', role: 'USER' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  if (user?.role !== 'ADMIN') {
    return (
      <Modal title="Acesso restrito" icon="fa-lock" onClose={onClose} size="sm">
        <div className="pn-modal__body">
          <p>Apenas administradores podem cadastrar funcionários.</p>
        </div>
        <div className="pn-modal__footer">
          <button type="button" className="pn-btn pn-btn--primary" onClick={onClose}>Entendi</button>
        </div>
      </Modal>
    );
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.nome.trim()) found.nome = 'Informe o nome completo.';
    if (!EMAIL_RE.test(form.email.trim())) found.email = 'Informe um e-mail válido.';
    if (form.senha.length < 6) found.senha = 'A senha precisa ter pelo menos 6 caracteres.';
    if (form.senha !== form.confirmarSenha) found.confirmarSenha = 'As senhas não coincidem.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const resultado = await usuarioService.criarUsuario({
        nome: form.nome.trim(),
        email: form.email.trim(),
        senha: form.senha,
        role: form.role
      });
      if (!resultado?.success) throw new Error('Não foi possível cadastrar o funcionário.');
      notify('success', `${form.nome.trim()} já pode acessar o painel com ${form.email.trim()}.`);
      (onSuccess || onClose)();
    } catch (error) {
      setErrors({ submit: error.message || 'Erro ao cadastrar funcionário.' });
    } finally {
      setSaving(false);
    }
  };

  const forca = form.senha ? forcaSenha(form.senha) : null;

  return (
    <Modal
      title="Novo funcionário"
      subtitle="Crie um acesso ao painel para alguém da equipe"
      icon="fa-user-plus"
      onClose={onClose}
      busy={saving}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="pn-modal__body pn-stack">
          {errors.submit && (
            <div className="pn-alert pn-alert--error" role="alert">
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {errors.submit}
            </div>
          )}

          <Field label="Nome completo" htmlFor="nf-nome" required error={errors.nome}>
            <input id="nf-nome" className="pn-input" value={form.nome} onChange={(e) => handleChange('nome', e.target.value)} placeholder="Ex.: Maria Souza" disabled={saving} autoComplete="off" autoFocus />
          </Field>

          <Field label="E-mail de acesso" htmlFor="nf-email" required error={errors.email}>
            <input id="nf-email" type="email" className="pn-input" value={form.email} onChange={(e) => handleChange('email', e.target.value)} placeholder="maria@empresa.com" disabled={saving} autoComplete="off" />
          </Field>

          <div className="pn-form-grid">
            <Field label="Senha inicial" htmlFor="nf-senha" required error={errors.senha}>
              <div className="pn-input-group">
                <input
                  id="nf-senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  className="pn-input"
                  value={form.senha}
                  onChange={(e) => handleChange('senha', e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  disabled={saving}
                  autoComplete="new-password"
                />
                <button type="button" className="pn-input-group__btn" onClick={() => setMostrarSenha((v) => !v)} aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>
                  <i className={`fa-regular ${mostrarSenha ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
              {forca && !errors.senha && (
                <div className={`pn-strength pn-strength--${forca.nivel}`}>
                  <span /><span /><span /><span />
                  <small>{forca.label}</small>
                </div>
              )}
            </Field>
            <Field label="Confirmar senha" htmlFor="nf-confirmar" required error={errors.confirmarSenha}>
              <input
                id="nf-confirmar"
                type={mostrarSenha ? 'text' : 'password'}
                className="pn-input"
                value={form.confirmarSenha}
                onChange={(e) => handleChange('confirmarSenha', e.target.value)}
                placeholder="Repita a senha"
                disabled={saving}
                autoComplete="new-password"
              />
            </Field>
          </div>

          <Field label="Nível de acesso">
            <RoleSelector value={form.role} onChange={(v) => handleChange('role', v)} disabled={saving} name="nf-role" />
          </Field>
        </div>
        <div className="pn-modal__footer">
          <button type="button" className="pn-btn pn-btn--ghost" onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="submit" className="pn-btn pn-btn--primary" disabled={saving}>
            {saving ? <><span className="pn-spinner" aria-hidden="true" /> Cadastrando…</> : <><i className="fa-solid fa-user-plus" aria-hidden="true"></i> Cadastrar funcionário</>}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CadastroFuncionario;
