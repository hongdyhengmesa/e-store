FROM node:22-bookworm-slim

WORKDIR /app

# bcrypt has a native component; keep build tools available for npm ci.
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN mkdir -p uploads/products uploads/categories uploads/banners uploads/avatars public/images \
    && chmod +x /app/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["npm", "start"]
