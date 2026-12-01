# 🔍 Diagnóstico Técnico do Site Antigo & Plano de Transição Operacional
## Paróquia Sagrado Coração de Jesus — Catedral de Colatina

> **Data da Investigação:** 30 de Novembro de 2026  
> **Método:** Auditoria remota automatizada via subagente navegador (Browser DevTools) & Entrevista de Alinhamento Estratégico (`/grill-me`)  
> **Alvo:** `https://catedraldecolatina.org.br` (redireciona para `/v1/`)  
> **Status:** Concluído e Aprovado

---

## 🏛️ 1. Arquitetura e Tecnologia do Site Antigo

A investigação técnica detalhada descartou o uso de WordPress ou qualquer CMS de mercado:

* **CMS:** **NÃO é WordPress.** Não utiliza WordPress, Joomla, Drupal, Wix ou similar.
  * Todas as rotas administrativas (`/wp-login.php`, `/wp-admin/`, `/admin/`, `/painel/`) retornaram **HTTP 404**.
* **Desenvolvimento e Autoria:** Sistema PHP procedural customizado, desenvolvido sob encomenda pela agência **Comunicação Nova Publicidade e Propaganda** (`http://cn.ppg.br/`, de Colatina/ES).
* **Ambiente de Hospedagem:** Servidores compartilhados da **Locaweb** (`191.252.51.206`), rodando **PHP 7.0.33** (versão descontinuada em 2019) sob proxy reverso Cloudflare.
* **Codificação:** Configurado em **ISO-8859-1 (Latin1)**, resultando em falhas visuais graves de codificação de caracteres acentuados e emojis na interface pública (`PROGRAMACÃƒO`, `AÃ§Ã£o de graÃ§as`, `ðŸ¥‡`).
* **Frontend:** Construído com **Materialize CSS v0.97** (`ghpages-materialize.css`), **jQuery 2.1.1**, reCAPTCHA v2 e Google Analytics legado.
* **Roteamento:** Parâmetros GET procedimentais clássicos: `/v1/?p={modulo}&r={acao}&id={id}`.

---

## 📋 2. Nível de Gestão e Operação da Secretaria Paroquial

* **Nível de Digitalização:** **Zero.** A secretaria paroquial física não possui nenhuma ferramenta de autoatendimento, gestão de balcão ou interação web no site atual.
* **Funcionalidades Inexistentes no Site Antigo:**
  * Não há solicitação ou protocolo de batismo.
  * Não há envio de intenções da Santa Missa.
  * Não há agendamento de atendimentos ou confissões com os padres.
  * Não há gestão de dízimo, QR Code PIX ou doações online.
* **Página da Secretaria (`?p=secretaria`):** Totalmente estática. Apresenta apenas o endereço físico, horário de funcionamento comercial e números de telefone/e-mails institucionais (`secretaria@catedraldecolatina.org.br`, `pscj-secretaria@...`, `catedraldecolatina.sec@gmail.com`).
* **Únicos Formulários:** Modais simples de envio de mensagem por e-mail ("Fale com o Pároco" e "Contato Geral").
* **Quem Publica Conteúdos:**
  * Usuário `liturgia`: Atualizações litúrgicas na seção "Sou do Sagrado Missa" (última postagem: 25/11/2026 para Advento e Natal).
  * Usuário `Assessoria de Comunicação` / `Pedro Guilherme Nascimento dos Santos`: Notícias esparsas da PASCOM (restritas à Festa do Padroeiro e Semana Santa).
  * Galerias de fotos e cronogramas: Desatualizados desde 2022/2024.

---

## 🎯 3. Diretrizes de Transição Aprovadas no `/grill-me`

1. **Transição Assistida e Gradual da Secretaria:**
   * A secretaria continuará sendo treinada conforme o [`ROTEIRO_TREINAMENTO_SECRETARIA.md`](file:///c:/Users/Start/ecclesiam-app/[documentation]/planejamento/ROTEIRO_TREINAMENTO_SECRETARIA.md).
   * O foco central da secretaria no Ecclesiam App será o uso do painel `/admin` para gestão de intenções e a impressão em 1 clique da **Folha Litúrgica para o Púlpito (A4)**, mantendo a rotina física de balcão sem sobressaltos.
2. **Povoação Seletiva & Site Novo Limpo:**
   * O Ecclesiam App **não importará** as notícias antigas em PHP (que possuem dados defasados e caracteres corrompidos em Latin1).
   * O novo portal entra em produção limpo, focado na identidade canônica, nas fotografias oficiais de alta resolução de Cláudio Costa e na programação viva rumo à Solenidade do Natal 2026.
3. **Inclusão da PASCOM e Equipe Litúrgica no `/admin`:**
   * Criar credenciais de operador de conteúdo no Ecclesiam App para a equipe da PASCOM (Pedro Guilherme) e equipe litúrgica durante a rodada de coleta paroquial (TASK-61), permitindo que continuem publicando avisos, reflexões e transmissões ao vivo com autonomia.
4. **Preservação de Infraestrutura de E-mails:**
   * As caixas corporativas legadas da Locaweb permanecem intactas (registros MX protegidos em DNS Only na Cloudflare), enquanto os e-mails transacionais do Ecclesiam App operam pelo subdomínio dedicado autenticado no Resend (**TASK-63**).
