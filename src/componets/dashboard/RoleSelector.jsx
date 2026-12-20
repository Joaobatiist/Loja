import React from 'react';

const ROLES = [
  {
    value: 'USER',
    icon: 'fa-user',
    title: 'Funcionário',
    text: 'Cadastra, edita e exclui produtos do catálogo.'
  },
  {
    value: 'ADMIN',
    icon: 'fa-user-shield',
    title: 'Administrador',
    text: 'Tudo do funcionário, mais gerenciar a equipe e os acessos.'
  }
];

const RoleSelector = ({ value, onChange, disabled, name = 'role' }) => (
  <div className="pn-roles" role="radiogroup" aria-label="Nível de acesso">
    {ROLES.map((r) => (
      <label key={r.value} className={`pn-role ${value === r.value ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`}>
        <input
          type="radio"
          name={name}
          value={r.value}
          checked={value === r.value}
          onChange={() => onChange(r.value)}
          disabled={disabled}
          className="pn-sr-only"
        />
        <span className="pn-role__icon"><i className={`fa-solid ${r.icon}`} aria-hidden="true"></i></span>
        <span className="pn-role__text">
          <strong>{r.title}</strong>
          <span>{r.text}</span>
        </span>
        <span className="pn-role__check" aria-hidden="true"><i className="fa-solid fa-check"></i></span>
      </label>
    ))}
  </div>
);

export default RoleSelector;
