#!/bin/sh
set -e

cd /var/www/html

# 1. Создаём .env из примера, если его ещё нет
if [ ! -f .env ] && [ -f .env.example ]; then
    echo "[entrypoint] Creating .env from .env.example..."
    cp .env.example .env
fi

# 2. Устанавливаем зависимости, если папка vendor отсутствует или перекрыта volume
if [ ! -f vendor/autoload.php ]; then
    echo "[entrypoint] vendor/autoload.php not found. Running composer install..."
    composer install --no-interaction --prefer-dist --optimize-autoloader
fi

# 3. Генерируем APP_KEY, если он пуст или не задан в .env
if [ -f .env ] && ! grep -q "^APP_KEY=base64:" .env; then
    echo "[entrypoint] Generating APP_KEY..."
    php artisan key:generate --force
fi

# 4. Создаём нужные директории и выставляем права для php-fpm (www-data)
mkdir -p \
    storage/framework/sessions \
    storage/framework/views \
    storage/framework/cache/data \
    storage/logs \
    bootstrap/cache

chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

# 5. Запускаем основной процесс контейнера (php-fpm)
exec "$@"