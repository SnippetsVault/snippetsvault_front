FROM node:22 AS build

WORKDIR /var/www/html

COPY ./angular .
COPY ./.docker/staging/robots.txt ./public/robots.txt

RUN npm install
RUN npm run build:staging


FROM nginx:1.27-alpine

WORKDIR /var/www/html

COPY --from=build /var/www/html/dist/ ./dist/
COPY ./.docker/staging/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
