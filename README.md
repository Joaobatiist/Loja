# LimpaTech — Catálogo digital com pedido de orçamento

Site institucional e catálogo de produtos feito para a **Limpa Tech**, uma distribuidora de materiais de limpeza. O cliente navega pelos produtos, monta uma lista com as quantidades que quer e envia essa lista pelo **WhatsApp**. Um atendente responde com os valores.

O site **não tem pagamento online**, e isso foi um pedido do próprio cliente: a venda é fechada na conversa com o atendente, para manter o contato próximo com quem compra.

## Funcionalidades

### Vitrine (`/`)
- Catálogo com busca por nome ou marca e filtro por categoria
- Paginação de 24 produtos por página
- Lista de orçamento (carrinho) com controle de quantidade, salva no `localStorage` para não se perder ao recarregar a página
- Envio da lista pelo WhatsApp com a mensagem já pronta (`wa.me`)
- Seções institucionais: Como funciona, Sobre, Clientes parceiros e Contato
- Layout responsivo, com skeleton durante o carregamento e avisos (toast) ao adicionar itens

### Painel administrativo (`/dashboard`)
- Login com e-mail e senha (Supabase Auth)
- Visão geral com resumo de produtos e usuários
- **Produtos:** cadastrar, listar, editar e excluir
- Upload de foto do produto, redimensionada e comprimida no navegador (máx. 800px, JPEG) antes de ir para o Supabase Storage
- **Usuários** (só para administradores): cadastrar, listar, editar e excluir

### Perfis de acesso

| Perfil | Produtos | Usuários |
|---|---|---|
| Administrador (`ADMIN`) | ✅ | ✅ |
| Funcionário (`USER`) | ✅ | ❌ |

## Tecnologias

- **React 18** (Create React App)
- **React Router 6**
- **Supabase**: PostgreSQL, Auth, Storage e Edge Functions
- CSS puro
- Font Awesome e Lucide (ícones)

## Estrutura

```
src/
├── pages/            # loja.jsx (vitrine) e dashboard.jsx (painel)
├── componets/
│   ├── loja/         # componentes da vitrine
│   ├── dashboard/    # componentes do painel
│   └── lojasParceiras/
├── hooks/            # useLoja e useDashboard (estado e regras de cada tela)
├── service/          # produtoService e usuarioService (acesso ao Supabase)
├── lib/supabase.js   # cliente do Supabase
├── config/contato.js # WhatsApp, telefone, e-mail e redes da loja
├── utils/            # compressão de imagem
└── style/            # CSS da vitrine e do painel
```

## Como rodar localmente

**Pré-requisitos:** Node.js 18+ e um projeto no [Supabase](https://supabase.com).

```bash
git clone https://github.com/Joaobatiist/Loja.git
cd Loja
npm install
```

Crie um arquivo `.env` na raiz:

```env
REACT_APP_SUPABASE_URL=https://seu-projeto.supabase.co
REACT_APP_SUPABASE_ANON_KEY=sua-anon-key
# opcional (padrão: produtos)
REACT_APP_SUPABASE_BUCKET=produtos
```

```bash
npm start        # desenvolvimento em http://localhost:3000
npm run build    # build de produção
```

## Configuração do Supabase

**Tabela `produtos`:** `id`, `nome`, `marca`, `categoria`, `foto` (URL), `quantidade`, `usuario_id`, `created_at`

**Tabela `usuarios`:** `id` (mesmo id do Auth), `nome`, `email`, `role` (`ADMIN` ou `USER`), `created_at`, `updated_at`

**Storage:** um bucket **público** chamado `produtos` para as fotos.

**Edge Function:** novos usuários são criados por uma Edge Function (`quick-responder`) que recebe `email`, `senha`, `nome` e `role`. Assim, o cadastro com a chave de serviço fica no servidor e não exposto no navegador.

> Configure as políticas de RLS para que só usuários autenticados possam alterar produtos e só administradores possam alterar usuários.

## Personalização

Os dados de contato (WhatsApp, telefone, e-mail, Instagram e CNPJ) ficam centralizados em `src/config/contato.js`. Uma alteração ali vale para o site inteiro.

## Autor

**João Victor**: [github.com/Joaobatiist](https://github.com/Joaobatiist)
