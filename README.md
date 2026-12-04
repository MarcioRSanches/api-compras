# API de Compras

API REST em JavaScript (Node.js + Express) para controle de compras. Uma **compra** é uma lista de produtos e quantidades que o usuário quer pagar para levar para casa. A API oferece cadastro e login de usuários (autenticação com **JWT**), consulta de produtos e realização/consulta de compras, tudo sobre um **banco de dados em memória** — não há nada para instalar além do Node.js.

## Sumário

- [Como instalar e executar](#como-instalar-e-executar)
- [Arquitetura](#arquitetura)
- [Endpoints](#endpoints)
- [Dados de teste](#dados-de-teste)
- [URLs importantes](#urls-importantes)
- [Logs](#logs)
- [Configuração](#configuração)
- [Notas finais](#notas-finais)

## Como instalar e executar

**Requisito:** Node.js 18 ou superior.

```bash
npm install
npm start        # inicia em http://localhost:3000
# ou, recarregando ao salvar arquivos:
npm run dev
```

Ao iniciar, a API popula o banco em memória com usuários, produtos e compras de teste (veja [Dados de teste](#dados-de-teste)).

### Teste rápido

```bash
# 1) login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@teste.com","password":"Senha@123"}'

# 2) use o token recebido
curl http://localhost:3000/products -H "Authorization: Bearer <TOKEN>"

# 3) faça uma compra
curl -X POST http://localhost:3000/purchases \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2},{"productId":4,"quantity":6}]}'
```

Ou use o Swagger UI em <http://localhost:3000/api-docs> (botão **Authorize** para informar o token).

## Arquitetura

A API é organizada em camadas; cada uma só conversa com a camada logo abaixo:

```
src/
├── server.js              # SERVER: inicialização, seed, listen, encerramento, erros globais
├── app.js                 # Montagem do Express (middlewares, rotas, Swagger)
├── middlewares/           # MIDDLEWARES: requestContext, requestLogger, authenticate, notFound, errorHandler
├── controllers/           # CONTROLLERS: declaram rotas + verbos e tratam entrada/saída HTTP (health, auth, produtos, compras)
├── services/              # SERVICES: regras de negócio (JWT, bcrypt, estoque, total da compra)
├── models/                # MODELS: User, Product, Purchase (+ validação de dados)
├── repositories/          # REPOSITORIES: único acesso ao banco
├── database/              # Banco em memória (memory.js) e dados de teste (seed.js)
├── docs/swagger.json      # Especificação OpenAPI 3
├── config/                # Configuração via variáveis de ambiente
└── utils/                 # logger, AppError, parseId
```

As rotas e os verbos HTTP são registrados diretamente nos controllers (cada controller exporta um `Router` do Express), e o `app.js` apenas os monta.

Fluxo de uma requisição: `Server → Middlewares → Controllers → Services → Repositories → Models/Banco`.

## Endpoints

Rotas públicas não exigem token. Rotas protegidas exigem o header `Authorization: Bearer <token>`.

| Método | Rota               | Auth | Descrição                                              |
| ------ | ------------------ | ---- | ------------------------------------------------------ |
| GET    | `/health`          | Não  | Verifica se a API está de pé e saudável (200 ou 503)   |
| POST   | `/auth/register`   | Não  | Cadastro de usuário (`name`, `email`, `password`)      |
| POST   | `/auth/login`      | Não  | Login; devolve o token JWT                             |
| GET    | `/products`        | Sim  | Lista produtos (filtro opcional `?search=`)            |
| GET    | `/products/:id`    | Sim  | Detalha um produto                                     |
| POST   | `/purchases`       | Sim  | Realiza uma compra (`items: [{productId, quantity}]`)  |
| GET    | `/purchases`       | Sim  | Lista as compras do usuário autenticado                |
| GET    | `/purchases/:id`   | Sim  | Detalha uma compra do usuário autenticado              |

### Health check

`GET /health` é público e confere as dependências da API (banco de dados). Devolve `200` quando tudo está saudável e `503` quando alguma verificação falha:

```json
{
  "status": "ok",
  "timestamp": "2026-12-02T01:56:57.463Z",
  "uptimeSeconds": 3,
  "memory": { "rssMb": 58, "heapUsedMb": 11 },
  "checks": { "database": { "status": "ok" } }
}
```

### Regras da compra

- Produtos repetidos na lista são agrupados (quantidades somadas).
- É "tudo ou nada": se algum produto não existir (`404 PRODUCT_NOT_FOUND`) ou não tiver estoque (`409 INSUFFICIENT_STOCK`), nada é comprado e o estoque não muda. O erro lista todos os itens problemáticos em `details`.
- O preço de cada item é registrado no momento da compra; o total é calculado em centavos para evitar erros de ponto flutuante.
- Cada usuário só enxerga as próprias compras (compra de outro usuário responde `404`).

### Formato de erro

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [{ "field": "email", "message": "E-mail inválido" }],
    "requestId": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
  }
}
```

O `requestId` também vem no header `X-Request-Id` e serve para localizar a requisição nos logs.

Códigos HTTP usados: `200`, `201`, `400` (validação), `401` (token/credenciais), `404`, `409` (e-mail duplicado / estoque), `500`.

## Dados de teste

Carregados a cada inicialização (o banco é recriado do zero).

**Usuários** (senha de todos: `Senha@123`)

| id | Nome       | E-mail           |
| -- | ---------- | ---------------- |
| 1  | Ana Souza  | ana@teste.com    |
| 2  | Bruno Lima | bruno@teste.com  |

**Produtos**

| id | Produto                  | Preço (R$) | Estoque inicial        |
| -- | ------------------------ | ---------- | ---------------------- |
| 1  | Arroz Branco 5kg         | 27,90      | 50                     |
| 2  | Feijão Carioca 1kg       | 8,49       | 80                     |
| 3  | Macarrão Espaguete 500g  | 4,99       | 120                    |
| 4  | Leite Integral 1L        | 5,79       | 100                    |
| 5  | Café Torrado 500g        | 18,90      | 5 (pouco, p/ testar)   |
| 6  | Açúcar Refinado 1kg      | 4,69       | 70                     |
| 7  | Óleo de Soja 900ml       | 7,59       | 60                     |
| 8  | Sabão em Pó 1kg          | 14,90      | 40                     |
| 9  | Papel Higiênico 12 rolos | 21,50      | 30                     |
| 10 | Detergente Líquido 500ml | 2,49       | 0 (esgotado, p/ testar)|

**Compras de exemplo** (já descontadas do estoque)

| id | Usuário | Itens                                          | Total (R$) |
| -- | ------- | ---------------------------------------------- | ---------- |
| 1  | Ana     | 2× Arroz, 3× Feijão, 6× Leite                  | 116,01     |
| 2  | Ana     | 1× Café, 2× Açúcar                             | 28,28      |
| 3  | Bruno   | 1× Sabão em Pó, 2× Papel Higiênico             | 57,90      |

## URLs importantes

| URL                                   | Descrição                          |
| ------------------------------------- | ---------------------------------- |
| <http://localhost:3000/api-docs>      | Swagger UI (documentação interativa) |
| <http://localhost:3000/api-docs.json> | Especificação OpenAPI em JSON      |
| <http://localhost:3000/health>        | Health check                       |

O arquivo da especificação está em [`src/docs/swagger.json`](src/docs/swagger.json). Os dados de teste ficam apenas neste README — o Swagger usa somente exemplos genéricos.

## Logs

Cada camada registra seus eventos internos em um arquivo próprio na pasta `logs/` (uma linha JSON por evento), além do console:

| Arquivo                | O que registra                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `logs/server.log`      | Inicialização, seed, encerramento, `uncaughtException`/`unhandledRejection`        |
| `logs/middlewares.log` | Log de acesso (método, URL, status, duração), falhas de autenticação, erros tratados |
| `logs/controllers.log` | Recebimento das requisições e resultado (status) das ações                         |
| `logs/services.log`    | Regras de negócio: logins, cadastros, compras iniciadas/concluídas/rejeitadas e o motivo |
| `logs/models.log`      | Falhas de validação de dados                                                       |
| `logs/repositories.log`| Operações no banco (criações, baixas de estoque com antes/depois, buscas)          |
| `logs/errors.log`      | Cópia de todos os eventos de nível `error` de qualquer camada (criado no primeiro erro) |

Exemplo de linha:

```json
{"timestamp":"2026-12-02T01:26:08.900Z","level":"warn","layer":"services","requestId":"44a5cabc-...","message":"purchases.create rejeitado: estoque insuficiente","meta":{"userId":1,"insufficient":[{"productId":5,"requested":10,"available":4}]}}
```

**Como investigar um erro:** pegue o `requestId` (vem no corpo do erro e no header `X-Request-Id`) e busque nos arquivos para ver o caminho completo da requisição pelas camadas:

```bash
grep -h "44a5cabc-e7e7-47d7-96a0-7fd2f107c944" logs/*.log
```

Níveis: `error`, `warn`, `info`, `debug`. Erros 4xx são `warn` (sem stack trace); erros inesperados (5xx) são `error` com stack trace completa. Senhas, hashes e tokens nunca são gravados (aparecem como `[REDACTED]`).

## Configuração

Variáveis de ambiente opcionais (todas têm valor padrão):

| Variável            | Padrão                            | Descrição                                           |
| ------------------- | --------------------------------- | --------------------------------------------------- |
| `PORT`              | `3000`                            | Porta HTTP                                          |
| `JWT_SECRET`        | segredo de desenvolvimento        | Segredo de assinatura do JWT (**obrigatório** com `NODE_ENV=production`) |
| `JWT_EXPIRES_IN`    | `1h`                              | Validade do token (ex.: `15m`, `1h`, `7d`)          |
| `BCRYPT_ROUNDS`     | `10`                              | Custo do hash de senha                              |
| `SEED`              | `true`                            | `false` inicia o banco vazio                        |
| `LOG_LEVEL`         | `debug`                           | Nível gravado nos arquivos de log                   |
| `LOG_CONSOLE_LEVEL` | `info`                            | Nível exibido no console                            |
| `LOG_DIR`           | `./logs`                          | Pasta dos arquivos de log                           |

Exemplo (PowerShell): `$env:PORT=4000; $env:JWT_SECRET="meu-segredo"; npm start`

## Notas finais

- **Banco em memória:** todos os dados (inclusive usuários cadastrados e compras feitas) são perdidos ao reiniciar a API. Para trocar por um banco real, basta reimplementar a camada `repositories/` — as demais não acessam o banco.
- **Testes automatizados:** não foram criados, conforme combinado; a estrutura em camadas (services e repositories sem dependência do Express) facilita escrevê-los depois.
- **Segurança:** o segredo JWT padrão é só para desenvolvimento. A API não possui limite de requisições (rate limit), CORS nem HTTPS — adicione-os antes de expor publicamente.
- **Logs:** os arquivos crescem indefinidamente (sem rotação) e a pasta `logs/` está no `.gitignore`.
- **Pagamento:** a compra é registrada como `COMPLETED` imediatamente; não há integração com meio de pagamento.
#   a p i - c o m p r a s  
 