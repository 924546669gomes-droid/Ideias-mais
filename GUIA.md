# Configurar o VIBELY

## Firebase (console.firebase.google.com)
1. Criar projeto e adicionar uma app Web. Copiar apiKey, authDomain, projectId e appId para `config.js`.
2. Authentication > Sign-in method > ativar Google.
3. Authentication > Settings > Authorized domains > juntar o domínio do site (ex.: utilizador.github.io).
4. Firestore Database > criar (modo de produção) > Rules > colar `firestore.rules` > Publish.

## Cloudinary (cloudinary.com)
1. Copiar o Cloud name para `config.js`.
2. Settings > Upload > Upload presets > criar um preset **Unsigned**; limitar formatos (jpg, png, webp, pdf, mp4). Copiar o nome para `config.js`.
3. Settings > Security > ativar "Allow delivery of PDF and ZIP files".

Nunca publicar o API secret.
