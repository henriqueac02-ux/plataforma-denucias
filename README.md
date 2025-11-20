# Frontend (HTML + CSS + JS puro) — Plataforma de Denúncias

Arquivos incluídos:
- index.html        -> formulário para enviar denúncia (texto ou áudio)
- status.html       -> checar status por código
- painel.html       -> painel administrativo simples (listar denúncias)
- assets/css/estilo.css
- assets/js/app.js

Como usar:
1. Coloque estes arquivos em um servidor web simples (ou abra `index.html` localmente para testes).
2. Configure o backend para rodar em `http://localhost:3000` (padrão do backend que criei).
3. No arquivo `assets/js/app.js`, se necessário, ajuste a variável `API_BASE` para o endereço do seu backend.
4. Teste enviar denúncias pela página principal e consulte o status em `status.html`.

Observação:
- Upload de áudio usa o campo `audio` e envia para `POST /denuncia/upload-audio/:codigo`.
- Enviar texto usa `POST /denuncia` com JSON `{ "texto": "..." }`.
- Painel administrativo usa `GET /denuncia/listar` — se o seu backend não tiver esse endpoint, ignore o painel ou eu posso adaptar o backend para suportá-lo.

Segurança:
- Estas páginas são um front-end de demonstração. Não use em produção sem HTTPS e validações adicionais.
