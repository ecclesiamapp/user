# 📸 Auditoria de Fotos dos Párocos Históricos da Catedral (`TASK-87`)

**Data da Auditoria:** 15/12/2026  
**Tabela Oficial:** `public.parish_pastors_succession` (`20261202_update_pastors_succession.sql`)  
**Padrão Técnico Obrigatório:** `600x750` px (proporção `4:5`), formato `.webp`, salvo em `public/images/pastores/`

---

## 1. Resumo Quantitativo
* **Total de mandatos na sucessão histórica:** **18**
* **Com foto oficial em `.webp` pronta:** **15** (10 anteriores + 4 via `/browser` + Cônego Geraldo Meyers)
* **Faltando foto (`image_url = NULL`):** **3** registros individuais sem fotografia pública online + 1 grupo histórico dos Freis Capuchinhos

---

## 2. Mapeamento dos Registros (Status Atualizado)

| # | Nome Canônico | Período | Status | Origem / Recomendação |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Pe. Marcelo Luiz Basoni** | 23/02/2001 – 04/2001 | ✅ **Baixada (`600x750` WebP)** | `/images/pastores/pe-marcelo-luiz-basoni.webp` |
| 2 | **Pe. Simone Civallero (MCCJ)** | 01/1987 – 08/1987 | ✅ **Baixada (`600x750` WebP)** | `/images/pastores/pe-simone-civallero.webp` (Acervo Combonianos) |
| 3 | **Pe. Maurício de Matos Pereira** | 29/06/1966 – 03/01/1987 | ✅ **Baixada (`600x750` WebP)** | `/images/pastores/pe-mauricio-de-matos-pereira.webp` (Prêmio Dom Luís ES) |
| 4 | **Pe. Aristides Taciano** | 03/03/1943 – 07/1946 | ✅ **Baixada (`600x750` WebP)** | `/images/pastores/pe-aristides-taciano.webp` (Paróquia São Pedro BG) |
| 5 | **Pe. Sinval Ribeiro de Souza** | 07/03/1999 – 2001 | ⏳ **Acervo Físico** | Sem retrato público online; solicitar ao arquivo da Secretaria/Cúria. |
| 6 | **Cônego Geraldo Meyers** | 15/02/1950 – 06/1966 | ✅ **Convertida (`600x750` WebP)** | `/images/pastores/conego-geraldo-meyers.webp` (Acervo Local) |
| 7 | **Pe. Acácio Valentin de Moraes** | 20/07/1946 – 1950 | ⏳ **Acervo Físico** | Sem retrato público online; acervo físico da Cúria/Catedral. |
| 8 | **Monsenhor Luís Cláudio** | 05/02/1942 – 03/03/1943 | ⏳ **Acervo Físico** | Sem retrato público online; consultar Arquivo Público do ES / Cúria. |
| 9 | **Freis Capuchinhos & Missionários** | 1927 – 02/1942 | ⏳ **Acervo Físico** | Usar foto histórica da antiga Igreja/Capela de 1928 do arquivo da Catedral. |

---

## 3. Próximo Passo Operacional (`TASK-88`)
Com a entrega da **`TASK-88` (Sistema de Adição, Edição e Remoção de Padres no Admin)**, a própria Secretaria/PASCOM poderá fazer o upload dessas fotos diretamente pelo painel `/admin/historia` assim que receber os arquivos do acervo diocesano, sem depender de novas migrations manuais.
