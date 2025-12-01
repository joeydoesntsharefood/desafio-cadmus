# 📋 Documentação do Desafio - Frontend Developer

## 🎯 Objetivo

Desenvolver uma aplicação web utilizando **Next.js** que consuma a API de gestão de frutas, implementando autenticação JWT, visualização de dados em mapa e tabela com recursos avançados de performance.

---

## 📦 Tecnologias Obrigatórias

- **Next.js** (App Router ou Pages Router)
- **TypeScript**
- **TailwindCSS** (recomendado)
- **Biblioteca de mapas** (Leaflet, Google Maps, Mapbox, etc.)
- **Virtualização de lista** (TanStack Virtual, react-virtuoso, react-window, etc.)

---

## 🔗 API Base

```
URL Base: http://localhost:8080
Documentação Swagger: http://localhost:8080/docs
```

---

## 📡 Endpoints da API

### 1. Health Check

```http
GET /
```

**Descrição:** Verifica o status da API.

**Resposta (200):**

```json
{
  "status": "online",
  "message": "API funcionando com Express + Prisma + TypeScript! 🚀",
  "database": "conectado"
}
```

---

### 2. Autenticação

```http
POST /auth/sign-in
```

**Descrição:** Realiza login e retorna um token JWT.

**Request Body:**

```json
{
  "email": "admin@admin.com",
  "password": "123456"
}
```

**Resposta (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Erros:**

| Código | Mensagem                        |
| ------ | ------------------------------- |
| 400    | Email e senha são obrigatórios  |
| 401    | Credenciais inválidas           |

> ⚠️ **Credenciais de teste:** `admin@admin.com` / `123456`

---

### 3. Listar Frutas (Autenticado)

```http
GET /fruits
Authorization: Bearer {token}
```

**Descrição:** Retorna lista paginada de frutas com suporte a ordenação.

**Query Parameters:**

| Parâmetro | Tipo    | Default | Descrição                                                        |
| --------- | ------- | ------- | ---------------------------------------------------------------- |
| `page`    | integer | 1       | Número da página                                                 |
| `orderBy` | string  | "id"    | Campo para ordenação: `id`, `name`, `color`, `price`, `createdAt`, `updatedAt` |
| `order`   | string  | "asc"   | Direção: `asc` ou `desc`                                         |

**Resposta (200):**

```json
{
  "data": [
    {
      "id": 1,
      "name": "Maçã",
      "color": "Vermelho",
      "price": 45,
      "createdAt": "2024-11-28T13:08:02.000Z",
      "updatedAt": "2024-11-28T13:08:02.000Z"
    }
  ],
  "page": 1,
  "totalPages": 10
}
```

> 📌 **Limite por página:** 1000 registros  
> 📌 **Total de registros:** ~10.000 frutas

---

### 4. Listar Coordenadas/Vendas (Autenticado)

```http
GET /cords
Authorization: Bearer {token}
```

**Descrição:** Retorna lista paginada de vendas com coordenadas geográficas.

**Query Parameters:**

| Parâmetro | Tipo    | Default | Descrição                                                                                                       |
| --------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `page`    | integer | 1       | Número da página                                                                                                |
| `orderBy` | string  | "id"    | Campo para ordenação: `id`, `fruitName`, `color`, `quantity`, `unitPrice`, `total`, `lat`, `lng`, `soldAt`, `createdAt`, `updatedAt` |
| `order`   | string  | "asc"   | Direção: `asc` ou `desc`                                                                                        |

**Resposta (200):**

```json
{
  "data": [
    {
      "id": 1,
      "fruitName": "Banana",
      "color": "Amarelo",
      "quantity": 15,
      "unitPrice": 3,
      "total": 45,
      "lat": -23.5505,
      "lng": -46.6333,
      "soldAt": "2024-11-28T10:30:00.000Z",
      "createdAt": "2024-11-28T13:54:44.000Z",
      "updatedAt": "2024-11-28T13:54:44.000Z"
    }
  ],
  "page": 1,
  "totalPages": 1
}
```

> 📌 **Coordenadas:** Latitude e longitude dentro do território brasileiro  
> 📌 **Total de registros:** ~1.000 vendas

---

## 🖥️ Telas a Desenvolver

### Tela 1: Login

**Requisitos:**

- [ ] Campo de e-mail com validação de formato
- [ ] Campo de senha com toggle de visibilidade (ícone de olho)
- [ ] Botão "Entrar" que realiza autenticação via `POST /auth/sign-in`
- [ ] Armazenar token JWT (localStorage, cookies ou state management)
- [ ] Feedback visual de loading durante requisição
- [ ] Tratamento de erros com mensagens amigáveis
- [ ] Redirecionamento para dashboard após login bem-sucedido
- [ ] Link "Esqueceu sua senha?" (pode ser apenas visual)
- [ ] Link "Cadastre-se" (pode ser apenas visual)

**Estrutura sugerida:**

```
/login ou /
```

---

### Tela 2: Dashboard (Autenticada)

**Requisitos Gerais:**

- [ ] Proteção de rota (redirect para login se não autenticado)
- [ ] Header com título "Dashboard de Frutas"
- [ ] Envio do token JWT em todas as requisições (`Authorization: Bearer {token}`)

---

#### Seção: Mapa de Coordenadas

**Dados:** `GET /cords`

**Requisitos:**

- [ ] Mapa interativo exibindo o território brasileiro
- [ ] Cada registro de `/cords` deve ser exibido como um **marker/pin**
- [ ] Posicionar markers usando os campos `lat` e `lng`
- [ ] (Opcional) Popup/Tooltip ao clicar no marker com detalhes da venda
- [ ] (Opcional) Clustering de markers quando houver muitos próximos

---

#### Seção: Tabela de Frutas

**Dados:** `GET /fruits`

**Requisitos Obrigatórios:**

| Requisito                 | Descrição                                                                 |
| ------------------------- | ------------------------------------------------------------------------- |
| **Scroll Infinito**       | Carregar mais dados automaticamente ao rolar até o fim da lista           |
| **Virtualização**         | Renderizar apenas os itens visíveis na viewport para performance          |
| **Ordenação Server-Side** | Ao clicar no cabeçalho da coluna, enviar `orderBy` e `order` para a API   |

**Colunas da Tabela:**

| Coluna         | Campo API   | Ordenável |
| -------------- | ----------- | --------- |
| Nome           | `name`      | ✅        |
| Cor            | `color`     | ✅        |
| Preço          | `price`     | ✅        |
| Atualizado em  | `updatedAt` | ✅        |

**Comportamento:**

- Exibir indicador de cor (bolinha colorida) na coluna "Cor"
- Ícone junto ao nome da fruta
- Formato de data amigável (ex: DD/MM/YY)
- Indicador visual de ordenação ativa (seta ↑ ou ↓)
- Loading skeleton/spinner durante carregamento de novas páginas

---

## 📐 Design System

**Cores:**

```css
--primary: #13ec13
--background-light: #f6f8f6
--background-dark: #102210
```

**Fonte:**

```
Plus Jakarta Sans (Google Fonts)
```

**Ícones:**

```
Material Symbols Outlined (Google Fonts)
```

---

## ✅ Critérios de Avaliação

| Critério                                                               | Peso |
| ---------------------------------------------------------------------- | ---- |
| **Funcionalidade** - Todas as features funcionando corretamente        | 30%  |
| **Performance** - Virtualização e scroll infinito eficientes           | 25%  |
| **Código** - Organização, legibilidade, tipagem TypeScript             | 20%  |
| **UI/UX** - Fidelidade ao design, responsividade, feedback visual      | 15%  |
| **Boas Práticas** - Git commits, estrutura de pastas, documentação     | 10%  |

---

## 🚀 Entrega

1. Repositório Git público (GitHub, GitLab, etc.)
2. README com instruções de instalação e execução
3. (Opcional) Deploy em plataforma gratuita (Vercel, Netlify)

---

## 📚 Dicas e Recursos

**Virtualização:**

- [TanStack Virtual](https://tanstack.com/virtual)
- [react-virtuoso](https://virtuoso.dev/)
- [react-window](https://react-window.vercel.app/)

**Mapas:**

- [React Leaflet](https://react-leaflet.js.org/)
- [Google Maps React](https://visgl.github.io/react-google-maps/)
- [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/)

**Scroll Infinito:**

- [TanStack Query (useInfiniteQuery)](https://tanstack.com/query/latest/docs/react/guides/infinite-queries)
- [Intersection Observer API](https://developer.mozilla.org/pt-BR/docs/Web/API/Intersection_Observer_API)

---

## 🔐 Autenticação - Fluxo

```
┌─────────┐          ┌──────────┐          ┌─────────┐
│  User   │          │ Frontend │          │   API   │
└────┬────┘          └────┬─────┘          └────┬────┘
     │                    │                     │
     │ Preenche email/    │                     │
     │ senha              │                     │
     │───────────────────>│                     │
     │                    │                     │
     │                    │ POST /auth/sign-in  │
     │                    │────────────────────>│
     │                    │                     │
     │                    │  { token: "jwt..." }│
     │                    │<────────────────────│
     │                    │                     │
     │                    │ Armazena token      │
     │                    │ Redireciona /dash   │
     │                    │                     │
     │                    │ GET /fruits         │
     │                    │ Authorization:      │
     │                    │ Bearer token        │
     │                    │────────────────────>│
     │                    │                     │
     │                    │ { data, page,       │
     │                    │   totalPages }      │
     │                    │<────────────────────│
     │                    │                     │
```

---

**Boa sorte! 🍀**

