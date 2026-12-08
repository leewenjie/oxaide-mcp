FROM node:22-alpine
WORKDIR /app
COPY bridge.mjs package.json ./
ENTRYPOINT ["node", "bridge.mjs"]
