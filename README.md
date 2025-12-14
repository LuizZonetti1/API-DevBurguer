# DevBurguer - API

API (back-end) do projeto **DevBurguer**, responsável por autenticação de usuários, gestão de catálogo (produtos e categorias), criação e gestão de pedidos e integração de pagamento via Stripe.

Ela é consumida por:
- **Front-end (cliente)**: navegação no catálogo, autenticação, criação de pedidos e checkout.
- **Painel Admin**: manutenção de produtos/categorias e atualização de status de pedidos.

## Principais responsabilidades
- **Auth**: cadastro e login, emissão de JWT.
- **Usuários/Admin**: diferenciação por flag `admin` no JWT.
- **Produtos**: criação/edição (admin) com upload de imagem e listagem (autenticado).
- **Categorias**: criação/edição (admin) com upload de imagem e listagem (autenticado).
- **Pedidos**: criação, listagem e atualização de status (admin).
- **Pagamentos (Stripe)**: criação de `PaymentIntent` e retorno de `clientSecret`.

---

## 2. Tecnologias

- **Runtime**: Node.js (projeto em ESM: `"type": "module"`)
- **Framework HTTP**: Express (`src/app.js`, `src/server.js`)
- **Validação**: Yup
- **Auth**: JWT (`jsonwebtoken`) + `bcrypt`
- **Banco relacional**: PostgreSQL (driver `pg`) via **Sequelize**
- **Banco NoSQL**: MongoDB via **Mongoose** (pedidos)
- **Upload/Storage**: Multer com armazenamento **local em disco** (`uploads/`)
- **Pagamentos**: Stripe (`src/config/stripe.js`)
- **CORS**: `cors` com configuração padrão (`app.use(cors())`)
- **Padronização**: Biome (`biome.json`)

---

## 3. Funcionalidades (detalhadas)

### 3.1 Autenticação
- **Cadastro**: cria usuário com `name`, `email`, `password` e opcionalmente `admin`.
- **Login**: autentica por `email`/`password` e retorna um **JWT**.
- **Token (JWT)**:
  - Payload inclui: `id`, `name`, `admin`.
  - Expiração configurada em `src/config/auth.js` (`expiresIn: '7d'`).
- **Refresh token**: **não existe** no código (a definir).

### 3.2 Usuário/Admin (perfis e permissões)
- O usuário é considerado **admin** quando o token contém `admin: true`.
- Rotas protegidas por `src/app/middlewares/admin.js` exigem admin.

### 3.3 Categorias
- **Listar categorias** (autenticado): retorna categorias do Postgres.
- **Criar/Editar categoria** (admin): exige upload de arquivo (`file`) e `name`.
- Cada categoria possui um campo virtual `url` que aponta para o arquivo em `/category-file/...`.

### 3.4 Produtos
- **Listar produtos** (autenticado): retorna produtos do Postgres com `category` associada.
- **Criar/Editar produto** (admin): exige upload de arquivo (`file`) e campos como `name`, `price`, `category_id` e `offer`.
- **Preço**: no banco relacional o campo `price` é `INTEGER` (Sequelize). O significado (centavos vs. reais) deve ser tratado de forma consistente no front.
- **Oferta**: flag booleana `offer`.
- Cada produto possui um campo virtual `url` que aponta para o arquivo em `/product-file/...`.

### 3.5 Pedidos (carrinho/checkout)
- **Criação de pedido** (autenticado): recebe lista de produtos (id/quantidade), consulta detalhes no Postgres e salva o pedido no MongoDB.
- **Cálculo de total**: não existe um total persistido no schema de pedido; o pedido armazena lista de itens com `price` e `quantity`.
- **Status**:
  - No create: `status` inicia como `"Pedido realizado"`.
  - Atualização: admin pode atualizar via rota de update do pedido.
  - Regras de transição (ex.: “pago” → “enviado”): não existem no código (a definir).

### 3.6 Pagamentos (Stripe)
- Existe endpoint que cria `PaymentIntent` e devolve `clientSecret`.
- O controller calcula `amount` somando `price * quantity` e **multiplica por 100** para enviar ao Stripe (centavos).
  - Importante: isso pressupõe que `price` recebido no body é um valor “em reais” (ou unidade maior). Alinhe isso com o front para evitar cobrança incorreta.
- **Confirmação do pagamento no front**: deve ser feita usando o `clientSecret` retornado.
- **Webhook**: não existe no código (a definir). Não há endpoint de webhook nem validação de assinatura.

### 3.7 Padrão de respostas e erros
- Não há um “error handler” central; os controllers retornam erros diretamente.
- Formatos observados:
  - Validação: `{ "message": "Erro de validação", "errors": [...] }` ou `{ "error": [...] }`.
  - Auth inválida: `{ "error": "No token provided" }` ou `{ "error": "Invalid token" }`.
  - Admin não autorizado: retorna **401** com body vazio (`res.status(401).json()`).

---

## 4. Como rodar (com Docker) — passo a passo

> **Status**: (a definir)
>
> Este repositório **não contém** `Dockerfile` e `docker-compose.yml` no momento. Para suportar execução via Docker, falta:
> - Um `Dockerfile` para a API.
> - Um `docker-compose.yml` com os serviços:
>   - API (expondo a porta **3001**, conforme `src/server.js`)
>   - Postgres (porta configurável; padrão **5432**)
>   - MongoDB (porta **27017**, pois a string de conexão está hard-coded)
> - Definição de volumes (persistência) para Postgres, MongoDB e diretório `uploads/`.
> - (Opcional) healthcheck para API e bancos.

Quando esses arquivos existirem, esta seção deve conter:
- comandos como `docker compose up -d --build`
- portas expostas e URLs
- volumes/persistência

---

## 5. Como rodar (sem Docker) — opcional

### 5.1 Pré-requisitos
- Node.js (recomendado LTS)
- PNPM (ou npm/yarn)
- PostgreSQL
- MongoDB

### 5.2 Instalação
```bash
pnpm install
```

### 5.3 Variáveis de ambiente

Atualmente existe um arquivo `.env` no repositório (atenção: **não é recomendado** versionar secrets).

Env vars usadas/configuradas:
- `DB_DIALECT` — dialect do Sequelize (padrão `postgres`)
- `DB_HOST` — host do Postgres
- `DB_PORT` — porta do Postgres
- `DB_USER` — usuário do Postgres
- `DB_PASS` — senha do Postgres
- `DB_NAME` — nome do banco Postgres
- `STRIPE_SECRET_KEY` — chave secreta da Stripe

Além disso, há configurações que **não usam env vars** hoje:
- JWT secret e expiração em `src/config/auth.js` (recomendado mover para `.env`) (a definir)
- MongoDB está fixo em `mongodb://localhost:27017/devburguer` em `src/database/index.js` (recomendado parametrizar) (a definir)

Exemplo de `.env.example` (a definir):
```env
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=devburguer

STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxx

# (a definir) JWT_SECRET=...
# (a definir) JWT_EXPIRES_IN=7d
# (a definir) MONGO_URL=mongodb://localhost:27017/devburguer
```

### 5.4 Subir a API
- Dev (watch):
```bash
pnpm dev
```

- URL padrão:
  - API: `http://localhost:3001`

> Observação: a porta está fixa em `src/server.js` (`3001`) e não é configurada via env.

---

## 6. Banco de dados

### 6.1 PostgreSQL + Sequelize (catálogo)
- Usado para **users**, **products**, **categories**.
- Configuração: `src/config/database.cjs` (lida env vars `DB_*`).
- Migrations: `src/database/migrations/`
- Configuração do sequelize-cli: `.sequelizerc`

Para rodar migrations (via sequelize-cli):
```bash
npx sequelize-cli db:migrate
```

Rollback (opcional):
```bash
npx sequelize-cli db:migrate:undo
```

### 6.2 MongoDB + Mongoose (pedidos)
- Usado para armazenar **orders**.
- Schema: `src/app/schemas/Order.js`
- Conexão atual: `mongodb://localhost:27017/devburguer` (hard-coded).

### 6.3 Seed
- Não existe pasta/rotina de seed no repositório (a definir).

---

## 7. Endpoints

Base URL (local): `http://localhost:3001`

### 7.1 Autenticação
- Envie o token em: `Authorization: Bearer <token>`

### 7.2 Tabela de endpoints

| Método | Rota | Auth? | Role? | Descrição | Body/Query | Respostas |
|---|---|---:|---|---|---|---|
| POST | `/users` | Não | - | Cadastra usuário | JSON: `name`, `email`, `password`, `admin?` | `201` usuário criado; `400` validação/email; `500` erro |
| POST | `/sessions` | Não | - | Login e geração de JWT | JSON: `email`, `password` | `200` usuário + `token`; `400` inválido |
| GET | `/products` | Sim | - | Lista produtos (com categoria) | - | `200` lista; `500` erro |
| POST | `/products` | Sim | Admin | Cria produto (upload) | `multipart/form-data`: `file` + campos (`name`,`price`,`category_id`,`offer?`) | `201` produto; `400` validação; `401` não admin |
| PUT | `/products/:id` | Sim | Admin | Atualiza produto (upload opcional) | `multipart/form-data`: `file?` + campos | `200` resultado do update; `400` validação; `401` não admin |
| GET | `/categories` | Sim | - | Lista categorias | - | `200` lista |
| POST | `/categories` | Sim | Admin | Cria categoria (upload) | `multipart/form-data`: `file` + `name` | `201` categoria; `400` duplicada/validação; `401` não admin |
| PUT | `/categories/:id` | Sim | Admin | Atualiza categoria (upload opcional) | `multipart/form-data`: `file?` + `name` | `201` resultado do update; `401` não admin |
| POST | `/orders` | Sim | - | Cria pedido (salva no Mongo) | JSON: `products: [{id, quantity}]` | `201` pedido |
| GET | `/orders` | Sim | - | Lista pedidos (Mongo) | - | `200` lista |
| PUT | `/orders/:id` | Sim | Admin | Atualiza status do pedido (Mongo) | JSON: `status` | `200` ok; `401` não admin |
| POST | `/create-payment-intent` | Sim | - | Cria PaymentIntent (Stripe) | JSON: `Products: [{id, quantity, price}]` | `200` `{clientSecret,...}`; `400` validação |
| GET | `/product-file/<arquivo>` | Não | - | Serve arquivo de produto (static) | - | `200` arquivo |
| GET | `/category-file/<arquivo>` | Não | - | Serve arquivo de categoria (static) | - | `200` arquivo |

> Nota: as rotas de arquivos são configuradas em `src/app.js` e servem o diretório `uploads/`.

### 7.3 Exemplos reais (request/response)

#### Login
Request:
```http
POST /sessions
Content-Type: application/json

{
  "email": "user@email.com",
  "password": "123456"
}
```

Response (200):
```json
{
  "id": "<uuid>",
  "name": "<nome>",
  "email": "user@email.com",
  "admin": false,
  "token": "<jwt>"
}
```

#### Listar produtos
Request:
```http
GET /products
Authorization: Bearer <jwt>
```

Response (200) — exemplo (estrutura):
```json
[
  {
    "id": 1,
    "name": "<nome>",
    "price": 1990,
    "path": "<arquivo>"
  }
]
```

> Observação: o retorno inclui `category` (associação) e pode incluir `url` (campo virtual) dependendo de como o Sequelize serializa o model.

#### Criar PaymentIntent (Stripe)
Request:
```http
POST /create-payment-intent
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "Products": [
    { "id": 1, "quantity": 2, "price": 19.9 }
  ]
}
```

Response (200):
```json
{
  "clientSecret": "<client_secret>",
  "dpmCheckerLink": "https://dashboard.stripe.com/settings/payment_methods/review?transaction_id=<id>"
}
```

### 7.4 Swagger/OpenAPI
- Não existe documentação Swagger/OpenAPI no repositório (a definir).

---

## 8. Integração com o Front-end

- Base URL local: `http://localhost:3001`
- Header de autenticação:
  - `Authorization: Bearer <token>`

Endpoints normalmente consumidos pelo front (confirmados no back):
- `POST /users`
- `POST /sessions`
- `GET /products`
- `GET /categories`
- `POST /orders`
- `POST /create-payment-intent`

Fluxo de checkout (Stripe) conforme o código:
1. Front coleta itens do carrinho e envia para `POST /create-payment-intent`.
2. API retorna `clientSecret`.
3. Front confirma o pagamento usando o `clientSecret` (Stripe Elements/SDK).
4. (a definir) Se for necessário reconciliar pagamento ↔ pedido via webhook, isso ainda não está implementado.

---

## 9. Estrutura do projeto

- `src/server.js` — bootstrap do servidor (porta 3001) e inicialização do DB.
- `src/app.js` — configuração do Express (CORS, JSON, rotas e arquivos estáticos).
- `src/routes.js` — definição das rotas HTTP.
- `src/app/controllers/` — controllers por domínio (User/Sessions/Products/Category/Orders/Stripe).
- `src/app/middlewares/` — middlewares de autenticação (`auth.js`) e autorização (`admin.js`).
- `src/app/models/` — models Sequelize (Postgres): `User`, `Products`, `Category`.
- `src/app/schemas/` — schemas Mongoose (MongoDB): `Order`.
- `src/config/` — configs (DB, auth, multer, stripe, static files).
- `src/database/` — inicialização do banco e migrations (Sequelize).
- `uploads/` — armazenamento local dos uploads.

Arquivos importantes:
- `src/config/database.cjs` — conexão Sequelize (Postgres) via env vars.
- `src/config/auth.js` — segredo e expiração do JWT.
- `src/config/stripe.js` — inicialização do SDK Stripe (exige `STRIPE_SECRET_KEY`).
- `src/config/multer.cjs` — storage local + nomes únicos.

---

## 10. Segurança e boas práticas

- **CORS**: está habilitado com configuração padrão. Em produção, recomenda-se restringir origens.
- **Validação**: Yup é usado em controllers para validar payloads.
- **Tratamento de erros**: não há middleware global; considere padronizar respostas.
- **Secrets**:
  - Evite commitar `.env` com chaves reais.
  - Recomenda-se mover o `secret` do JWT (`src/config/auth.js`) para env var.
- **Stripe**:
  - Separe chaves de teste e produção.
  - Webhook e verificação de assinatura ainda não existem (a definir).
- **Rate limit / logs estruturados**: não existe no repositório (a definir).

---

## 11. Checklist de produção

- Definir e validar env vars obrigatórias:
  - `DB_*`, `STRIPE_SECRET_KEY`
  - (a definir) `JWT_SECRET`, `MONGO_URL`
- Colocar API atrás de **HTTPS** (proxy reverso) e ajustar CORS.
- Configurar banco Postgres e Mongo gerenciados (ou com persistência/backup).
- Configurar Stripe:
  - chaves de produção
  - (a definir) webhook endpoint e `STRIPE_WEBHOOK_SECRET`
- Adicionar logs/monitoramento e (a definir) healthcheck.

---

## 12. Contribuição

1. Crie uma branch a partir de `main`.
2. Faça commits pequenos e objetivos.
3. Abra PR descrevendo mudanças e como testar.

---

## 13. Licença

(a definir)

---

## Perguntas (para fechar lacunas do README)

1. O `price` em `products.price` (Postgres) deve representar **centavos** ou **reais**? Hoje o Stripe multiplica `price` por 100 no cálculo.
2. Vocês querem rodar o projeto com Docker oficialmente? Se sim, a API deve depender de quais imagens/versões (Postgres/Mongo) e quais portas/volumes vocês preferem padronizar?
3. Existe um fluxo esperado de **webhook da Stripe** para confirmar pagamento e atualizar status de pedido? Se sim, quais eventos (ex.: `payment_intent.succeeded`) devem ser tratados?
