# Medição do danielmagal.com.br

Mesma base do magalconcursos.com.br. Objetivo: saber quantos visitam, de onde vêm, o que leem, onde clicam e quantos chamam no WhatsApp (o lead deste site).

## Ferramentas

Os IDs ficam em `_config.yml`, bloco `medicao`. Campo vazio = ferramenta desligada. Carregamento e eventos em `assets/js/medicao.js`.

| Ferramenta | ID | Status | Onde ver |
|---|---|---|---|
| Google Analytics 4 | `G-W68RCBQQLF` | Ligado | analytics.google.com, conta Google do Daniel (a mesma do magalconcursos), propriedade **danielmagal** (569056560), fluxo "Site" |
| Microsoft Clarity | `zqxjwedo1p` | Ligado | clarity.microsoft.com, projeto **danielmagal** (mapas de calor e gravações) |
| Google Search Console | arquivo `googleed95bd87fdafda56.html` | Verificado (prefixo `https://danielmagal.com.br/`) | search.google.com/search-console |
| Pixel da Meta | vazio | Desligado até começar anúncios | business.facebook.com → Gerenciador de Eventos |
| Google Tag Manager | vazio | Opcional | só se um dia usar um contêiner próprio |

## Consentimento (LGPD)

- Consent Mode v2 começa com tudo `denied`. Sem aceite, o GA4 recebe só sinais anônimos, sem cookies.
- O aviso de cookies (`#cookies`, no `_includes/footer.html`) aparece se houver ao menos um ID preenchido e a pessoa ainda não escolheu.
- "Aceitar" libera o consentimento e carrega Clarity e Pixel. "Só o essencial" não carrega nada.
- A escolha fica em `localStorage` (`dm_consent`). Em `/privacidade/`, o botão "Rever minha escolha" apaga a escolha.

## Origem do visitante

- O `medicao.js` lê `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid` e `gclid`. Sem UTM, guarda o site de onde a pessoa veio (`ref`, ex.: `google.com`, `linkedin.com`).
- Guarda o primeiro toque (`dm_first_touch`) e o último (`dm_last_touch`) no `localStorage`.
- **A origem vai junto na mensagem do WhatsApp**: no clique, a mensagem pronta ganha no fim `(origem: instagram/bio)`. Assim cada conversa que chega já diz de onde veio. Sem origem conhecida, a mensagem fica como está.
- O Clarity recebe as marcas `utm_source`, `utm_medium`, `utm_campaign`, `referrer`, `primeira_origem` e `lead` (filtráveis nas gravações). Gravações de quem chamou no WhatsApp são priorizadas.

## Links curtos com UTM

Definidos em `vercel.json` (redirect 307). Destino: `/?utm_source=X&utm_medium=Y&utm_campaign=captacao`.

| Onde usar | Link | utm_source / utm_medium |
|---|---|---|
| Bio do Instagram | danielmagal.com.br/ig | instagram / bio |
| Stories | danielmagal.com.br/story | instagram / story |
| Reels | danielmagal.com.br/reels | instagram / reels |
| Posts do LinkedIn | danielmagal.com.br/linkedin | linkedin / post |
| Perfil do LinkedIn (site do perfil) | danielmagal.com.br/in | linkedin / perfil |
| Descrição de vídeos do YouTube | danielmagal.com.br/yt | youtube / descricao |
| Chat das lives | danielmagal.com.br/live | youtube / live |
| Substack | danielmagal.com.br/substack | substack / newsletter |
| Grupos de WhatsApp | danielmagal.com.br/wpp | whatsapp / grupo |
| E-mails | danielmagal.com.br/email | email / lista |

Para uma campanha nova, criar outro redirect no `vercel.json` mudando o `utm_campaign`. UTMs sempre em minúsculas, sem acento.

## Eventos enviados

| Evento GA4 | Quando | Parâmetros | Evento Meta |
|---|---|---|---|
| `generate_lead` | Clique em qualquer botão ou link do WhatsApp | `lead_channel` (whatsapp), `publico` (universitario, transicao, geral), `cta_location`, `cta_text`, `origem` | Lead |
| `outbound_click` | Saída para Substack, Instagram, magalconcursos etc. | `destino`, `cta_location` | |
| `cta_click` | Outros botões e links do menu | `cta_type`, `cta_location` | |
| `section_view` | Seção 35% visível pela primeira vez | `section` | |
| `scroll_depth` | 25, 50, 75 e 90% da página | `percent` | |

`cta_location` e `section` vêm do atributo `data-secao`. Home: `topo`, `caminhos`, `historia`, `mapa`, `licoes`, `frase`, `escritos`, `final`. Sobre: `sobre-topo`, `sobre-origem`, `sobre-ime-ita`, `sobre-atleta`, `sobre-5`, `sobre-6`, `sobre-final`. Fim dos textos: `fim-do-texto`. Contato: `contato`. Fora de seção: `cabecalho`, `rodape`, `texto`, `pagina`.

**Pendente:** marcar `generate_lead` como evento-chave no GA4 (Administrador → Eventos → estrela). O GA4 só lista o evento depois que o primeiro clique real no WhatsApp chega. Os eventos-chave `close_convert_lead` e `qualify_lead` vieram do objetivo "Gerar leads" e não são usados pelo site.

Configurações feitas nos painéis (10/12/2026): retenção de dados de evento em 14 meses; GA4 vinculado ao Search Console; sitemap enviado no Search Console (11 páginas). Falta vincular Clarity ↔ GA4 (Clarity → Settings → Setup → Google Analytics), que pede autorização da conta Google.

## Cache

`/assets/*` tem cache de 1 ano. Por isso CSS e JS são chamados com `?v=<hora do build>` (em `_includes/head.html` e `_includes/footer.html`): cada publicação força o navegador a pegar a versão nova.
