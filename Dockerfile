FROM node:18-bookworm-slim

WORKDIR /app

# bcrypt native build dependencies
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN npm install --legacy-peer-deps

COPY . .

# Build React client bundle into public/
RUN npm run build \
  && chmod +x docker-entrypoint.sh

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

ENTRYPOINT ["./docker-entrypoint.sh"]
