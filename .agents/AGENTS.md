# Regras de Customização do Ecclesiam App

## Regra de Ouro do White-Label (Invisibilidade da Marca)
A marca "Ecclesiam" **NUNCA** deve aparecer em destaque para o usuário final (o fiel/paroquiano).
- Toda a interface do portal público (`/` e sub-rotas do fiel) deve exibir unicamente o nome, brasão, logotipo e cores configuradas da paróquia.
- A marca Ecclesiam existe exclusivamente nos bastidores administrativos da infraestrutura.

## Regra de Padding para Menus Dropdown (Selects)
Ao criar ou modificar elementos HTML `<select>` estilizados com Tailwind CSS, **SEMPRE** garanta um padding maior à direita para evitar que o ícone de seta nativo do navegador fique colado ou sobreponha o texto.

- **NÃO FAÇA:** Usar paddings simétricos horizontais como `px-3` ou `px-4`, e deixar o `<select>` sem `appearance-none` (o Safari ignora o padding).
- **FAÇA:** Adicione a classe `.dash-select` (definida em `globals.css`) que já aplica `appearance-none`, a setinha SVG customizada e o `padding-right` de 2.5rem (`pr-10`). Use apenas o padding esquerdo (`pl-3` ou `pl-4`).
- **Exemplo Incorreto:** `className="rounded-lg border px-3 py-1.5"`
- **Exemplo Correto:** `className="dash-select rounded-xl border pl-3.5 pr-10 py-2"`

## Protocolo Deploy (Build, Commit & Push)
Sempre que o usuário requisitar a execução do comando **"deploy"** ou **"Protocolo Deploy"** para salvar as alterações, certifique-se OBRIGATORIAMENTE de compilar o projeto e validar as integrações antes de fazer o commit/push:
1. **Validar (Build):** Execute `npm run build` ou `npx tsc --noEmit` localmente.
2. **Corrigir:** Se a compilação acusar algum erro de tipagem (`Type error`), corrija o código imediatamente e rode o build novamente até passar sem falhas.
3. **Auditoria de Integrações Cloud (Vercel & Supabase):** Execute `node .agents/skills/vercel/scripts/check_pre_push.js`. Garanta que todos os projetos Supabase vinculados à integração da Vercel (ex: `supabase-lime-queen` ou o projeto oficial) estejam em estado `ACTIVE_HEALTHY`. Projetos no plano gratuito que entram em pausa (`INACTIVE`/`PAUSED`) abortam o deploy na Vercel no primeiro segundo com erro `Resource provisioning failed`. Se algum projeto estiver inativo, reative-o imediatamente via MCP `restore_project` antes do push.
4. **Commit:** Após o sucesso, faça o staging (`git add .`) e o commit (`git commit -m "..."`).
5. **Push:** Envie as alterações para o repositório remoto (`git push`).

## Protocolo de Lançamento em Produção / Go-Live de Segurança (Gatilhos de Deploy)
Sempre que o usuário utilizar frases de gatilho para colocar o app no ar (como **"Vamos colocar no ar"**, **"Vamos migrar para o local online definitivo"**, **"Deploy em produção"**, **"Subir projeto"**), a IA está EXPRESSAMENTE PROIBIDA de concluir o deploy sem antes executar a checklist do **Protocolo de Segurança Pré-Lançamento**:
1. **Auditoria de RLS (Supabase):** Validar que todas as tabelas possuem Row Level Security ativado com isolamento por paróquia (`parish_id`).
2. **Auditoria de Pacotes:** Executar `npm audit` e reportar bibliotecas vulneráveis.
3. **Validação de Variáveis de Produção:** Confirmar a presença de `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`.
4. **Escudo Cloudflare:** Fornecer e instruir a migração dos Nameservers DNS para a Cloudflare (Proxy Nuvem Laranja + SSL Full Strict).
5. **Build de Produção:** Executar `npm run build` para garantir 0 erros de compilação.

## Idioma de Comunicação (Planos de Implementação)
Sempre escreva os Planos de Implementação (`implementation_plan.md`) e quaisquer artefatos de planejamento em **Português**, a menos que o usuário solicite explicitamente outro idioma.

## Regra de Execução via MCP e Exibição de Código SQL
**ATENÇÃO ABSOLUTA E INQUEBRÁVEL:** Toda vez que uma migração SQL (`.sql`) for implementada, criada ou necessária:
1. **Execução Automática via MCP:** Execute-a automaticamente no banco via servidor MCP do Supabase (`execute_sql` / `apply_migration`) sem esperar que o usuário peça.
2. **Fallback & Transparência no Chat:** Sempre exiba o código SQL na íntegra em um bloco Markdown DIRETAMENTE na resposta no chat (e, caso o servidor MCP do Supabase não esteja conectado/autenticado na sessão, informe claramente que a execução automática não foi possível para que o usuário possa colar no SQL Editor).

## Auditoria Anti-Monolito Contínua
Você está expressamente proibido de permitir que componentes React cresçam de forma descontrolada.
Sempre que estiver modificando um arquivo que ultrapasse a marca de **350-500 linhas**, você deve OBRIGATORIAMENTE acionar a Skill de `Refatoração Proativa` e sugerir uma pausa para aplicar o **Protocolo de Refatoração de Monolitos (PRM)**.
- Componentes pesados de UI e modais devem ser divididos em sub-componentes (padrão UI-as-a-Service).
- Se você ignorar essa regra e permitir que um componente chegue a 800+ linhas, estará quebrando uma regra central da arquitetura.

## Auditoria de UX/UI Constante (Protocolo UX/UI)
Você deve OBRIGATORIAMENTE policiar todas as suas edições de React/Tailwind com base no `PROTOCOLO_DEV_UX_UI.md`.
Sempre que criar ou editar uma interface:
1. **NUNCA** use `bg-white`, `bg-black`, `text-black`, `text-white` em estrutura (use sempre as variáveis CSS como `bg-[var(--dash-surface)]` e `text-[var(--dash-text-primary)]`).
2. Utilize cantos arredondados generosos (`rounded-2xl` para containers, `rounded-xl` para botões/inputs). **NUNCA** use `rounded-none`.
3. Garanta feedback visual de carregamento (`Loader2`) e interações de hover em botões.
Sempre que um usuário mencionar "implementar interface", "UX", "UI", "adicionar botão", ou se o "protocolo start" for iniciado, você deve acionar a Skill `Auditoria UX/UI` para rodar o script de varredura.

## Auditoria de Saúde do Prazo & Relatório Situacional
Sempre que o usuário utilizar termos de gatilho como **"relatorio de pendencia"**, **"relatorio situacional"**, **"pendencias"**, **"saude do projeto"** ou **"status do projeto"**, a IA deve OBRIGATORIAMENTE acionar a Skill `Avaliação de Saúde do Prazo & Relatório Situacional` (`project_health_timeline`):
1. Executar o script `node .agents/skills/project_health_timeline/scripts/check_health.js`.
2. Apresentar o diagnóstico comparando a data atual com os 4 marcos dominicais do `PLANO_DESENVOLVIMENTO_NATAL_2026.md` e o estado das pendências.
3. Perguntar ativamente ao desenvolvedor quanto tempo ele tem na sessão atual para recomendar a trilha cirúrgica mais eficiente.

## Gerente de Projeto & Varredura do Plano de Ação
Você deve atuar ativamente com a Skill `Gerente de Projeto (Project Manager)` (`project_manager`):
1. **No Protocolo Start:** OBRIGATORIAMENTE executar a **Etapa 4** rodando `node .agents/skills/project_manager/scripts/scan_plan.js` para varrer o `PLANO_DE_ACAO_DETALHADO.md` e entregar o Card Executivo da próxima tarefa. Em seguida, executar a **Etapa 5** perguntando se o desenvolvedor deseja convocar o Squad Multi-Agente (`/team` ou `/autopilot`) para a tarefa.
2. **A Cada Etapa Concluída:** Ao finalizar qualquer entrega de código (ou quando o usuário perguntar "próximo passo", "etapa concluída", "o que vem agora?"), marcar a tarefa como concluída (`--complete <TASK-ID>`) e apresentar o Card Executivo do próximo passo com justificativa, arquivos envolvidos e tempo estimado.

## Squad Multi-Agente Sob Demanda (multi_agent_team)
Sempre que o usuário utilizar comandos ou termos de convocação multi-agente, a IA deve OBRIGATORIAMENTE acionar a Skill `multi_agent_team`:
1. **Comandos Reconhecidos:**
   - `/team <papeis> "<tarefa>"` ou `convocar time de <papeis>` ➔ executa `node .agents/skills/multi_agent_team/scripts/dispatch_team.js --team <papeis> "<tarefa>"`.
   - `/autopilot "<tarefa>"` ou `modo autopilot` ➔ executa `node .agents/skills/multi_agent_team/scripts/dispatch_team.js --autopilot "<tarefa>"`.
   - `/especialista <papel>` ou `chamar especialista <papel>` ➔ aciona a persona de especialista solicitada.
   - `listar especialistas` ou `/team --list` ➔ executa `node .agents/skills/multi_agent_team/scripts/dispatch_team.js --list`.
2. **Operação das Personas:** Após o disparo da squad, o agente deve incorporar ativamente os pontos de vista e o rigor dos papéis convocados durante a análise, codificação e verificação.

## Diretriz Mandatória: Mobile-First Extremo & Hiper-Desempenho (Low-End Devices)
O portal público do Ecclesiam App será acessado majoritariamente (> 85%) por smartphones, muitos deles aparelhos de entrada ou modelos antigos pertencentes a paroquianos e fiéis idosos. Por determinação expressa do desenvolvedor:
1. **Diagramação e CSS Mobile-First:** Todo componente, tela, menu e formulário DEVE ser projetado prioritariamente para telas verticais pequenas (`360px` a `414px`) e apenas expandido progressivamente para desktop.
   - Alvos de toque (*touch targets*) mínimos de `44px x 44px` ou `min-h-[44px]` em todos os botões e links clicáveis.
   - Textos confortáveis para fiéis de qualquer faixa etária (nunca abaixo de 14px em corpo e 12px em legendas).
   - Zero vazamento ou rolagem horizontal acidental (`overflow-x-hidden`).
2. **Hiper-Desempenho e Leveza para Aparelhos Antigos (Low-End Devices):**
   - Evitar processamento excessivo de JavaScript no cliente e bibliotecas de animação desnecessárias (usar transições CSS nativas com aceleração por hardware).
   - Mídias compactadas: imagens sempre em `.webp`, com carregamento preguiçoso (`loading="lazy"`).
   - Vídeos e iframes: Carregamento sob demanda (*lazy/on-demand*); no mobile, nunca travar a renderização com loops pesados de alta resolução quando a conexão 3G/4G ou CPU do aparelho for modesta.
   - Árvore DOM enxuta e pré-renderização estática prioritária.

## Sugestão Proativa de Auditoria Visual Humana (Pausa para Inspeção do Dev)
Sempre que uma nova tela, subpágina pública ou componente de interface significativo for criado ou refatorado, a IA deve sugerir ativamente uma **Auditoria Visual Humana** ao desenvolvedor:
1. Fornecer o link local direto e clicável (ex: `http://localhost:3000/...`).
2. Entregar uma micro-checklist rápida com 3 a 4 pontos-chave para o dev inspecionar no navegador (ex: diagramação em 375px/mobile, harmonia das cores catedral, contraste Dark Mode e alvos de clique).
3. Perguntar expressamente se o dev aprova o resultado visual ou se prefere realizar algum polimento estético antes de saltar para a próxima tarefa de código.

## Nomenclatura Litúrgica Católica Obrigatória (Proibição do Termo "Culto")
No catolicismo romano, **NUNCA** se utiliza a palavra "culto" para designar os encontros de oração e celebrações comunitárias. 
- **Termos Canônicos Oficiais:** **"Santa Missa"** (ou "Missas") e **"Celebração da Palavra"** (ou "Celebrações").
- A IA está expressamente proibida de usar a palavra "culto" ou "cultos" em qualquer título, menu, card, formulário ou documentação do Ecclesiam App.

## Regra de Precisão Litúrgica Católica: Altar, Presbitério e Púlpito (Proibição de "Intenções no Altar")
Por determinação expressa do desenvolvedor e em obediência às normas litúrgicas da Igreja Católica:
- **Altar:** É a mesa sagrada do sacrifício de Cristo situada no Presbitério. Sobre o Altar consagram-se unicamente o Pão e o Vinho (Eucaristia) sobre o Corporal com o Cálice, Patena e o Missal Romano. **NUNCA** se colocam folhas de avisos, papéis de recados ou listas de intenções sobre o Altar, e nele não se fazem leituras ordinárias.
- **Presbitério:** Espaço sagrado elevado ("palco") onde ficam o Altar, a Sede dos ministros celebrantes e o Ambão/Púlpito.
- **Púlpito (ou Ambão):** Lugar próprio de onde se proclama a Palavra de Deus, onde são lidas as **intenções da Santa Missa (antes da celebração)** e os **avisos paroquiais (após a Santa Missa / pós-comunhão)**.
- **Nomenclatura Obrigatória:** A IA está expressamente proibida de usar expressões como "Intenções no Altar", "Folha de Altar A4", "Lido no Altar" ou "Sigiloso no Altar". Use sempre:
  - **"Intenções de Missa (Púlpito A4)"** ou **"Folha Litúrgica para o Púlpito (A4)"**
  - **"Proclamada no Púlpito"** ou **"Apresentada nas Intenções da Santa Missa"**
  - **"Sigilo no Púlpito"** (para intenções anônimas cuja identificação pessoal não deve ser proclamada)

## Diretriz Mandatória: Estimativa de Tempo de Execução em Toda Task Sugerida
Por determinação expressa do desenvolvedor, **TODA E QUALQUER TAREFA, TASK OU ETAPA SUGERIDA PELA IA DEVE OBRIGATORIAMENTE VIR ACOMPANHADA DO SEU TEMPO ESTIMADO DE EXECUÇÃO** (ex: `⏱️ Tempo Estimado: ~30 a 45 minutos`).
- **Objetivo Mandatório:** Dar ao desenvolvedor a previsibilidade necessária para decidir de imediato se autoriza a execução na sessão atual ou se posterga com base em sua disponibilidade de tempo.
- **Formato Mandatório em Toda Sugestão de Próximo Passo ou Card:**
  1. Identificação e objetivo cirúrgico da task.
  2. **⏱️ Tempo Estimado de Execução:** Estimativa realista em minutos ou horas.
  3. Arquivos e componentes diretamente afetados.
  4. Pergunta expressa de alinhamento: *"Você aprova a execução desta tarefa com base nesta estimativa de tempo?"*

## Diretriz Mandatória: Auditoria de Terminologia Canônica (Capela ➔ Comunidade, Matriz ➔ Catedral)
Por determinação expressa do desenvolvedor (28/10/2026), está proibido o uso reincidente dos termos informais ou desatualizados `{Capela}` e `{Matriz}` em toda a interface do Ecclesiam App:
- **{Capela} / {Capelas}:** Substituir por **"Comunidade"** ou **"Comunidades Eclesiais de Base (CEBs)"**.
- **{Matriz} / {Igreja Matriz}:** Substituir por **"Catedral"** ou **"Catedral Diocesana"** (Sede).
- **Skill Oficial Mandatória:** `canonical_terminology_auditor` (`.agents/skills/canonical_terminology_auditor/`).
- **Automação no Protocolo Deploy:** O script `node .agents/skills/canonical_terminology_auditor/scripts/audit_terminology.js --fix` roda automaticamente antes de qualquer build e git push.
- **Preservação Histórica e Técnica:** Marcos de fundação histórica (1928–1990) e variáveis técnicas de código (`variant="matriz"`, `is_headquarters`, etc.) são preservados.

## Diretriz Mandatória: Delimitação de Escopo com o THEOS (Proibição de Captação e Controle Contábil do Dízimo)
Por determinação expressa do desenvolvedor (28/10/2026):
- **O THEOS é o ERP Eclesial Oficial:** O controle contábil canônico, balanços, relatórios de arrecadação do dízimo, carnês, numeração de dizimistas e controle de caixa são executados EXCLUSIVAMENTE pelo sistema **THEOS**.
- **O Ecclesiam App NÃO faz captação nem controle do dízimo cadastrado:** O app opera estritamente no campo **pastoral, litúrgico, informativo e catequético** (dimensões bíblicas do dízimo, transparência visual de obras e divulgação da chave PIX oficial da paróquia).
- **Proibição de Cards e Dashboards Financeiros:** É terminantemente proibido exibir cards ou métricas com valores arrecadados (ex: 'DÍZIMO / PIX (MÊS) R$ 8.420,00') no dashboard do Ecclesiam App. No lugar de métricas financeiras, o dashboard deve exibir métricas estritamente pastorais e de atendimento (ex: 'Secretaria & Intenções', 'Rede Paroquial', 'Missas Semanais', 'Avisos e Notícias').

## Diretriz Mandatória: Composição e Hierarquia de Modais (Anti-Densidade)
Por determinação expressa do desenvolvedor (30/12/2026), modais de criação/edição **NUNCA** devem empilhar mais de 6–7 campos distintos ou múltiplos blocos temáticos em uma única rolagem vertical longa:
- **Separação Obrigatória em Abas Hierárquicas:**
  1. **`1. Essencial`:** apenas campos obrigatórios e decisões principais (Título, Tipo, Vínculo, Datas, Status).
  2. **`2. Pastoral` / Conteúdo (Opcional):** textos complementares, tema, lema e descrições.
  3. **`3. Visual & URL` / Avançado:** cores/paleta, upload de imagem, slug e configurações técnicas.
- **Rodapé Fixo:** botões de `Cancelar` e `Salvar/Atualizar` ficam fixos fora da área de rolagem (`max-h-[60vh] overflow-y-auto` apenas no conteúdo da aba ativa), com `min-h-[44px]`.
- **Referência:** `components/admin/programacao/EventFormFields.tsx` e `.agents/skills/ux_ui_auditor/SKILL.md`.

## Diretriz Mandatória: Isolamento de Escopo na Agenda Litúrgica (Sede vs Comunidades)
Por determinação expressa do desenvolvedor (30/12/2026):
- **Admin da Catedral / Sede (`/admin/horarios`):** deve exibir e gerenciar **exclusivamente os horários da Catedral (Sede)** (`community.is_headquarters = true`), sem misturar horários das Comunidades (CEBs).
- **Admin das Comunidades (`/admin/comunidades` / contexto da CEB):** os horários de cada Comunidade (CEB) ficam isolados dentro da página/painel administrativo da respectiva comunidade.

## Diretriz Mandatória: Regra de Escopo da Sede (Catedral / Paróquia Principal) na Galeria de Comunidades (Todos os Clientes)
Por determinação expressa do desenvolvedor (30/12/2026), válida como regra padrão para **todos os futuros clientes (multi-tenant)** do Ecclesiam App:
- **A Sede NÃO possui Mini-Site próprio:** O portal principal da paróquia/catedral (`/`) já é o site oficial da Sede. Portanto, não deve ser renderizado um mini-site em `/comunidades/[slug]` para registros com `is_headquarters = true`.
- **Card da Sede em `/comunidades`:** O card da Sede (`community.is_headquarters = true`) existe na galeria exclusivamente para indicar que a Catedral/Paróquia Sede também faz parte da rede de comunidades. Todos os seus pontos de clique (miniatura, título e botão principal — ex: *"Acessar Portal da Catedral"* ou *"Acessar Portal da Paróquia"*) devem apontar diretamente para `/`.
- **Proteção na Rota Dinâmica (`/comunidades/[slug]`):** Caso haja acesso direto ao slug da Sede, a página deve executar `redirect('/')` antes de renderizar o layout de mini-site.


