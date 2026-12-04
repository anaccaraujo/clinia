# ClinIA: agência de marketing digital com IA para clínicas

MVP do Projeto Prático Final da disciplina de Marketing Digital
(UNI-CET, Engenharia da Computação com IA, turma EC2026.2, Prof. Me. Juaceli Soares da Costa Junior).

- **Site publicado:** https://anaccaraujo.github.io/clinia/
- **Login de demonstração:** `equipe@clinia.com` ou `cliente@clinia.com`, senha `clinia123`

## O que é

Um site que vende os serviços de uma agência de marketing para clínicas e consultórios
(vitrine) e opera esses serviços em um painel com login (6 módulos integrados).
Proposta de valor: "Mais pacientes agendados, com marketing ético e dentro da lei."

## Arquitetura

| Módulo | Tela | O que faz |
|---|---|---|
| 0. Login | `pages/Login.jsx` | Autenticação simulada com sessão; protege os módulos 2 a 6 |
| 1. Home e Catálogo | `pages/Home.jsx` | Proposta de valor, 3 pacotes, CTA e formulário de lead com consentimento |
| 2. CRM e Dashboard | `pages/Crm.jsx` | KPIs (leads, conversão, investimento, ROI), gráfico, funil, tabelas e análise preditiva |
| 3. Copy com IA | `pages/Copy.jsx` | Gera copy a partir de tipo, objetivo, gatilhos, oferta e prompt |
| 4. Criador de mídia | `pages/Criador.jsx` | Configura imagem ou vídeo (9:16, 1:1, 4:5) e gera prévia, roteiro e prompt |
| 5. Gestor de campanhas | `pages/Campanhas.jsx` | Tráfego orgânico ou pago, credenciais das redes, Ativar e Pausar |
| 6. Auditoria | `pages/Auditoria.jsx` | 14 regras (LGPD, ECA Digital, privacidade, saúde, plataformas), parecer e aceites |

**Como os módulos se ligam**

```
Home (lead + consentimento) ──> CRM (lead entra no funil)      ──> Auditoria (registro de consentimentos)
CRM (clientes) ──> Copy ──> Criador ──> Gestor de campanhas <──> Auditoria (parecer + aceite liberam o Ativar)
```

**Organização do código (`src/`)**: `pages/` (uma tela por módulo), `components/` (blocos visuais),
`lib/` (regras e cálculos: `crm.js`, `previsao.js`, `motorCopy.js`, `auditoria.js`, `campanhas.js`),
`data/` (dados simulados) e `context/` (sessão do usuário).

## Ferramentas

React 18 e Vite (interface e build), React Router (rotas), Recharts (gráfico), LocalStorage
(persistência leve), Google Gemini API (opcional, no módulo 3), CSS próprio, sem framework visual.
Desenvolvimento assistido por IA (Claude), com revisão da dupla.

## O que é simulado neste MVP

- **Login, credenciais das redes e dados do CRM:** simulados; ficam no navegador de quem usa.
- **Análise preditiva:** pontuação no formato de regressão logística, com pesos definidos à mão.
- **Copy:** motor de regras próprio; usa o Gemini quando uma chave é informada na tela.
- **Criador:** gera prévia, roteiro e prompt; não gera o arquivo de imagem ou vídeo.
- **Auditoria:** triagem automática por regras; não substitui parecer jurídico.

## Como rodar

```bash
npm install        # só na primeira vez (requer Node.js 18 ou mais novo)
npm run dev        # abre em http://localhost:5173
npm run publicar   # gera a pasta docs/ com o site pronto para publicar
```

## Papel de cada integrante

| Integrante | Responsabilidades |
## Papel de cada integrante

| Integrante | Responsabilidades |
|---|---|
| Mauricio Lima | Identidade e posicionamento da agência (nicho, proposta de valor e pacotes); Home e Catálogo; CRM e Dashboard (métricas e análise preditiva); gravação do vídeo de demonstração |
| Ana Carla | Módulos de Copy e Criador de mídia; Gestor de campanhas e Auditoria (regras de LGPD, ECA Digital e publicidade em saúde); publicação no GitHub Pages e README |
| Ambos | Definição da arquitetura e do fluxo entre os módulos; testes de navegação em desktop e celular; revisão do código gerado com assistência de IA |

Clínicas, pessoas, preços e resultados mostrados no site são fictícios.
