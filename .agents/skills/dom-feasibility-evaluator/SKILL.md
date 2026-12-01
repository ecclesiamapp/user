---
name: dom-feasibility-evaluator
description: Avaliador proativo de viabilidade e automação via DOM (/browser) para tarefas em sites e painéis externos. Sempre que surgir uma tarefa em serviço externo sem cobertura total de MCP/CLI (ex. obtenção de chaves secretas, painéis web, configuração de DNS, provedores de e-mail, dashboards), avalia a viabilidade via DOM, apresenta o veredito com checkpoints de segurança e sugere ou executa a automação pelo subagente browser.
---

# 🌐 Avaliador de Viabilidade & Automação via DOM (`dom-feasibility-evaluator`)

Esta skill garante que **nenhuma tarefa em site ou painel externo seja deixada 100% na mão do usuário** antes de verificar se o agente consegue executá-la ou acelerá-la via **DOM** usando o subagente `browser` (Chrome DevTools).

---

## 🎯 1. Gatilhos de Ativação Obrigatórios

Acione esta skill automaticamente sempre que a tarefa envolver qualquer site, plataforma ou painel web externo, incluindo:
* Coleta ou geração de chaves de API secretas (ex.: `service_role` do Supabase, Resend, Google AI Studio, OpenAI, Stripe).
* Configuração de painéis sem MCP conectado no ambiente (ex.: Cloudflare, Registro.br, Zoho, Locaweb, UptimeRobot, Meta/WhatsApp).
* Inspeção técnica ou coleta de dados de sites externos (ex.: detectar CMS, inspecionar formulários, verificar status de domínio).
* Quando o usuário mencionar **"navegador"**, **"DOM"**, **"painel"**, **"abrir site"** ou **`/browser`**.

---

## 🧭 2. Hierarquia de Decisão (Híbrida Inteligente)

Antes de instruir o usuário a clicar manualmente em um site externo, avalie obrigatoriamente nesta ordem:

1. **Nível 1 — MCP / CLI Oficial:**
   * Já existe servidor MCP ou CLI autenticado que resolve **100%** da tarefa (ex.: gravar variáveis na Vercel via `create_project_env`, rodar SQL no Supabase via `execute_sql`)?
   * **Se sim:** Execute diretamente via MCP/CLI (mais rápido, seguro e determinístico).
2. **Nível 2 — Automação via DOM (`/browser`):**
   * Não existe MCP para aquele serviço, **ou** o MCP não expõe o recurso necessário (ex.: chave secreta `service_role`, painel visual de domínios, telas administrativas sem API)?
   * **Se sim:** Avalie a viabilidade via DOM e **sugira proativamente** executar pelo subagente `browser`.
   * *(Exceção: se o usuário já pediu `/browser` ou informou que o navegador está aberto, acione o subagente `browser` imediatamente sem perguntar de novo).*
3. **Nível 3 — Execução Manual pelo Usuário:**
   * Somente quando houver impedimento técnico/ético rígido (login privado sem sessão, CAPTCHA, 2FA, pagamento/cartão de crédito).

---

## 📋 3. Protocolo de Resposta (Card de Viabilidade)

Ao identificar uma tarefa em site externo passível de DOM, apresente um **Veredito Rápido de Viabilidade** antes de encerrar com instruções manuais:

```markdown
### 🌐 Avaliação de Viabilidade via DOM
* **Alvo:** [Nome do serviço / URL]
* **Veredito:** 🟢 Viável via DOM | 🟡 Viável após Login Manual | 🔴 Bloqueado (CAPTCHA / Pagamento)
* **Por que DOM:** [Ex.: Não há MCP para o Resend / MCP do Supabase não expõe chave secreta]
* **O que o agente faz:** [Ex.: Navega até API Keys, gera a chave, coleta o valor e já grava na Vercel via MCP]
* **O que precisa de você:** [Ex.: Apenas fazer o login manual na aba se ainda não estiver logado]
* **⏱️ Tempo Estimado:** ~[X] minutos

Deseja que eu execute essa etapa via DOM (`/browser`) agora?
```

---

## 🛡️ 4. Checkpoints Obrigatórios de Segurança

Durante qualquer automação via DOM com o subagente `browser`, siga estas travas sem exceção:

1. **Zero Burla de Segurança / CAPTCHA:**
   * **NUNCA** tente resolver, clicar ou burlar CAPTCHAs, Turnstile, reCAPTCHA ou desafios anti-bot. Se aparecer um, pare imediatamente e peça ao usuário para completar na janela visível.
2. **Login & Credenciais Pessoais:**
   * **NUNCA** peça nem digite senhas pessoais ou códigos 2FA do usuário.
   * Se o painel pedir login, pause e informe exatamente a URL da aba que aguarda login manual; após o usuário confirmar (`"pronto"` / `"logado"`), **reutilize o mesmo subagente via `send_message`** para continuar na mesma aba autenticada.
3. **Confirmação Antes de Ações Irreversíveis:**
   * Exija confirmação explícita do usuário antes de executar via DOM ações destrutivas ou de alto impacto:
     * Excluir projetos, bancos, domínios ou chaves em uso.
     * Alterar **billing**, planos pagos ou dados de pagamento.
     * Alterar registros **DNS raiz** (`A`, `MX`, `NS`) em produção.
4. **Inspeção Inicial de Abas:**
   * Sempre comece chamando `list_pages` no subagente `browser` para aproveitar abas que o usuário já tenha deixado abertas e logadas.
