---
name: Auditoria UX/UI Proativa
description: Um auditor automático de CSS e Tailwind para garantir layouts em Dark Mode e componentes premium. Deve ser acionado por palavras-chave (UX, UI, implementar) ou protocolo start.
---

# Auditoria UX/UI Proativa - Ecclesiam App

Esta skill foi criada para garantir a conformidade constante com o `PROTOCOLO_DEV_UX_UI.md` durante o desenvolvimento do **Ecclesiam App**.

## Como funciona?
Sempre que você (IA) receber instruções para modificar UI, ou o usuário usar palavras-chave como **implementar**, **adicionar botão**, **UX**, **UI**, ou acionar o **protocolo start**, você DEVE executar OBRIGATORIAMENTE as etapas abaixo em ordem.

---

## ⚡ PROTOCOLO START — Sequência Obrigatória

Ao receber o comando "protocolo start" (ou variações como "execute o protocolo start"), execute as seguintes etapas **sempre, em ordem, sem pular nenhuma**:

### Etapa 1 — Verificação de Sincronicidade do Repositório
Execute o comando abaixo para verificar se o repositório local está sincronizado com o remoto:

```bash
git fetch origin && git status && git log --oneline -3
```

- Se o local estiver **à frente** do remoto: informar ao usuário e perguntar se deseja fazer `git push`.
- Se o remoto estiver **à frente** do local: executar `git pull --rebase origin main` e reportar o resultado.
- Se houver **divergência**: executar `git pull --rebase origin main`, resolver eventuais conflitos e reportar.
- Se estiver **sincronizado**: apenas confirmar ao usuário.

### Etapa 2 — Iniciar o Servidor Local
Verifique se o servidor de desenvolvimento Next.js já está rodando:

```bash
npm run dev
```

Aguardar a confirmação `✓ Ready` no log antes de prosseguir.
Link de acesso: `http://localhost:3000`

### Etapa 3 — Auditoria UX/UI
Somente após concluir as etapas 1 e 2, executar o script de varredura:

```bash
node .agents/skills/ux_ui_auditor/scripts/audit_ux_ui.js
```

Após o script, verificar tamanho dos arquivos editados e acionar a Skill Anti-Monolito se algum ultrapassar 350 linhas.

### Etapa 4 — Ativação do Gerente de Projeto (Varredura do Plano)
Somente após concluir as etapas 1, 2 e 3, acione a skill `project_manager`:

```bash
node .agents/skills/project_manager/scripts/scan_plan.js
```

Apresente o resumo de progresso das fases e entregue o **Card Executivo do Próximo Passo** para direcionar o trabalho da sessão.

---


## O que deve ser avaliado/corrigido?
1. **Cores estáticas no Dark Mode**: Classes como `bg-white`, `bg-black`, `text-black` avulsas em layouts.
2. **Arredondamento Padrão**: Cantos arredondados estilo SaaS moderno (`rounded-2xl`, `rounded-xl`). Proibido `rounded-none`.
3. **Glassmorphism**: Aplicação de `backdrop-blur-md` ou `backdrop-blur-xl`.
4. **Otimização de Espaços**: Quando formulários ou cards deixarem espaços vazios na tela, organize-os em duas colunas (`grid grid-cols-1 lg:grid-cols-2`).
5. **Regra White-Label**: Garantir ausência do termo ou logo "Ecclesiam" nas páginas públicas do portal do fiel.

---

## 🎨 Fonte Oficial da Identidade Visual do Ecclesiam App (SaaS)

Sempre que for necessário utilizar logotipos, ícones, marcas d'água, favicons ou referências visuais da marca institucional **Ecclesiam App** (ex: painel Super Admin, tela de login SaaS `ecclesiamapp.com.br`, selos discretos no Gate de Homologação `/acesso-piloto`, materiais e apresentações), a **fonte oficial e obrigatória** de ativos é a pasta:

```text
G:\Meu Drive\TRABALHOS\01 - NEGÓCIOS E PROJETOS ATIVOS\START\01 - CLIENTES E PROJETOS\01 CLIENTES\2026\FREELANCE 2026\09 ECCLESIAM APP\OUT
```

**Ativos oficiais disponíveis nesta pasta:**
- `LOGO ECCLESIAM APP.png` — Logotipo principal
- `LOGO ECCLESIAM APP COLLOR.png` — Logotipo colorido
- `ÍCONE ECCLESIAM APP.png` — Ícone / símbolo principal
- `ÍCONE ECCLESIAM APP 2.png` — Ícone / símbolo alternativo
- `LOGO EA FUNDO AZUL.png` — Versão aplicada em fundo azul institucional
- `LOGO EA NEGATIVO.png` — Versão negativa (fundos escuros)

> **Nota White-Label:** Esses ativos pertencem exclusivamente à marca **Ecclesiam App** (camada SaaS / administrativa / homologação). No portal público final da paróquia, utilize sempre o brasão/logo da paróquia cliente.

---

## 🧩 Regra de Composição e Hierarquia de Modais (Anti-Densidade)

Modais de criação e edição **NUNCA** devem empilhar mais de 6–7 campos distintos ou múltiplos blocos temáticos em uma única rolagem vertical longa. Sempre que um modal possuir campos obrigatórios, conteúdos opcionais e configurações visuais/avançadas, aplique obrigatoriamente a **Arquitetura em 3 Camadas (Abas Hierárquicas)**:

1. **Aba `1. Essencial` (Foco Primário):** apenas campos obrigatórios e decisões principais (ex: Título, Tipo, Local/Vínculo, Datas, Status/Visibilidade). Deve caber com folga na tela sem rolagem pesada.
2. **Aba `2. Pastoral` / Conteúdo (Opcional):** textos complementares, tema, lema, observações e descrições longas.
3. **Aba `3. Visual & URL` / Avançado:** paleta/tema cromático, upload de imagem/mídia, slug de URL e configurações técnicas.
4. **Rodapé Fixo:** os botões de ação (`Cancelar` e `Salvar/Atualizar`) devem permanecer fixos fora da área de rolagem (`max-h-[60vh] overflow-y-auto` apenas no corpo da aba ativa), sempre acessíveis com `min-h-[44px]`.

*Referência implementada:* [`EventFormFields.tsx`](file:///c:/Users/Start/ecclesiam-app/components/admin/programacao/EventFormFields.tsx).
