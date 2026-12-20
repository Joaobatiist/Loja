import React from 'react';
import { Field, normalizar } from './ui';

// Campos compartilhados entre "Cadastrar produto" e "Editar produto"
export const validarProduto = (values) => {
  const errors = {};
  if (!values.nome?.trim()) errors.nome = 'Informe o nome do produto.';
  if (!values.marca?.trim()) errors.marca = 'Informe a marca.';
  if (!values.categoria?.trim()) errors.categoria = 'Escolha ou digite uma categoria.';
  const qtd = Number(values.quantidade);
  if (values.quantidade === '' || !Number.isFinite(qtd) || qtd < 0) errors.quantidade = 'Quantidade inválida.';
  return errors;
};

// Usa a grafia já existente (ex.: "limpeza" -> "Limpeza") para não duplicar filtros na loja
export const ajustarGrafia = (valor, opcoes) => {
  const achado = opcoes.find((o) => normalizar(o.valor) === normalizar(valor));
  return achado ? achado.valor : valor.trim();
};

const ProdutoFields = ({ values, onChange, errors = {}, disabled, marcas = [], categorias = [], idPrefix = 'prod' }) => {
  const qtd = Number(values.quantidade) || 0;
  const categoriaNova =
    values.categoria?.trim() && !categorias.some((c) => normalizar(c.valor) === normalizar(values.categoria));

  return (
    <div className="pn-form-grid">
      <Field label="Nome do produto" htmlFor={`${idPrefix}-nome`} required error={errors.nome} className="pn-span-2">
        <input
          id={`${idPrefix}-nome`}
          className="pn-input"
          value={values.nome || ''}
          onChange={(e) => onChange('nome', e.target.value)}
          placeholder="Ex.: Desinfetante Lavanda 2L"
          disabled={disabled}
          maxLength={120}
          autoComplete="off"
        />
      </Field>

      <Field label="Marca" htmlFor={`${idPrefix}-marca`} required error={errors.marca}>
        <input
          id={`${idPrefix}-marca`}
          className="pn-input"
          list={`${idPrefix}-marcas`}
          value={values.marca || ''}
          onChange={(e) => onChange('marca', e.target.value)}
          onBlur={(e) => e.target.value && onChange('marca', ajustarGrafia(e.target.value, marcas))}
          placeholder="Ex.: Ypê"
          disabled={disabled}
          autoComplete="off"
        />
        <datalist id={`${idPrefix}-marcas`}>
          {marcas.map((m) => <option key={m.valor} value={m.valor} />)}
        </datalist>
      </Field>

      <Field label="Quantidade em estoque" htmlFor={`${idPrefix}-qtd`} required error={errors.quantidade}>
        <div className="pn-stepper">
          <button type="button" onClick={() => onChange('quantidade', Math.max(qtd - 1, 0))} disabled={disabled || qtd <= 0} aria-label="Diminuir">
            <i className="fa-solid fa-minus" aria-hidden="true"></i>
          </button>
          <input
            id={`${idPrefix}-qtd`}
            type="number"
            inputMode="numeric"
            min="0"
            value={values.quantidade}
            onChange={(e) => onChange('quantidade', e.target.value === '' ? '' : Number(e.target.value))}
            disabled={disabled}
          />
          <button type="button" onClick={() => onChange('quantidade', qtd + 1)} disabled={disabled} aria-label="Aumentar">
            <i className="fa-solid fa-plus" aria-hidden="true"></i>
          </button>
        </div>
      </Field>

      <Field
        label="Categoria"
        htmlFor={`${idPrefix}-categoria`}
        required
        error={errors.categoria}
        hint={categoriaNova ? 'Nova categoria: ela vai aparecer como um novo filtro na loja.' : 'Escolha uma existente ou digite uma nova.'}
        className="pn-span-2"
      >
        <input
          id={`${idPrefix}-categoria`}
          className="pn-input"
          list={`${idPrefix}-categorias`}
          value={values.categoria || ''}
          onChange={(e) => onChange('categoria', e.target.value)}
          onBlur={(e) => e.target.value && onChange('categoria', ajustarGrafia(e.target.value, categorias))}
          placeholder="Ex.: Limpeza"
          disabled={disabled}
          autoComplete="off"
        />
        <datalist id={`${idPrefix}-categorias`}>
          {categorias.map((c) => <option key={c.valor} value={c.valor} />)}
        </datalist>
        {categorias.length > 0 && (
          <div className="pn-chips" role="group" aria-label="Categorias existentes">
            {categorias.map((c) => (
              <button
                key={c.valor}
                type="button"
                className={`pn-chip ${normalizar(values.categoria) === normalizar(c.valor) ? 'is-active' : ''}`}
                onClick={() => onChange('categoria', c.valor)}
                disabled={disabled}
              >
                {c.valor}
              </button>
            ))}
          </div>
        )}
      </Field>
    </div>
  );
};

export default ProdutoFields;
