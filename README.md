# Plataforma CPA

Aplicacao full-stack em `React + Vite + Express` para estudos da certificacao CPA, com interface web e rotas locais para recursos de IA.

## Requisitos

- `Node.js` 20+ recomendado
- `npm`

## Configuracao

1. Instale as dependencias:
   ```powershell
   npm install
   ```
2. Crie o arquivo `.env` ou `.env.local` com base em `.env.example`.
3. Preencha `GEMINI_API_KEY` se quiser habilitar os recursos de IA.
4. Para login sincronizado entre dispositivos, configure tambem o Supabase.

Exemplo:

```env
GEMINI_API_KEY="SUA_CHAVE"
APP_URL="http://localhost:3000"
VITE_SUPABASE_URL="https://SEU_PROJETO.supabase.co"
VITE_SUPABASE_ANON_KEY="SUA_SUPABASE_ANON_KEY"
VITE_AUTH_EMAIL_DOMAIN="plataformacpa.local"
SUPABASE_URL="https://SEU_PROJETO.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="SUA_SUPABASE_SERVICE_ROLE_KEY"
AUTH_EMAIL_DOMAIN="plataformacpa.local"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="SUA_SENHA_FORTE"
ADMIN_DISPLAY_NAME="Administrador"
```

## Executar em desenvolvimento

Padrao:

```powershell
npm run dev
```

Se a porta `3000` ja estiver ocupada, o servidor procura automaticamente a proxima porta livre. Se quiser forcar uma porta especifica:

```powershell
$env:PORT=3001
$env:HMR_PORT=3002
npm run dev
```

Depois abra:

- `http://localhost:3000`
- ou a porta exibida no terminal

## Build de producao

```powershell
npm run build
npm run start
```

## Publicar na Netlify

Este projeto ja esta preparado para deploy com `Netlify Functions`.

### O que a Netlify deve usar

- Build command: `npm run build:web`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

### Variaveis de ambiente

No painel da Netlify, crie:

- `GEMINI_API_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_AUTH_EMAIL_DOMAIN`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_EMAIL_DOMAIN`

Observacoes:

- `VITE_*` precisa ficar disponivel no build do frontend.
- `SUPABASE_SERVICE_ROLE_KEY` deve ficar apenas nas Functions e nunca no frontend.
- As rotas `/api/ia/*` ja sao redirecionadas para `/.netlify/functions/*` em `netlify.toml`.
- A rota `/api/admin/users` usa Netlify Functions para criar, editar, listar e excluir usuarios de forma centralizada.

### Fluxo de deploy

1. Envie o projeto para um repositorio Git.
2. Conecte o repositorio na Netlify.
3. Confirme as configuracoes acima.
4. Adicione as variaveis de ambiente.
5. Publique o site.

## Criar o primeiro administrador

Depois de preencher o `.env`, rode:

```powershell
npm run setup:admin
```

Isso cria ou atualiza o primeiro usuario administrador no Supabase usando:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_DISPLAY_NAME`

## Observacoes

- A aplicacao funciona sem `GEMINI_API_KEY`, mas as rotas de IA retornam indisponibilidade controlada.
- Se o Supabase nao estiver configurado, o app continua com o fallback local para desenvolvimento.
- O script `npm run clean` funciona no Windows sem depender de `rm -rf`.
