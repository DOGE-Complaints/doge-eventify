# Eventify API — PHP 7.1 (Laravel 5.6), nginx + php-fpm in one container.
# Used both locally (docker-compose.local.yml) and on Railway.
FROM php:7.1-fpm-buster

# Debian buster is archived
RUN sed -i 's|deb.debian.org|archive.debian.org|g; s|security.debian.org|archive.debian.org|g; /buster-updates/d' /etc/apt/sources.list \
 && apt-get update && apt-get install -y --no-install-recommends \
      nginx git unzip libpq-dev libzip-dev zlib1g-dev \
      libfreetype6-dev libjpeg62-turbo-dev libpng-dev libwebp-dev \
      jpegoptim optipng pngquant locales \
 && docker-php-ext-configure gd --with-freetype-dir=/usr --with-png-dir=/usr --with-jpeg-dir=/usr --with-webp-dir=/usr \
 && docker-php-ext-install -j"$(nproc)" gd exif pdo_pgsql pgsql zip bcmath opcache \
 && printf 'en_US.UTF-8 UTF-8\nen_GB.UTF-8 UTF-8\nru_RU.UTF-8 UTF-8\net_EE.UTF-8 UTF-8\n' > /etc/locale.gen && locale-gen \
 && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2.2 /usr/bin/composer /usr/local/bin/composer

COPY docker/php.ini /usr/local/etc/php/conf.d/zz-eventify.ini
COPY docker/www.conf /usr/local/etc/php-fpm.d/zz-www.conf
COPY docker/nginx.conf.template /etc/nginx/eventify.conf.template
COPY docker/start.sh /usr/local/bin/start.sh

WORKDIR /var/www

COPY composer.json composer.lock ./
COPY packages ./packages
# ext-imagick is only needed by spatie/pdf-to-image (PDF thumbnails), not used in demo
RUN composer install --no-interaction --no-scripts --no-autoloader --prefer-dist --ignore-platform-req=ext-imagick

COPY . ./
RUN composer dump-autoload --optimize \
 && mkdir -p public/media storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs storage/app/public storage/medialibrary/temp bootstrap/cache \
 && chown -R www-data:www-data storage bootstrap/cache public/media \
 && chmod +x /usr/local/bin/start.sh

ENV PORT=8080
EXPOSE 8080
CMD ["/usr/local/bin/start.sh"]
