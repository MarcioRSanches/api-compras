# Testes de performance (k6)

Cobrem o **fluxo principal** (respostas 2XX) de cada operação da API, com o perfil pedido pelo cliente:

- 50 usuários virtuais simultâneos
- ramp-up de 5 s (0 → 50 VUs), depois 20 s mantendo os 50 VUs
- threshold: percentil 95 do tempo de resposta < 200 ms (mais: 0 requisições com falha e 100% dos checks)

| Script | Operação |
| --- | --- |
| `health.test.js` | GET /health |
| `auth-register.test.js` | POST /auth/register |
| `auth-login.test.js` | POST /auth/login |
| `products-list.test.js` | GET /products |
| `products-detail.test.js` | GET /products/{id} |
| `purchases-create.test.js` | POST /purchases |
| `purchases-list.test.js` | GET /purchases |
| `purchases-detail.test.js` | GET /purchases/{id} |

`helpers/` guarda o que é reutilizado: configuração (`config.js`), montagem de `options` (`options.js`),
chamadas HTTP e checks (`http.js`), login/token (`auth.js`), produtos (`products.js`) e compras (`purchases.js`).

## Como executar

```bash
npm start                              # em outro terminal
k6 run k6/health.test.js               # um script
k6 run k6/products-list.test.js -e HOLD=60s -e P95_MS=300   # sobrescrevendo parâmetros
```

Variáveis aceitas (`-e NOME=valor`): `BASE_URL`, `USER_EMAIL`, `USER_PASSWORD`, `VUS`, `RAMP_UP`, `HOLD`, `P95_MS`, `THINK_TIME`.

## Atenção

- **`purchases-create.test.js` consome estoque**, e o banco é em memória. Reinicie a API antes de cada execução dele
  para partir do estoque do seed. O script compra 1 unidade por iteração, com pausa de 3 s, para o total (~400 compras)
  caber nas ~538 unidades em estoque.
- Os scripts usam a pausa (`sleep`) de 1 s entre iterações de cada usuário virtual, simulando um usuário real.
