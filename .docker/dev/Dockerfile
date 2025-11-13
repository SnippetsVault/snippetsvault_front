FROM node:22

RUN apt-get update

WORKDIR /var/www/html/snippetsvault_front
COPY angular/package.json ./

RUN rm -f package-lock.json && npm install --legacy-peer-deps
RUN npm install -D tailwindcss postcss autoprefixer flowbite --legacy-peer-deps
RUN npm install -g @angular/cli

EXPOSE 4200