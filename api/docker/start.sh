#!/bin/sh
set -e
cd /var/www
PORT="${PORT:-8080}"
sed "s/__PORT__/${PORT}/" /etc/nginx/eventify.conf.template > /etc/nginx/sites-enabled/default
php artisan package:discover --ansi || true
php artisan storage:link 2>/dev/null || true
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
  php artisan migrate --force
fi
# Demo placeholder images live on the (ephemeral) container disk: recreate them on start
if [ "${DEMO_MEDIA:-false}" = "true" ]; then
  php artisan db:seed --class=DemoMediaSeeder --force || true
  chown -R www-data:www-data public/media || true
fi
php-fpm -D
exec nginx -g 'daemon off;'
