# mentoria-1a1-lp

Landing page + fluxo de aplicação (quiz multi-step) da **Mentoria 1-a-1**.

Site estático, zero build: HTML + CSS inline + fontes. Deploy direto na Vercel/Netlify/GitHub Pages.

## Estrutura

```
index.html          landing principal
aplicar/index.html  quiz de aplicação (10 perguntas → WhatsApp)
img/                fotos (hero, work, perfil) + logo 99labdev
```

## Identidade visual (MIV 99LabDev)

- **Cores:** Cinza `#292A25` · Roxo `#B078FF` (principais) · Verde `#3CD3A4` · Amarelo `#D9D353` (secundárias)
- **Tipografia:** Raleway (títulos 800 + corpo) · IBM Plex Mono (kickers/tech)
- **Logo:** `img/logo-99labdev.png` (assinatura prioritária, funde no fundo charcoal)

## Fluxo do /aplicar/

Quiz de 10 passos que coleta: nome, instagram, whatsapp, email, momento,
faturamento, experiência com IA, motivo, investimento e urgência. Sem backend:
a tela final abre o WhatsApp com a aplicação inteira pré-preenchida na
mensagem — não há gravação de leads em banco.

## Setup (antes de publicar)

O número de WhatsApp de destino está fixo em `aplicar/index.html` (ou, na
versão React, em `src/aplicar/Quiz.jsx`), na constante `WPP_NUM` — formato
E.164 sem `+` (ex.: `5511999999999`).

## Rodar local

```bash
python3 -m http.server 8000
# http://localhost:8000
```

---
Clone de referência montado para a 99lab. Design e copy originais adaptados;
contato via WhatsApp reconfigurado para credenciais próprias.
