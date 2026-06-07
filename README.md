# Plataforma CPA

Aplicação full-stack em `React + Vite + Express` para estudos da certificação CPA, com interface web e rotas locais para recursos de IA.

## Requisitos

- `Node.js` 20+ recomendado
- `npm`

## Configuração

1. Instale as dependências:
   ```powershell
   npm install
   ```
2. Crie o arquivo `.env` ou `.env.local` com base em `.env.example`.
3. Preencha `GEMINI_API_KEY` se quiser habilitar os recursos de IA.

Exemplo:

```env
GEMINI_API_KEY="SUA_CHAVE"
APP_URL="http://localhost:3000"
```

## Executar em desenvolvimento

Padrão:

```powershell
npm run dev
```

Se a porta `3000` já estiver ocupada, o servidor agora procura automaticamente a próxima porta livre. Se quiser forçar uma porta específica:

```powershell
$env:PORT=3001
$env:HMR_PORT=3002
npm run dev
```

Depois abra:

- `http://localhost:3000`
- ou a porta exibida no terminal

## Build de produção

```powershell
npm run build
npm run start
```

## Publicar na Netlify

Este projeto já está preparado para deploy com `Netlify Functions`.

### O que a Netlify deve usar

- Build command: `npm run build:web`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

### Variáveis de ambiente

No painel da Netlify, crie:

- `GEMINI_API_KEY`

Observação:

- Para as rotas serverless, configure a variável com escopo de `Functions`.
- As rotas `/api/ia/*` já são redirecionadas para `/.netlify/functions/*` em `netlify.toml`.

### Fluxo de deploy

1. Envie o projeto para um repositório Git.
2. Conecte o repositório na Netlify.
3. Confirme as configurações acima.
4. Adicione `GEMINI_API_KEY`.
5. Publique o site.

## Observações

- A aplicação funciona sem `GEMINI_API_KEY`, mas as rotas de IA retornam indisponibilidade controlada.
- O script `npm run clean` agora funciona no Windows sem depender de `rm -rf`.
