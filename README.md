# SoftTech • Soluções em IA

Site institucional da **SoftTech**: agentes de IA, automações e sites para empresas e profissionais de todo o Brasil.

🌐 www.iasofttech.com.br · 📷 Instagram [@iasofttech](https://instagram.com/iasofttech)

## Estrutura

```
index.html          Página única (todas as seções)
css/style.css       Estilos (tema escuro, destaque índigo #5B5BFF)
js/main.js          Navegação, FAQ, formulário de contato (WhatsApp)
js/hero.js          Animação do núcleo de partículas (Canvas 2D)
js/demos.js         Demonstrações interativas (ilustrativas)
js/data.js          Número do WhatsApp e conteúdo das demos
js/analytics.js     dataLayer para GTM/GA4 (sem IDs configurados)
assets/             Símbolo do logo e imagem de compartilhamento (og.png)
marca/              Logo final em SVG e PNG (fundo claro, escuro e transparente)
robots.txt, sitemap.xml
```

## Como rodar

É um site estático, sem build. Abra o `index.html` no navegador ou rode um servidor local:

```bash
python3 -m http.server 8000
# acesse http://localhost:8000
```

## Publicação

Pode ser hospedado em qualquer serviço de site estático (Netlify, Vercel, GitHub Pages). Basta apontar para a raiz do repositório e configurar o domínio `www.iasofttech.com.br`.

## Identidade visual

- Azul-noite `#0E0F2A` · Índigo `#5B5BFF`
- Fonte: Space Grotesk
