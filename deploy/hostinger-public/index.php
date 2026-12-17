<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$backendRoot = __DIR__ . '/../crmtravel-app';

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = $backendRoot . '/storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require $backendRoot . '/vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once $backendRoot . '/bootstrap/app.php';

$app->handleRequest(Request::capture());
