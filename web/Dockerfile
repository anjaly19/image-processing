FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG API_URL=http://api:4000
RUN npm run build
USER node
CMD ["npm","start"]
