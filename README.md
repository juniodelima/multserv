# MULTSERV · Gestão de Contratos e Documentos

Protótipo de sistema web para o Grupo MULTSERV: gestão de contratos, pessoas, Departamento Pessoal, documentos e controladoria.

> **Importante:** o projeto chegou só como **build compilado** (Vite + React + Tailwind, tudo embutido num HTML).
> O código-fonte original (`.jsx`/`.tsx`) **não está aqui**. O que temos é o JavaScript compilado,
> formatado para ficar legível e editável.

## Estrutura

```
multserv/
├─ original/                       # HTML recebido + CSS compilado original (backup; não editar)
├─ src/
│  ├─ index.html
│  ├─ styles/                      # FONTE do CSS (editar aqui)
│  │  ├─ main.css                  # entrada do Tailwind v4 + tema (raios, pesos, cores)
│  │  ├─ legacy.css                # fontes e componentes herdados do original
│  │  └─ design.css                # design 2026: cartões, botões, campos, tabelas, layout
│  └─ assets/
│     ├─ app.js                    # todo o JS (React + bibliotecas + app), formatado
│     ├─ style.css                 # GERADO pelo Tailwind a partir de src/styles (não editar)
│     ├─ fonts/  icons/
├─ dist/                           # gerado pelo build: HTML único para entregar
├─ tools/
│  ├─ split.mjs                    # HTML único -> src/
│  ├─ build.mjs                    # src/ -> dist/ (HTML único)
│  ├─ tour.mjs                     # entra num perfil e fotografa todas as telas (GUIA=1 mantém os balões)
│  ├─ eval.mjs                     # entra num perfil e roda um script de teste na página
│  └─ check-ui.mjs                 # fotografa um modal e a busca (Ctrl+K)
└─ package.json
```

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | instala Tailwind, Prettier e Puppeteer (só na primeira vez) |
| `npm run build` | gera o CSS e o `dist/MULTSERV-sistema-completo.html` (abre com duplo clique) |
| `npm run css` | só regera `src/assets/style.css` |
| `npm run shots` | prints de todas as telas em `shots/` (perfil Administrador) |
| `node tools/tour.mjs <pasta> dist/MULTSERV-sistema-completo.html "Departamento Pessoal" 390 844` | prints de outro perfil / tamanho |

**Importante:** o CSS é gerado pelo Tailwind lendo as classes de `app.js`. Ao usar uma classe nova no JS, rode `npm run build`.

## Design 2026

- Fundo `#F5F5F7`, cartões brancos (raio 24px, linha fina, sombra suave), botões em pílula.
- Preto `#1D1D1F` como cor principal; acento verde-limão `#C6F24E` só em destaques (item ativo, anel do painel, prioridades).
- Números grandes em peso leve (`.ms-num`), rótulos sem caixa alta.
- Paleta em `u4.colors` no `app.js` (aplicada em tempo de execução); raios/pesos em `src/styles/main.css`.
- Layout: menu lateral flutuante à esquerda (grupo ativo aberto, demais recolhidos), cabeçalho claro com busca, notificações e conta; no celular, barra inferior flutuante.
- Painel inicial (`MsHome` no `app.js`) usado por Administrador e DP: saudação, atalhos, conformidade, 4 indicadores, prioridades do dia e próximos vencimentos.
- Painel gerencial da Controladoria (`MsPainel`): anéis de saúde da operação (documentos em dia, ausências cobertas, pastas do mês e índice geral), 4 números do dia, evolução do quadro, situação dos documentos e ranking de pendências. A análise antiga com filtros (`Tb` com `embedded`) fica recolhida em "Análise detalhada".
- Endereços por tela (`msRotaLer`/`msRotaUrl`): cada tela tem um link próprio (ex.: `#/colaboradores`, `#/inicio?c=ctr-1&m=2026-11`). O voltar/avançar do navegador e o F5 funcionam, e a aba mostra o nome da tela.
- Atalhos: `Ctrl+K` ou `/` abre a busca; `?` abre a explicação da tela.
- Filtros e abas das listas ficam no link (`msUseParam`): F5 e voltar mantêm a tela como estava.
- Ações em lote nas tabelas de documentos (`MsLoteBar`, `MsLoteValidade`): selecionar, exportar só os escolhidos e atualizar a validade de vários de uma vez.
- Tabelas compactas (menu da conta, classe `ms-compact` no html) e "Recentes" na busca (`msRecentes`).
- Documento que vence hoje mostra só "Vence hoje" (`MsDocStatus`).
- Balões explicativos por tela (`MsGuias` + `MsGuide`): aparecem na primeira visita a cada tela (por perfil), podem ser pulados e reabertos no botão "?" do topo ou em "Como usar esta tela" no menu da conta. Para desligar: "Desligar dicas automáticas" no mesmo menu. Alvos são seletores (`sel`) ou o começo do texto de um botão (`btn`).

## Como o sistema funciona

- **Dados:** não há servidor. Na primeira carga o app gera uma base fictícia (modo `estresse`: 12 contratos e 1.300 colaboradores; também há o modo `demo`)
  e salva no **IndexedDB** do navegador (banco `gcd`, chave `gcd-db-v9`). Se o IndexedDB falhar, roda só em memória.
  O Supabase aparece apenas num texto da tela de configurações; não há integração real.
- **Usuários fictícios / perfis:** `admin` (Rafael Mendes), `dp` (Carla Lima), `controladoria` (Bruno Teixeira).
- **Permissões:** `contracts.*`, `companies.edit`, `employees.*`, `documents.*`, `ccts.*`, `financeiro.*`,
  `reports.view`, `dashboard.controladoria`, `admin.access`, `audit.view`, `users.manage`, `permissions.manage`, `settings.manage`.

### Módulos (menu lateral)

| Grupo | Telas |
|---|---|
| Visão geral | Dashboard, Pendências |
| Gestão de contratos | Contratos, Empresas |
| Gestão de pessoas | Colaboradores, Coberturas (folguistas, faltas, férias) |
| Departamento Pessoal | Rotinas do DP, Sindicatos e CCTs (convenções, reajustes, comparação de versões) |
| Gestão documental | Central de documentos, Vencimentos, Tipos documentais, Obrigatoriedade |
| Controladoria | Painel gerencial, Relatórios |
| Administração | Usuários, Perfis, Permissões, Configurações, Auditoria |

## Mapa do `src/assets/app.js`

| Linhas (aprox.) | Conteúdo |
|---|---|
| 1 – 21.200 | bibliotecas: React, React DOM, Framer Motion, ícones Lucide etc. (não mexer) |
| ~21.218 | dados fictícios: usuários (`_m`), permissões por perfil |
| ~22.548 | armazenamento: `localStorage` (`Hh`) e IndexedDB (`Jh` ler / `Yh` gravar) |
| ~24.304 | provedor da base de dados (`Ov`): carga, salvamento e reset |
| ~25.000 | definição do menu (`Py`): ids, rótulos, ícones, permissões |
| busca `function MsHome` | painel inicial novo |
| busca `function MsPainel` | painel gerencial da Controladoria |
| busca `MsGuias = {` | textos e alvos dos balões de cada tela |
| busca `function g8` / `n8` / `r8` / `x8` | layout, cabeçalho, menu lateral, login |
| 25.700 – fim | componentes e telas do app |

Os nomes de funções e variáveis são curtos (`J2`, `Py`, `Ov`...) porque o código foi minificado. Para achar algo, busque pelos **textos da tela**
(ex.: `Painel gerencial`), que continuam em português.
