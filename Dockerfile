# ============================================
# Stage 1: Build (compilar dependencias nativas)
# ============================================
FROM node:22-alpine AS builder

# Ferramentas para compilar sqlite3 (node-gyp)
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copiar package files primeiro para cache de camadas
COPY package.json package-lock.json* ./

# Instalar apenas dependencias de producao
RUN npm ci --omit=dev

# ============================================
# Stage 2: Producao (imagem minima)
# ============================================
FROM node:22-alpine

WORKDIR /app

# Copiar node_modules compilados do builder
COPY --from=builder /app/node_modules ./node_modules

# Copiar codigo fonte
COPY . .

# Criar diretorio de dados para SQLite
RUN mkdir -p /app/src/database/data

EXPOSE 3000

CMD ["node", "server.js"]
