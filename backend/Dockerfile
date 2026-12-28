FROM node:22-bookworm-slim AS vite
WORKDIR /src
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY resources ./resources
COPY vite.config.js ./
RUN VITE_REVERB_APP_KEY=nexus-local VITE_REVERB_HOST=localhost VITE_REVERB_PORT=8080 VITE_REVERB_SCHEME=http npm run build

FROM php:8.3-apache-bookworm
WORKDIR /var/www/html
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl unzip git libzip-dev libicu-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev libgmp-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j2 pdo_mysql intl gd zip gmp pcntl bcmath opcache \
    && rm -rf /var/lib/apt/lists/* \
    && a2enmod rewrite headers \
    && sed -i 's|/var/www/html|/var/www/html/public|g' /etc/apache2/sites-available/000-default.conf \
    && printf '<Directory /var/www/html/public>\nAllowOverride All\nOptions -Indexes +FollowSymLinks\n</Directory>\n' > /etc/apache2/conf-enabled/nexus.conf \
    && printf 'upload_max_filesize=12M\npost_max_size=16M\nmemory_limit=256M\nexpose_php=Off\n' > /usr/local/etc/php/conf.d/nexus.ini
COPY --from=composer:2.8 /usr/bin/composer /usr/local/bin/composer
ENV COMPOSER_ALLOW_SUPERUSER=1
COPY composer.json composer.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts --no-autoloader
COPY . .
COPY --from=vite /src/public/build public/build
RUN mkdir -p bootstrap/cache storage/framework/cache storage/framework/sessions storage/framework/views storage/logs storage/app/public \
    && composer dump-autoload --optimize --no-interaction \
    && php artisan storage:link \
    && ln -s /run/nexus/laravel.env .env \
    && chown -R www-data:www-data storage bootstrap/cache
CMD ["sh", "docker/start.sh"]
