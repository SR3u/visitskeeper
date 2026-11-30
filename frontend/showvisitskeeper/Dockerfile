# Build Stage
FROM node:24.13-alpine3.22 as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Inline a placeholder that env.sh replaces at container start-up.
ARG VITE_BACKEND_BASE_URL=MY_APP_BACKEND_BASE_URL
ENV VITE_BACKEND_BASE_URL=${VITE_BACKEND_BASE_URL}

RUN npm run build

# Production Stage
FROM nginx:stable-alpine AS production
COPY --from=build /app/build /usr/share/nginx/html
COPY env.sh /docker-entrypoint.d/env.sh
RUN chmod +x /docker-entrypoint.d/env.sh
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
