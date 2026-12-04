# Usa uma imagem oficial do Node.js, com a versão desejada (Alpine para meno tamanho)
## Stage 1: Install deps
FROM node:26.13.1-alpine AS deps
WORKDIR /api

# Instala as deps primeiro para cache
COPY package.json package-lock.json ./
RUN npm ci

## Stage 2: Build api
# Copia as deps instaladas e o código fonte para dentro do workdir
FROM node:26.13.1-alpine AS build
WORKDIR /api

COPY --from=deps /api/node_modules ./node_modules
COPY . .

# Compila o código typescript para javascript
RUN npm run build

## Stage 3: Production runtime deps
# Instala as deps de "production", deps que necessarias somente para o runtime omitindo devDependencies
FROM node:26.13.1-alpine AS runtime-deps
WORKDIR /api

# Instala as depencias de prod omitindo as deps de desenvolvimento
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

## Stage 4: Final Image
# Gera a imagem final enxuta
FROM node:26.13.1-alpine AS runtime
WORKDIR /api

# Copia os arquivos do step anterior adicionando proprietario node "--chown=node:node"
COPY --from=runtime-deps --chown=node:node /api/node_modules ./node_modules
COPY --from=build --chown=node:node /api/dist ./dist
COPY --chown=node:node package.json ./

# Executa sem root
USER node

# Expoe a porta que a api roda
EXPOSE 3001

# Executa a aplicação
CMD ["node", "dist/infra/http/nestjs/src/main"]
