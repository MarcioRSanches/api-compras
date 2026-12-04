# Plano de testes — Conformidade de JSON Schema (API de Compras)

- **Objetivo:** verificar se o corpo de cada resposta está em conformidade com o JSON Schema declarado no Swagger (`src/docs/swagger.json`) para cada status code.
- **Técnica:** exclusivamente validação do corpo da resposta contra o schema (Ajv 8, draft-07 + ajv-formats). Nenhuma outra técnica de teste é aplicada.
- **Alvo:** http://localhost:3000
- **Pré-condição:** login prévio de ana@teste.com (dados do README) para obter o token usado nas rotas protegidas. Essa chamada de preparação não conta como teste.
- **Critério de aprovação:** (a) o status code recebido é o esperado para o cenário; (b) o corpo é JSON válido; (c) o corpo valida contra o schema documentado para aquele status.

## Testes que serão executados (24)

| ID | Operação | Status esperado | Cenário | Requisição |
|---|---|---|---|---|
| T01 | GET /health | 200 | API saudável | `GET /health` |
| T02 | POST /auth/register | 201 | Cadastro com dados válidos | `POST /auth/register` body `{"name":"Carla Teste","email":"carla@teste.com","password":"Senha@123"}` |
| T03 | POST /auth/register | 400 | E-mail em formato inválido | `POST /auth/register` body `{"name":"Carla Teste","email":"email-invalido","password":"Senha@123"}` |
| T04 | POST /auth/register | 409 | E-mail já cadastrado (ana@teste.com) | `POST /auth/register` body `{"name":"Ana Souza","email":"ana@teste.com","password":"Senha@123"}` |
| T05 | POST /auth/login | 200 | Login com credenciais válidas | `POST /auth/login` body `{"email":"ana@teste.com","password":"Senha@123"}` |
| T06 | POST /auth/login | 400 | Login sem o campo password | `POST /auth/login` body `{"email":"ana@teste.com"}` |
| T07 | POST /auth/login | 401 | Login com senha incorreta | `POST /auth/login` body `{"email":"ana@teste.com","password":"SenhaErrada@1"}` |
| T08 | GET /products | 200 | Lista de produtos com token válido | `GET /products` + token |
| T09 | GET /products | 401 | Lista de produtos sem token | `GET /products` |
| T10 | GET /products/{id} | 200 | Produto existente (id 1) | `GET /products/1` + token |
| T11 | GET /products/{id} | 400 | Id inválido (abc) | `GET /products/abc` + token |
| T12 | GET /products/{id} | 401 | Sem token | `GET /products/1` |
| T13 | GET /products/{id} | 404 | Produto inexistente (id 9999) | `GET /products/9999` + token |
| T14 | POST /purchases | 201 | Compra válida (2× Arroz, 6× Leite) | `POST /purchases` + token body `{"items":[{"productId":1,"quantity":2},{"productId":4,"quantity":6}]}` |
| T15 | POST /purchases | 400 | Lista de itens vazia | `POST /purchases` + token body `{"items":[]}` |
| T16 | POST /purchases | 401 | Sem token | `POST /purchases` body `{"items":[{"productId":1,"quantity":1}]}` |
| T17 | POST /purchases | 404 | Produto inexistente (id 9999) | `POST /purchases` + token body `{"items":[{"productId":9999,"quantity":1}]}` |
| T18 | POST /purchases | 409 | Estoque insuficiente (Detergente, estoque 0) | `POST /purchases` + token body `{"items":[{"productId":10,"quantity":1}]}` |
| T19 | GET /purchases | 200 | Lista de compras da Ana | `GET /purchases` + token |
| T20 | GET /purchases | 401 | Sem token | `GET /purchases` |
| T21 | GET /purchases/{id} | 200 | Compra da Ana (id 1) | `GET /purchases/1` + token |
| T22 | GET /purchases/{id} | 400 | Id inválido (abc) | `GET /purchases/abc` + token |
| T23 | GET /purchases/{id} | 401 | Sem token | `GET /purchases/1` |
| T24 | GET /purchases/{id} | 404 | Compra de outro usuário (id 3, do Bruno) | `GET /purchases/3` + token |

## Variações documentadas e não executadas

| Operação | Status | Motivo |
|---|---|---|
| GET /health | 503 | Exige provocar falha no banco de dados da API (alterar código/estado interno), o que foge do escopo "apenas verificação de JSON Schema" e não é possível por requisição. |

## Observações

- Para status 401 foi verificada uma variação por operação (token ausente), pois o Swagger descreve um único schema (`Error`) para `TOKEN_MISSING`, `INVALID_TOKEN` e `TOKEN_EXPIRED`.
- O banco é em memória: o cadastro (T02) e a compra (T14) alteram o estado até a próxima reinicialização da API. A ordem dos testes foi definida para que isso não afete os demais.
