# AiqFome Backend API

Uma API REST robusta e escalavel para gerenciamento de clientes e produtos favoritos, construida com Node.js, TypeScript, Express e PostgreSQL.

## Indice

- [Visao Geral](#visao-geral)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Arquitetura](#arquitetura)
- [Funcionalidades](#funcionalidades)
- [Configuracao do Ambiente](#configuracao-do-ambiente)
- [Como Iniciar](#como-iniciar)
- [Scripts Disponiveis](#scripts-disponiveis)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Padroes e Boas Praticas](#padroes-e-boas-praticas)
- [Seguranca](#seguranca)
- [API Documentation](#api-documentation)
- [Testes](#testes)
- [Monitoramento e Logs](#monitoramento-e-logs)
- [Deploy](#deploy)
- [Contribuicao](#contribuicao)

## Visao Geral

Esta API oferece funcionalidades completas para:

- **Gerenciamento de Clientes**: CRUD completo com validacoes robustas
- **Sistema de Favoritos**: Permitir que clientes marquem produtos como favoritos
- **Integracao Externa**: Consulta ao catalogo de produtos via Fake Store API
- **Seguranca Avancada**: Autenticacao, rate limiting, sanitizacao e logging
- **Monitoramento**: Logs estruturados e metricas de performance

## Tecnologias Utilizadas

### Core

- **Node.js** - Runtime JavaScript
- **TypeScript** - Superset tipado do JavaScript
- **Express** - Framework web minimalista
- **PostgreSQL** - Banco de dados relacional

### ORM e Migrations

- **Drizzle ORM** - ORM type-safe moderno
- **Drizzle Kit** - Ferramenta de migrations

### Validacao e Schema

- **Zod** - Validacao de schemas TypeScript-first
- **Zodios** - Cliente HTTP type-safe baseado em Zod

### Seguranca

- **Helmet** - Headers de seguranca
- **CORS** - Cross-Origin Resource Sharing
- **Express Rate Limit** - Limitacao de taxa de requisicoes
- **Express Validator** - Validacao de dados de entrada

### Testes

- **Vitest** - Framework de testes rapido
- **Testcontainers** - Testes com containers Docker

### Desenvolvimento

- **ESLint** - Linter para JavaScript/TypeScript
- **Prettier** - Formatador de codigo
- **Swagger/OpenAPI** - Documentacao da API
- **Winston** - Sistema de logging estruturado
- **Sentry** - Monitoramento de erros

## Arquitetura

A aplicacao segue uma **arquitetura em camadas** com separacao clara de responsabilidades:

```
┌─────────────────────────────────────────┐
│              Controllers                │ ← HTTP Handlers
├─────────────────────────────────────────┤
│               Use Cases                 │ ← Business Logic
├─────────────────────────────────────────┤
│               Services                  │ ← Shared Business Services
├─────────────────────────────────────────┤
│               Gateway                   │ ← External API Integration
├─────────────────────────────────────────┤
│              Database                   │ ← Data Access Layer
└─────────────────────────────────────────┘
```

### Principais Camadas:

1. **Controllers** (`src/controllers/`): Manipulam requisicoes HTTP, validam entrada e retornam respostas
2. **Use Cases** (`src/features/`): Implementam logica de negocio especifica
3. **Services** (`src/services/`): Servicos reutilizaveis que podem ser compostos
4. **Gateway** (`src/gateway/`): Integracao com APIs externas
5. **Database** (`src/commons/database/`): Acesso a dados com Drizzle ORM

### Padroes Arquiteturais:

- **Clean Architecture**: Separacao em camadas com dependencias direcionadas para dentro
- **Dependency Injection**: Injecao de dependencias via Unit of Work
- **Repository Pattern**: Abstracao do acesso a dados
- **Gateway Pattern**: Isolamento de integracoes externas
- **Use Case Pattern**: Encapsulamento da logica de negocio

## Funcionalidades

### Gerenciamento de Clientes

- **CRUD Completo**: Criar, listar, buscar, atualizar e deletar clientes
- **Validacoes**: Email unico, formato correto, dados obrigatorios
- **Paginacao**: Suporte a limit/offset para listagem

### Sistema de Favoritos

- **Adicionar Favoritos**: Marcar produtos como favoritos
- **Remover Favoritos**: Desmarcar produtos favoritos
- **Listar Favoritos**: Visualizar produtos favoritos de um cliente
- **Validacao de Duplicatas**: Prevencao de favoritos duplicados
- **Produtos Dinamicos**: Integracao com catalogo externo

### Seguranca

- **Autenticacao Basic Auth**: Protecao de endpoints
- **Rate Limiting**: Protecao contra ataques de forca bruta
- **Sanitizacao**: Limpeza automatica de dados de entrada
- **Headers de Seguranca**: Helmet para protecao adicional
- **CORS**: Configuracao adequada para origens permitidas
- **Logging de Seguranca**: Deteccao de padroes suspeitos

### Monitoramento

- **Logs Estruturados**: Winston com contexto de requisicao
- **Metricas de Performance**: Tempo de resposta e status codes
- **Monitoramento de Erros**: Integracao com Sentry
- **Health Checks**: Endpoints de liveness e readiness

## Configuracao do Ambiente

### Pre-requisitos

- **Node.js**: versao 18 ou superior
- **pnpm**: gerenciador de pacotes
- **PostgreSQL**: banco de dados (pode ser via Docker)
- **Docker** (opcional): para containers

### Variaveis de Ambiente

Copie o arquivo `.env.example` para `.env.local` e configure:

```bash
# Servidor
ENV=local
PORT=3001
LOG_LEVEL=info

# Autenticacao
BASIC_AUTH_USERNAME=aiqfome
BASIC_AUTH_PASSWORD=aiqfome

# Banco de Dados
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aiqfome

# Monitoramento (opcional)
SENTRY_DSN=
SENTRY_TRACES_SAMPLE_RATE=

# Seguranca
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
API_RATE_LIMIT_MAX=60
SECURITY_IP_WHITELIST=

# APIs Externas
FAKE_STORE_BASE_URL=https://fakestoreapi.com
```

## Como Iniciar

### 1. Clonar o Repositorio

```bash
git clone <repository-url>
cd desafio-backend
```

### 2. Instalar Dependencias

```bash
pnpm install
```

### 3. Configurar Banco de Dados

#### Opcao A: Docker (Recomendado)

```bash
# Iniciar PostgreSQL via Docker
docker run --name postgres-aiqfome \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=aiqfome \
  -p 5432:5432 \
  -d postgres:15
```

#### Opcao B: PostgreSQL Local

Configure um banco PostgreSQL local e ajuste a `DATABASE_URL`.

### 4. Executar Migrations

```bash
pnpm run db:migrate
```

### 5. Iniciar o Servidor

```bash
# Desenvolvimento
pnpm run dev

# Producao
pnpm run build
pnpm start
```

A API estara disponivel em `http://localhost:3001`

## Scripts Disponiveis

### Desenvolvimento

- `pnpm run dev` - Inicia o servidor em modo desenvolvimento com hot reload
- `pnpm run build` - Compila TypeScript e resolve aliases
- `pnpm start` - Inicia o servidor compilado

### Base de Dados

- `pnpm run db:generate` - Gera migrations a partir dos schemas
- `pnpm run db:migrate` - Aplica migrations ao banco

### Qualidade de Codigo

- `pnpm run lint` - Executa ESLint com correcao automatica
- `pnpm run check:lint` - Verifica linting sem corrigir
- `pnpm run format` - Formata codigo com Prettier
- `pnpm run check:format` - Verifica formatacao sem corrigir

### Testes

- `pnpm run test` - Executa todos os testes
- `pnpm run coverage` - Executa testes com cobertura
- `pnpm run test:watch` - Executa testes em modo watch

## Estrutura do Projeto

```
src/
├── app.ts                          # Entry point da aplicacao
├── commons/                        # Codigo compartilhado
│   ├── context/                    # Context de requisicao
│   ├── database/                   # Configuracao ORM e schemas
│   │   ├── drizzle-schemas.ts     # Exportacao dos schemas
│   │   ├── aiqfome-schema.ts      # Schema personalizado
│   │   ├── clients.ts             # Tabela de clientes
│   │   └── client-favorites.ts    # Tabela de favoritos
│   ├── environment.ts             # Validacao de variaveis de ambiente
│   ├── errors/                    # Classes de erro customizadas
│   ├── infra/                     # Infraestrutura (Sentry, tunneling)
│   ├── logger.ts                  # Sistema de logging
│   ├── openapi/                   # Geracao de documentacao
│   ├── schemas.ts                 # Schemas Zod reutilizaveis
│   ├── security/                  # Middlewares de seguranca
│   │   ├── api-versioning.ts     # Versionamento da API
│   │   ├── security-config.ts    # Configuracoes (CORS, Helmet, Rate Limit)
│   │   └── security-middleware.ts # Middleware customizados
│   └── unique-constraint-error-mapping.ts # Mapeamento de erros de BD
├── controllers/                    # Controladores HTTP
│   ├── client/                    # Endpoints de clientes
│   ├── favorite/                  # Endpoints de favoritos
│   └── infra/                     # Health checks
├── features/                       # Use cases (logica de negocio)
│   ├── client/                    # Use cases de clientes
│   └── favorite/                  # Use cases de favoritos
├── gateway/                        # Integracoes externas
│   └── providers/
│       └── fake-store/            # Cliente Fake Store API
├── services/                       # Servicos compartilhados
├── utils/                         # Utilitarios
│   ├── api/                       # Utilitarios para API
│   ├── unit-of-work.ts           # Padrao Unit of Work
│   └── use-case.ts               # Helper para use cases
└── test/                          # Arquivos de teste
    ├── features/                  # Testes de use cases
    ├── gateway/                   # Testes de integracao
    ├── services/                  # Testes de servicos
    └── support/                   # Utilitarios de teste
```

## Padroes e Boas Praticas

### Codigo

- **TypeScript Strict Mode**: Maxima type safety
- **Functional Programming**: Preferencia por funcoes puras
- **Immutability**: Uso de objetos imutaveis quando possivel
- **Error Handling**: Tratamento de erros consistente e tipado

### Arquitetura

- **Single Responsibility**: Uma responsabilidade por classe/funcao
- **Dependency Inversion**: Dependencias apontam para abstracoes
- **Interface Segregation**: Interfaces pequenas e especificas
- **Open/Closed**: Aberto para extensao, fechado para modificacao

### Database

- **Migrations**: Versionamento do schema de banco
- **Transactions**: Uso de transacoes para operacoes criticas
- **Indexes**: Otimizacao de consultas frequentes
- **Constraints**: Validacao no nivel de banco

### Testes

- **Test Pyramid**: Unit > Integration > E2E
- **Given-When-Then**: Estrutura clara de testes
- **Test Isolation**: Cada teste e independente
- **Mock Strategy**: Mocks apenas para dependencias externas

### DevOps

- **Environment Parity**: Ambientes similares entre dev/prod
- **Configuration Management**: Configuracao via variaveis de ambiente
- **Health Checks**: Monitoramento da saude da aplicacao
- **Graceful Shutdown**: Finalizacao adequada da aplicacao

## Seguranca

### Medidas Implementadas:

1. **Autenticacao**

    - Basic Auth para todos os endpoints
    - Credenciais configuraveis via environment

2. **Rate Limiting**

    - 100 req/15min (desenvolvimento: 1000)
    - 60 req/min para endpoints de alta frequencia
    - 5 req/15min para endpoints de autenticacao

3. **Sanitizacao**

    - Remocao automatica de scripts maliciosos
    - Limpeza de event handlers JavaScript
    - Sanitizacao recursiva de objetos

4. **Headers de Seguranca**

    - Content Security Policy (CSP)
    - HTTP Strict Transport Security (HSTS)
    - X-Frame-Options, X-Content-Type-Options
    - Cross-Origin-Embedder-Policy

5. **Monitoramento**

    - Deteccao de padroes suspeitos
    - Log de tentativas de autenticacao
    - Alertas para requisicoes lentas

6. **Validacao**
    - Schemas Zod para entrada de dados
    - Validacao de tipos e formatos
    - Sanitizacao de queries SQL

## API Documentation

A documentacao interativa da API esta disponivel em:

- **Swagger UI**: `http://localhost:3001/api/docs`
- **OpenAPI JSON**: `http://localhost:3001/api/docs/swagger.json`

### Principais Endpoints:

#### Clientes

- `GET /api/v1/clients` - Listar clientes
- `POST /api/v1/clients` - Criar cliente
- `GET /api/v1/clients/:id` - Buscar cliente
- `PUT /api/v1/clients/:id` - Atualizar cliente
- `DELETE /api/v1/clients/:id` - Deletar cliente

#### Favoritos

- `GET /api/v1/clients/:clientId/favorites` - Listar favoritos
- `POST /api/v1/clients/:clientId/favorites` - Adicionar favorito
- `DELETE /api/v1/clients/:clientId/favorites/:productId` - Remover favorito

#### Infraestrutura

- `GET /api/v1/health/liveness` - Health check basico
- `GET /api/v1/health/readiness` - Health check completo

### Autenticacao

Todas as requisicoes requerem autenticacao Basic Auth:

```bash
curl -u aiqfome:aiqfome http://localhost:3001/api/v1/clients
```

## Testes

### Estrategia de Testes

1. **Unit Tests**: Testam funcoes e classes isoladamente
2. **Integration Tests**: Testam interacao entre componentes
3. **Database Tests**: Usam Testcontainers para isolamento

### Executando Testes

```bash
# Todos os testes
pnpm run test

# Com cobertura
pnpm run coverage

# Teste especifico
pnpm run test test/features/create-client-use-case.test.ts

# Modo watch
pnpm run test:watch
```

## Monitoramento e Logs

### Sistema de Logs

- **Estruturados**: Formato JSON para facil parsing
- **Contextualizados**: Request ID para rastreamento
- **Niveis**: debug, info, warn, error
- **Redacao**: Dados sensiveis sao automaticamente removidos

## Deploy

### Preparacao para Producao

1. **Build da Aplicacao**

    ```bash
    pnpm run build
    ```

2. **Configuracao de Environment**

    ```bash
    ENV=production
    LOG_LEVEL=warn
    # ... outras configuracoes
    ```

3. **Database Migrations**
    ```bash
    pnpm run db:migrate
    ```

### Docker

```dockerfile
# Exemplo basico
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY dist ./dist
EXPOSE 3001
CMD ["node", "dist/app.js"]
```

### Variaveis de Producao

- Usar secrets manager para credenciais
- Configurar Sentry para monitoramento
- Ajustar rate limits para trafego real
- Configurar backup automatico do banco

**Desenvolvido com dedicacao para o desafio tecnico**
