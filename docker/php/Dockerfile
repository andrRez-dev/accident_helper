FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
    git \
    curl \
    libpq-dev \
    libzip-dev \
    icu-dev \
    libxml2-dev \
    oniguruma-dev \
    && docker-php-ext-install pdo pdo_pgsql pgsql zip intl opcache xml dom mbstring

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
