FROM nginx:1.27-alpine

ARG API_BASE_URL=/api

COPY src/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN sed -i "s#__API_BASE_URL__#${API_BASE_URL}#" /usr/share/nginx/html/js/api.js

EXPOSE 80
