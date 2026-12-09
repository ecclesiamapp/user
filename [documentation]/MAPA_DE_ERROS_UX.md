# Mapa de Erros de UX ("Caminho Infeliz") — Ecclesiam App

> **Princípio:** Mais de 85% dos acessos públicos vêm de smartphones (muitos em 3G/4G ou aparelhos antigos, usados por fiéis de todas as idades). Nenhuma falha de rede, API ou mídia pode deixar o usuário diante de tela branca, erro técnico em inglês ou travamento silencioso.

---

## 1. Matriz de Cenários de Falha & Comportamento Esperado

| Cenário | Onde Ocorre | Causa Típica | O que o Usuário Deve Ver | Ação / Recuperação |
| :--- | :--- | :--- | :--- | :--- |
| **Queda de internet / timeout** | Portal público, Secretaria, Admin | 3G/4G instável ou servidor offline | Mensagem clara em português (*"Não foi possível conectar. Verifique sua internet e tente novamente."*) | Botão **"Tentar novamente"** (`min-h-[44px]`), preservando dados já digitados no formulário |
| **Formulário com dado inválido (`400`)** | Secretaria (`/api/secretaria/*`), Dízimo, Login | E-mail mal formatado, campo obrigatório vazio | Destaque visual no campo + mensagem objetiva explicando o que corrigir | Foco no campo inválido; não limpar o restante do formulário |
| **Limite de requisições (`429`)** | Secretaria, Login, Magic Link, IA | Múltiplos cliques seguidos ou abuso de taxa | Aviso amigável (*"Muitas tentativas em sequência. Aguarde alguns instantes e tente de novo."*) | Desabilitar botão durante o envio (`Loader2`) para evitar duplo clique acidental |
| **Sessão expirada / Sem permissão (`401` / `403`)** | `/admin/*` | Token expirado ou acesso a rota fora do papel (`role`) | Aviso claro + redirecionamento seguro para login admin | Preservar contexto quando possível ou oferecer botão direto para login |
| **Conflito / Duplicidade (`409`)** | Solicitação de acesso, E-mails Admin | Registro já existente | Mensagem explicando que o cadastro/e-mail já existe | Orientar login ou edição do item existente |
| **Arquivo grande ou formato inválido (`413` / `400`)** | Upload de imagens (`/api/upload`, Marca) | Foto pesada de celular sem compressão | Aviso de tamanho/formato aceito (com compressão no cliente via `browser-image-compression`) | Permitir escolher outro arquivo sem perder o formulário |
| **Imagem ausente ou URL quebrada** | Cards de CEBs, Padres, Notícias, Eventos | Registro sem foto oficial ou erro de CDN | Exibição automática via `ParishImage` com fallback oficial (`opacity-45 brightness-115`) | Nunca exibir ícone de imagem quebrada do navegador |
| **Serviço externo fora do ar (YouTube / Liturgia)** | `/api/youtube/latest-live`, `/api/liturgia` | Cota ou indisponibilidade externa | Payload de fallback seguro (`status: 200`) mantendo a página funcional | Exibir conteúdo institucional/link direto do canal sem quebrar a Home |
| **Busca ou lista vazia** | Comunidades, Avisos, Secretaria Admin | Filtro sem resultados ou nenhum aviso vigente | Estado vazio acolhedor explicando o motivo | Botão para limpar filtros ou criar o primeiro item (no Admin) |

---

## 2. Regras de Implementação na UI

1. **Prevenção de Duplo Envio:** Todo botão de submissão deve entrar em estado de carregamento (`Loader2` + `disabled`) até a resposta da API.
2. **Alvos de Toque:** Botões de recuperação ("Tentar novamente", "Limpar filtro", "Voltar") devem respeitar `min-h-[44px]`.
3. **Sem Stack Trace:** Mensagens `500` nunca exibem detalhes internos do Supabase/Next.js ao usuário final.
