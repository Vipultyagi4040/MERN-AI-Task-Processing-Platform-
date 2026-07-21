FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.27-alpine
RUN addgroup -S app && adduser -S app -G app && mkdir -p /var/cache/nginx /var/run /usr/share/nginx/html && chown -R app:app /var/cache/nginx /var/run /usr/share/nginx/html /etc/nginx/conf.d
COPY --from=build --chown=app:app /app/dist /usr/share/nginx/html
COPY --chown=app:app nginx.conf /etc/nginx/conf.d/default.conf
USER app
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
