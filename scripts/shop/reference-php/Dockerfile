FROM composer:2 AS packages
WORKDIR /app
COPY composer.json ./
COPY src src
RUN composer install --no-dev --optimize-autoloader --no-interaction

# FrankenPHP is a web server with PHP inside. It answers many people at once, "php -S" is only for your PC.
FROM dunglas/frankenphp:1-php8.4
WORKDIR /app
COPY products.json ./
COPY src src
COPY public public
COPY --from=packages /app/vendor vendor
RUN mkdir /shop-data && chown -R www-data /shop-data /data/caddy /config/caddy
USER www-data
ENV SERVER_NAME=:8000 SHOP_DB=/shop-data/shop.db
EXPOSE 8000
CMD ["frankenphp", "run", "--config", "/etc/caddy/Caddyfile"]
