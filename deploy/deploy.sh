#!/usr/bin/env bash
set -euo pipefail

# JUST Tours CRM — Production/Staging Deployment Script
cd "$(dirname "$0")/../backend"

php artisan down || true
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan queue:restart
php artisan up

# Supervisor / Systemd workers expected:
# - php artisan queue:work --tries=3 --backoff=10,60,300
# - * * * * * php artisan schedule:run >> /dev/null 2>&1
