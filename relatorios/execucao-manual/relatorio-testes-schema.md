# Relatório — Conformidade de JSON Schema (API de Compras)

- **Data da execução:** 2026-12-03T23:30:29.434Z
- **Alvo:** http://localhost:3000
- **Especificação:** `src/docs/swagger.json` (OpenAPI 3.0.3)
- **Validador:** Ajv 8 + ajv-formats
- **Resultado:** 24 de 24 verificações aprovadas, 0 reprovadas.

## Resumo

| ID | Operação | Status esperado | Status recebido | Resultado |
|---|---|---|---|---|
| T01 | GET /health | 200 | 200 | ✅ Aprovado |
| T02 | POST /auth/register | 201 | 201 | ✅ Aprovado |
| T03 | POST /auth/register | 400 | 400 | ✅ Aprovado |
| T04 | POST /auth/register | 409 | 409 | ✅ Aprovado |
| T05 | POST /auth/login | 200 | 200 | ✅ Aprovado |
| T06 | POST /auth/login | 400 | 400 | ✅ Aprovado |
| T07 | POST /auth/login | 401 | 401 | ✅ Aprovado |
| T08 | GET /products | 200 | 200 | ✅ Aprovado |
| T09 | GET /products | 401 | 401 | ✅ Aprovado |
| T10 | GET /products/{id} | 200 | 200 | ✅ Aprovado |
| T11 | GET /products/{id} | 400 | 400 | ✅ Aprovado |
| T12 | GET /products/{id} | 401 | 401 | ✅ Aprovado |
| T13 | GET /products/{id} | 404 | 404 | ✅ Aprovado |
| T14 | POST /purchases | 201 | 201 | ✅ Aprovado |
| T15 | POST /purchases | 400 | 400 | ✅ Aprovado |
| T16 | POST /purchases | 401 | 401 | ✅ Aprovado |
| T17 | POST /purchases | 404 | 404 | ✅ Aprovado |
| T18 | POST /purchases | 409 | 409 | ✅ Aprovado |
| T19 | GET /purchases | 200 | 200 | ✅ Aprovado |
| T20 | GET /purchases | 401 | 401 | ✅ Aprovado |
| T21 | GET /purchases/{id} | 200 | 200 | ✅ Aprovado |
| T22 | GET /purchases/{id} | 400 | 400 | ✅ Aprovado |
| T23 | GET /purchases/{id} | 401 | 401 | ✅ Aprovado |
| T24 | GET /purchases/{id} | 404 | 404 | ✅ Aprovado |

### Variações documentadas não executadas

- **GET /health → 503:** Exige provocar falha no banco de dados da API (alterar código/estado interno), o que foge do escopo "apenas verificação de JSON Schema" e não é possível por requisição.

## Conclusões

**Nenhuma não conformidade de schema foi encontrada:** em todas as 24 verificações o status code foi o esperado, o corpo era JSON válido e passou na validação do schema documentado.

Pontos de atenção observados (não reprovam nenhum teste, mas indicam fragilidade/incompletude da especificação):

1. **Schemas sem `required`.** Nenhum schema de resposta (`User`, `Product`, `Purchase`, `LoginResponse`, `Error`, `Health` etc.) declara campos obrigatórios. Na prática, um corpo `{}` passaria em qualquer resposta de sucesso. A aprovação indica que os campos declarados, quando presentes, têm o tipo correto — não que todos estejam presentes. Nos testes executados, todos os campos declarados vieram preenchidos, exceto `error.details` (item 2).
2. **`error.details` é opcional na prática.** Vem apenas nas respostas 400, 404 e 409 de `POST /purchases` e nas 400 de validação; está ausente nas 401 (T07, T09, T12, T16, T20, T23), 404 (T13, T24) e 409 de e-mail duplicado (T04). Isso é coerente com o exemplo do Swagger (`TOKEN_MISSING` sem `details`), mas o schema `Error` não deixa explícito.
3. **Itens de `error.details` não têm estrutura declarada.** O schema define apenas `type: object` com `additionalProperties: true`. A API devolve `field` e `message` (400), e acrescenta `productId` (404) e `productId`, `requested`, `available` (409). Esses campos reais não constam no schema; o Swagger poderia documentá-los.
4. **Variação 503 de `GET /health` não verificada** (exige derrubar a dependência de banco).
5. **Variações de 401 (`TOKEN_MISSING`, `INVALID_TOKEN`, `TOKEN_EXPIRED`)**: foi testada apenas a ausência de token, pois o Swagger usa o mesmo schema `Error` para as três.

## Detalhamento

---

### T01 — GET /health → 200: API saudável

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/health
```

**2) JSON Schema esperado** (resposta 200 de `GET /health`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "ok",
        "unhealthy"
      ],
      "example": "ok"
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer",
      "example": 42
    },
    "memory": {
      "type": "object",
      "properties": {
        "rssMb": {
          "type": "integer",
          "example": 60
        },
        "heapUsedMb": {
          "type": "integer",
          "example": 15
        }
      }
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "ok",
                "unhealthy"
              ],
              "example": "ok"
            }
          }
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 200, Content-Type: application/json; charset=utf-8)

```json
{
  "status": "ok",
  "timestamp": "2026-12-03T23:30:28.813Z",
  "uptimeSeconds": 23,
  "memory": {
    "rssMb": 58,
    "heapUsedMb": 11
  },
  "checks": {
    "database": {
      "status": "ok"
    }
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T02 — POST /auth/register → 201: Cadastro com dados válidos

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Carla Teste",
  "email": "carla@teste.com",
  "password": "Senha@123"
}
```

**2) JSON Schema esperado** (resposta 201 de `POST /auth/register`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Maria da Silva"
    },
    "email": {
      "type": "string",
      "example": "usuario@exemplo.com"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 201, Content-Type: application/json; charset=utf-8)

```json
{
  "id": 3,
  "name": "Carla Teste",
  "email": "carla@teste.com",
  "createdAt": "2026-12-03T23:30:28.938Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T03 — POST /auth/register → 400: E-mail em formato inválido

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Carla Teste",
  "email": "email-invalido",
  "password": "Senha@123"
}
```

**2) JSON Schema esperado** (resposta 400 de `POST /auth/register`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 400, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [
      {
        "field": "email",
        "message": "E-mail inválido"
      }
    ],
    "requestId": "f748f77d-ecfe-4a3b-8ae9-550f74500f43"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].message`

---

### T04 — POST /auth/register → 409: E-mail já cadastrado (ana@teste.com)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Ana Souza",
  "email": "ana@teste.com",
  "password": "Senha@123"
}
```

**2) JSON Schema esperado** (resposta 409 de `POST /auth/register`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 409, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "EMAIL_ALREADY_EXISTS",
    "message": "E-mail já cadastrado",
    "requestId": "d58b31b7-dc8f-4d38-9ef0-202f1157130c"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T05 — POST /auth/login → 200: Login com credenciais válidas

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "Senha@123"
}
```

**2) JSON Schema esperado** (resposta 200 de `POST /auth/login`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string",
      "description": "JWT a ser enviado no header Authorization",
      "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "description": "Validade do token",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Maria da Silva"
        },
        "email": {
          "type": "string",
          "example": "usuario@exemplo.com"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 200, Content-Type: application/json; charset=utf-8)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFuYUB0ZXN0ZS5jb20iLCJpYXQiOjE3OTYzNDA2MjksImV4cCI6MTc5NjM0NDIyOSwic3ViIjoiMSJ9.kmChM_eL4cYd0BszXUsT0OF0Die_j86Pg3uJCsrmKoQ",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Ana Souza",
    "email": "ana@teste.com",
    "createdAt": "2026-12-03T23:30:06.164Z"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T06 — POST /auth/login → 400: Login sem o campo password

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@teste.com"
}
```

**2) JSON Schema esperado** (resposta 400 de `POST /auth/login`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 400, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [
      {
        "field": "password",
        "message": "Obrigatório"
      }
    ],
    "requestId": "d64e4f47-222f-4035-84b2-4df3beeb3bd6"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].message`

---

### T07 — POST /auth/login → 401: Login com senha incorreta

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "SenhaErrada@1"
}
```

**2) JSON Schema esperado** (resposta 401 de `POST /auth/login`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 401, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "E-mail ou senha inválidos",
    "requestId": "3edfb853-615a-4107-aff1-719f612cd3b3"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T08 — GET /products → 200: Lista de produtos com token válido

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/products
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 200 de `GET /products`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "total": {
      "type": "integer",
      "example": 10
    },
    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "name": {
            "type": "string",
            "example": "Produto de exemplo"
          },
          "description": {
            "type": "string",
            "example": "Descrição do produto"
          },
          "price": {
            "type": "number",
            "format": "double",
            "description": "Preço unitário em reais (BRL)",
            "example": 27.9
          },
          "stock": {
            "type": "integer",
            "description": "Unidades disponíveis",
            "example": 48
          }
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 200, Content-Type: application/json; charset=utf-8)

```json
{
  "total": 10,
  "data": [
    {
      "id": 1,
      "name": "Arroz Branco 5kg",
      "description": "Arroz agulhinha tipo 1",
      "price": 27.9,
      "stock": 48
    },
    {
      "id": 2,
      "name": "Feijão Carioca 1kg",
      "description": "Feijão carioca tipo 1",
      "price": 8.49,
      "stock": 77
    },
    {
      "id": 3,
      "name": "Macarrão Espaguete 500g",
      "description": "Massa de sêmola",
      "price": 4.99,
      "stock": 120
    },
    {
      "id": 4,
      "name": "Leite Integral 1L",
      "description": "Leite UHT integral",
      "price": 5.79,
      "stock": 94
    },
    {
      "id": 5,
      "name": "Café Torrado 500g",
      "description": "Café torrado e moído",
      "price": 18.9,
      "stock": 4
    },
    {
      "id": 6,
      "name": "Açúcar Refinado 1kg",
      "description": "Açúcar refinado",
      "price": 4.69,
      "stock": 68
    },
    {
      "id": 7,
      "name": "Óleo de Soja 900ml",
      "description": "Óleo de soja refinado",
      "price": 7.59,
      "stock": 60
    },
    {
      "id": 8,
      "name": "Sabão em Pó 1kg",
      "description": "Sabão em pó para roupas",
      "price": 14.9,
      "stock": 39
    },
    {
      "id": 9,
      "name": "Papel Higiênico 12 rolos",
      "description": "Folha dupla neutra",
      "price": 21.5,
      "stock": 28
    },
    {
      "id": 10,
      "name": "Detergente Líquido 500ml",
      "description": "Detergente neutro (sem estoque, para testes)",
      "price": 2.49,
      "stock": 0
    }
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T09 — GET /products → 401: Lista de produtos sem token

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/products
```

**2) JSON Schema esperado** (resposta 401 de `GET /products`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 401, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "TOKEN_MISSING",
    "message": "Token não informado",
    "requestId": "ffcdb3da-f9ec-4824-8fea-7fd6c6a32894"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T10 — GET /products/{id} → 200: Produto existente (id 1)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 200 de `GET /products/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Produto de exemplo"
    },
    "description": {
      "type": "string",
      "example": "Descrição do produto"
    },
    "price": {
      "type": "number",
      "format": "double",
      "description": "Preço unitário em reais (BRL)",
      "example": 27.9
    },
    "stock": {
      "type": "integer",
      "description": "Unidades disponíveis",
      "example": 48
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 200, Content-Type: application/json; charset=utf-8)

```json
{
  "id": 1,
  "name": "Arroz Branco 5kg",
  "description": "Arroz agulhinha tipo 1",
  "price": 27.9,
  "stock": 48
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T11 — GET /products/{id} → 400: Id inválido (abc)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/products/abc
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 400 de `GET /products/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 400, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [
      {
        "field": "id",
        "message": "Deve ser um inteiro positivo"
      }
    ],
    "requestId": "94228707-94f1-431c-a8cf-5759a9bf70d4"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].message`

---

### T12 — GET /products/{id} → 401: Sem token

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1
```

**2) JSON Schema esperado** (resposta 401 de `GET /products/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 401, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "TOKEN_MISSING",
    "message": "Token não informado",
    "requestId": "ecd926df-e3ac-42c8-8b50-14313caefd82"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T13 — GET /products/{id} → 404: Produto inexistente (id 9999)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/products/9999
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 404 de `GET /products/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 404, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "Produto não encontrado",
    "requestId": "a9783fe4-48d4-432c-bc8e-079d0e5c63bc"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T14 — POST /purchases → 201: Compra válida (2× Arroz, 6× Leite)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <JWT de ana@teste.com>

{
  "items": [
    {
      "productId": 1,
      "quantity": 2
    },
    {
      "productId": 4,
      "quantity": 6
    }
  ]
}
```

**2) JSON Schema esperado** (resposta 201 de `POST /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "name": {
            "type": "string",
            "example": "Produto de exemplo"
          },
          "unitPrice": {
            "type": "number",
            "example": 27.9
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "example": 55.8
          }
        }
      }
    },
    "total": {
      "type": "number",
      "example": 90.54
    },
    "status": {
      "type": "string",
      "enum": [
        "COMPLETED"
      ],
      "example": "COMPLETED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 201, Content-Type: application/json; charset=utf-8)

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Arroz Branco 5kg",
      "unitPrice": 27.9,
      "quantity": 2,
      "subtotal": 55.8
    },
    {
      "productId": 4,
      "name": "Leite Integral 1L",
      "unitPrice": 5.79,
      "quantity": 6,
      "subtotal": 34.74
    }
  ],
  "total": 90.54,
  "status": "COMPLETED",
  "createdAt": "2026-12-03T23:30:29.320Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T15 — POST /purchases → 400: Lista de itens vazia

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <JWT de ana@teste.com>

{
  "items": []
}
```

**2) JSON Schema esperado** (resposta 400 de `POST /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 400, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [
      {
        "field": "items",
        "message": "Informe ao menos um item"
      }
    ],
    "requestId": "d463dc0b-3e92-4184-9a75-668ca6c25755"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].message`

---

### T16 — POST /purchases → 401: Sem token

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado** (resposta 401 de `POST /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 401, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "TOKEN_MISSING",
    "message": "Token não informado",
    "requestId": "637af651-8e22-4cf5-8780-a33c1e6c5d31"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T17 — POST /purchases → 404: Produto inexistente (id 9999)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <JWT de ana@teste.com>

{
  "items": [
    {
      "productId": 9999,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado** (resposta 404 de `POST /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 404, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "Um ou mais produtos não existem",
    "details": [
      {
        "field": "productId",
        "productId": 9999,
        "message": "Produto não encontrado"
      }
    ],
    "requestId": "29bf8b8d-7289-4204-9e12-903e3beb315e"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].productId`, `$.error.details[].message`

---

### T18 — POST /purchases → 409: Estoque insuficiente (Detergente, estoque 0)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <JWT de ana@teste.com>

{
  "items": [
    {
      "productId": 10,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado** (resposta 409 de `POST /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 409, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Estoque insuficiente para um ou mais produtos",
    "details": [
      {
        "field": "quantity",
        "productId": 10,
        "requested": 1,
        "available": 0,
        "message": "Estoque insuficiente para \"Detergente Líquido 500ml\""
      }
    ],
    "requestId": "4c286984-3f5d-486e-ba3b-3744c88f1769"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].productId`, `$.error.details[].requested`, `$.error.details[].available`, `$.error.details[].message`

---

### T19 — GET /purchases → 200: Lista de compras da Ana

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 200 de `GET /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "total": {
      "type": "integer",
      "example": 2
    },
    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "userId": {
            "type": "integer",
            "example": 1
          },
          "items": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "productId": {
                  "type": "integer",
                  "example": 1
                },
                "name": {
                  "type": "string",
                  "example": "Produto de exemplo"
                },
                "unitPrice": {
                  "type": "number",
                  "example": 27.9
                },
                "quantity": {
                  "type": "integer",
                  "example": 2
                },
                "subtotal": {
                  "type": "number",
                  "example": 55.8
                }
              }
            }
          },
          "total": {
            "type": "number",
            "example": 90.54
          },
          "status": {
            "type": "string",
            "enum": [
              "COMPLETED"
            ],
            "example": "COMPLETED"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 200, Content-Type: application/json; charset=utf-8)

```json
{
  "total": 3,
  "data": [
    {
      "id": 4,
      "userId": 1,
      "items": [
        {
          "productId": 1,
          "name": "Arroz Branco 5kg",
          "unitPrice": 27.9,
          "quantity": 2,
          "subtotal": 55.8
        },
        {
          "productId": 4,
          "name": "Leite Integral 1L",
          "unitPrice": 5.79,
          "quantity": 6,
          "subtotal": 34.74
        }
      ],
      "total": 90.54,
      "status": "COMPLETED",
      "createdAt": "2026-12-03T23:30:29.320Z"
    },
    {
      "id": 2,
      "userId": 1,
      "items": [
        {
          "productId": 5,
          "name": "Café Torrado 500g",
          "unitPrice": 18.9,
          "quantity": 1,
          "subtotal": 18.9
        },
        {
          "productId": 6,
          "name": "Açúcar Refinado 1kg",
          "unitPrice": 4.69,
          "quantity": 2,
          "subtotal": 9.38
        }
      ],
      "total": 28.28,
      "status": "COMPLETED",
      "createdAt": "2026-12-03T23:30:06.233Z"
    },
    {
      "id": 1,
      "userId": 1,
      "items": [
        {
          "productId": 1,
          "name": "Arroz Branco 5kg",
          "unitPrice": 27.9,
          "quantity": 2,
          "subtotal": 55.8
        },
        {
          "productId": 2,
          "name": "Feijão Carioca 1kg",
          "unitPrice": 8.49,
          "quantity": 3,
          "subtotal": 25.47
        },
        {
          "productId": 4,
          "name": "Leite Integral 1L",
          "unitPrice": 5.79,
          "quantity": 6,
          "subtotal": 34.74
        }
      ],
      "total": 116.01,
      "status": "COMPLETED",
      "createdAt": "2026-12-03T23:30:06.233Z"
    }
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T20 — GET /purchases → 401: Sem token

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
```

**2) JSON Schema esperado** (resposta 401 de `GET /purchases`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 401, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "TOKEN_MISSING",
    "message": "Token não informado",
    "requestId": "939d0902-8cb5-4b2c-b55d-b4c1c4c0f7b7"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T21 — GET /purchases/{id} → 200: Compra da Ana (id 1)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 200 de `GET /purchases/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "name": {
            "type": "string",
            "example": "Produto de exemplo"
          },
          "unitPrice": {
            "type": "number",
            "example": 27.9
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "example": 55.8
          }
        }
      }
    },
    "total": {
      "type": "number",
      "example": 90.54
    },
    "status": {
      "type": "string",
      "enum": [
        "COMPLETED"
      ],
      "example": "COMPLETED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 200, Content-Type: application/json; charset=utf-8)

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Arroz Branco 5kg",
      "unitPrice": 27.9,
      "quantity": 2,
      "subtotal": 55.8
    },
    {
      "productId": 2,
      "name": "Feijão Carioca 1kg",
      "unitPrice": 8.49,
      "quantity": 3,
      "subtotal": 25.47
    },
    {
      "productId": 4,
      "name": "Leite Integral 1L",
      "unitPrice": 5.79,
      "quantity": 6,
      "subtotal": 34.74
    }
  ],
  "total": 116.01,
  "status": "COMPLETED",
  "createdAt": "2026-12-03T23:30:06.233Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.

---

### T22 — GET /purchases/{id} → 400: Id inválido (abc)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/abc
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 400 de `GET /purchases/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 400, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [
      {
        "field": "id",
        "message": "Deve ser um inteiro positivo"
      }
    ],
    "requestId": "4021b123-137c-4c79-874b-ef4f75a214ce"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades presentes na resposta e não declaradas no schema: `$.error.details[].field`, `$.error.details[].message`

---

### T23 — GET /purchases/{id} → 401: Sem token

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
```

**2) JSON Schema esperado** (resposta 401 de `GET /purchases/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 401, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "TOKEN_MISSING",
    "message": "Token não informado",
    "requestId": "142fcb74-31f1-4a12-bd4c-1a6b94eb0127"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`

---

### T24 — GET /purchases/{id} → 404: Compra de outro usuário (id 3, do Bruno)

**Resultado:** ✅ Aprovado

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/3
Authorization: Bearer <JWT de ana@teste.com>
```

**2) JSON Schema esperado** (resposta 404 de `GET /purchases/{id}`, com os `$ref` resolvidos)

<details><summary>Ver schema</summary>

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "VALIDATION_ERROR"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "description": "Detalhes adicionais (campos inválidos, itens sem estoque etc.)",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        },
        "requestId": {
          "type": "string",
          "description": "Use para localizar o evento nos logs",
          "example": "b0f5f3a4-6c1e-4c47-9a77-1f6a0f0d2c11"
        }
      }
    }
  }
}
```

</details>

**3) JSON recebido no corpo da resposta** (HTTP 404, Content-Type: application/json; charset=utf-8)

```json
{
  "error": {
    "code": "PURCHASE_NOT_FOUND",
    "message": "Compra não encontrada",
    "requestId": "d9c2989f-d70f-4e4e-b9e1-10410068a56e"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro: status esperado, corpo JSON e validação do schema OK.
- ℹ️ Propriedades declaradas no schema e ausentes na resposta (o schema não as marca como `required`, por isso não reprovam): `$.error.details`
