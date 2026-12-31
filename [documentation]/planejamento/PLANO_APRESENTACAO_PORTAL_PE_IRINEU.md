# 📋 Plano de Apresentação & Homologação do Portal Piloto — Pe. Irineu

> **Projeto:** Portal Oficial da Catedral de Colatina (Piloto)  
> **Interlocutor:** Revmo. Pe. Irineu Claudino Sales (Pároco)  
> **Marco Atual:** 🟢 **Avaliação & Homologação do Site Piloto (desde 30/12/2026)**  
> **Referência:** `TASK-103` (`PLANO_DE_ACAO_DETALHADO.md` — Fase 23)  
> **Objetivo:** Conduzir uma demonstração executiva, pastoral e prática do portal em funcionamento, validar a aderência canônica/litúrgica e registrar os feedbacks do Pároco para aprovação final do Go-Live.

---

## 1. 🎯 Objetivos da Sessão com o Pároco

1. **Demonstrar o portal real no celular e no computador** (experiência *mobile-first* pensada para fiéis de todas as idades, incluindo idosos).
2. **Confirmar a fidelidade pastoral e litúrgica** (nomenclatura católica correta: *Santa Missa*, *Celebração da Palavra*, *Catedral*, *Comunidades/CEBs*, *Intenções de Missa — Púlpito A4*).
3. **Alinhar o fluxo operacional da Secretaria e dos Padres** (intenções, agendamentos de confissão/direção espiritual, folha do púlpito e isolamento entre Catedral e CEBs).
4. **Reforçar a delimitação com o THEOS** (zero captação ou controle contábil de dízimo no portal; atuação estritamente pastoral, catequética e informativa).
5. **Coletar os ajustes finais de homologação** para liberar o portal ao público com segurança.

---

## 2. ⏱️ Roteiro Executivo da Apresentação (~30 a 40 minutos)

### Bloco 1 — Abertura Pastoral e Visão Geral (5 min)
* **Mensagem central:** O portal nasce como uma extensão digital da pastoral da Catedral — sem poluição visual, sem anúncios e 100% com a identidade da Paróquia (brasão, cores litúrgicas sutis e nome da Catedral).
* **Ponto de destaque:** Mostrar primeiro **no celular** (375px), explicando que mais de 85% dos paroquianos acessam pelo smartphone, por isso os botões são amplos e os textos têm leitura confortável.

### Bloco 2 — Tour pelo Portal do Fiel (12 min)
Percorrer as rotas públicas na ordem natural de uso do paroquiano:

1. **Página Inicial (`/`)**
   * Hero institucional, próximos horários da Catedral, avisos em destaque, banner do Centenário / Ano Jubilar e acesso rápido aos serviços.
2. **Horários de Santa Missa & Confissões (`/horarios` e `/agenda-liturgica`)**
   * Horários claros da Catedral, escala de atendimento dos sacerdotes e celebrações da semana.
3. **Rede de Comunidades / CEBs (`/comunidades`)**
   * Galeria com mapa interativo e cards das Comunidades Eclesiais de Base (CEBs).
   * **Regra da Sede:** Explicar que o card da Catedral aponta diretamente para o portal principal (`/`), evitando duplicidade de mini-site, enquanto cada CEB possui seu espaço próprio (`/comunidades/[slug]`).
4. **Centenário & Ano Jubilar (`/ano-jubilar` e `/programacao`)**
   * Linha do tempo do Ano Jubilar Paroquial (2026–2027) e programação das solenidades e festas paroquiais.
5. **Folhetos Litúrgicos & Avisos (`/folhetos` e `/avisos`)**
   * Acesso digital ao folheto da Santa Missa e aos avisos paroquiais com validade controlada.
6. **História & Dízimo Pastoral (`/historia` e `/dizimo`)**
   * Memória da Catedral e dimensão bíblica/catequética do dízimo com exibição da chave PIX oficial — deixando claro que **toda a parte contábil e de carnês continua exclusivamente no THEOS**.

### Bloco 3 — Secretaria On-line & Púlpito (8 min)
1. **Intenções de Santa Missa (`/secretaria/intencoes`)**
   * Envio prático pelo fiel com opção de **Sigilo no Púlpito** (quando a identificação pessoal não deve ser proclamada).
   * No painel administrativo (`/admin/secretaria`), demonstrar a geração da **Folha Litúrgica para o Púlpito (A4)** pronta para impressão e leitura antes da Santa Missa.
2. **Agendamentos Sacerdotais (`/secretaria/agendamentos`)**
   * Solicitação organizada de confissões e atendimentos com os padres, evitando desencontros na secretaria.

### Bloco 4 — Bastidores Administrativos & Segurança (5 min)
1. **Painel da Catedral (`/admin` e `/admin/horarios`)**
   * Mostrar que os horários da Catedral ficam isolados em `/admin/horarios`, sem misturar com os horários das CEBs.
   * Visão rápida de `/admin/programacao`, `/admin/comunidades` e `/admin/users` (`/admin/usuarios`).
2. **Instalação como App no Celular (`/instalar` e `/instalar/imprimir`)**
   * Demonstrar o PWA instalável sem precisar de loja de aplicativos e os materiais com QR Code prontos para impressão nos bancos.
3. **Conformidade LGPD (`/privacidade`)**
   * Política de privacidade própria, dados mínimos necessários e proteção de acesso por perfil.

### Bloco 5 — Validação & Coleta de Feedbacks do Pároco (5–10 min)
* Abrir o checklist abaixo junto ao Pe. Irineu e registrar **aprovado** ou **ajuste solicitado** por bloco.

---

## 3. ✅ Checklist de Homologação com o Pe. Irineu

| # | Ponto de Validação | Rota de Referência | Status (`[ ]` Aprovado / `[ ]` Ajustar) | Observações do Pároco |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Identidade visual, brasão e textos da Home | `/` | [ ] | |
| 2 | Horários de Santa Missa, Confissões e Padres | `/horarios` | [ ] | |
| 3 | Lista e organização das Comunidades (CEBs) + Regra da Sede | `/comunidades` | [ ] | |
| 4 | Programação do Ano Jubilar e Festas | `/ano-jubilar`, `/programacao` | [ ] | |
| 5 | Envio de Intenções e Folha do Púlpito (A4) | `/secretaria/intencoes`, `/admin/secretaria` | [ ] | |
| 6 | Agendamentos com os Sacerdotes | `/secretaria/agendamentos` | [ ] | |
| 7 | Página Pastoral do Dízimo (sem controle contábil / foco THEOS) | `/dizimo` | [ ] | |
| 8 | Linguagem litúrgica e canônica em todas as telas | Geral | [ ] | |
| 9 | Facilidade de uso no celular (leitura e botões) | Mobile (`375px`) | [ ] | |

---

## 4. 🔁 Protocolo Pós-Reunião (Critério de Aprovação)

* **Se houver ajustes pontuais:** Registrar na Fase 23, aplicar preservando a estabilidade do piloto e revalidar com o Pároco.
* **Com a aprovação final do Pe. Irineu:**
  1. Executar o Protocolo de Lançamento em Produção (auditoria RLS, `npm audit`, variáveis de produção, Cloudflare SSL Full Strict e `npm run build`).
  2. Liberar o acesso público definitivo removendo a trava de homologação (`/acesso-piloto`).
  3. Iniciar a **Fase 24** (página administrativa dedicada por Comunidade/CEB e matriz de permissões RBAC).
