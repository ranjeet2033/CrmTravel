<?php

declare(strict_types=1);

/**
 * Packages JUST Tours CRM into Hostinger-ready archives:
 * - crmtravel-public.zip  -> extract into public_html/
 * - crmtravel-backend.zip -> extract into crmtravel-app/
 */

$workspaceRoot = realpath(__DIR__ . '/..');
$backendSrc    = $workspaceRoot . DIRECTORY_SEPARATOR . 'backend';
$frontendDist  = $workspaceRoot . DIRECTORY_SEPARATOR . 'frontend' . DIRECTORY_SEPARATOR . 'frontend' . DIRECTORY_SEPARATOR . 'dist';
$bridgeSrc     = $workspaceRoot . DIRECTORY_SEPARATOR . 'deploy' . DIRECTORY_SEPARATOR . 'hostinger-public';

$stageBase = $argv[1] ?? ($workspaceRoot . DIRECTORY_SEPARATOR . '.hostinger-stage');
$outDir    = $argv[2] ?? $workspaceRoot;

if (!is_dir($frontendDist) || !is_file($frontendDist . DIRECTORY_SEPARATOR . 'index.html')) {
    fwrite(STDERR, "Frontend dist/ not found. Run `npm run build` in frontend/frontend first.\n");
    exit(1);
}

function rrmdir(string $dir): void
{
    if (!is_dir($dir)) {
        return;
    }
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST
    );
    foreach ($it as $item) {
        if ($item->isDir()) {
            rmdir($item->getPathname());
        } else {
            unlink($item->getPathname());
        }
    }
    rmdir($dir);
}

function copyTree(string $src, string $dst, array $skipTopLevelDirs = []): void
{
    if (!is_dir($dst)) {
        mkdir($dst, 0775, true);
    }
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($src, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );
    foreach ($it as $item) {
        $rel = substr($item->getPathname(), strlen($src) + 1);
        $topSegment = explode(DIRECTORY_SEPARATOR, $rel, 2)[0];
        if (in_array($topSegment, $skipTopLevelDirs, true)) {
            continue;
        }
        $target = $dst . DIRECTORY_SEPARATOR . $rel;
        if ($item->isDir()) {
            if (!is_dir($target)) {
                mkdir($target, 0775, true);
            }
        } else {
            $parent = dirname($target);
            if (!is_dir($parent)) {
                mkdir($parent, 0775, true);
            }
            copy($item->getPathname(), $target);
        }
    }
}

function zipDirectory(string $sourceDir, string $zipPath): int
{
    if (file_exists($zipPath)) {
        unlink($zipPath);
    }
    $zip = new ZipArchive();
    if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
        throw new RuntimeException("Cannot open zip archive: $zipPath");
    }

    $count = 0;
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($sourceDir, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );
    foreach ($it as $item) {
        $rel = substr($item->getPathname(), strlen($sourceDir) + 1);
        $entryName = str_replace('\\', '/', $rel);
        if ($item->isDir()) {
            $zip->addEmptyDir($entryName);
        } else {
            $zip->addFile($item->getPathname(), $entryName);
            $count++;
        }
    }
    $zip->close();
    return $count;
}

$stageBase = rtrim($stageBase, "\\/") . DIRECTORY_SEPARATOR . 'build-' . bin2hex(random_bytes(8));
if (!mkdir($stageBase, 0775, true)) {
    throw new RuntimeException("Cannot create staging directory: $stageBase");
}
register_shutdown_function('rrmdir', $stageBase);

// 1. Stage public_html (exclude dev/SSR-only .server folder)
$stagePublic = $stageBase . DIRECTORY_SEPARATOR . 'public_html';
copyTree($frontendDist, $stagePublic, ['.server']);
foreach (['favicon.ico', 'robots.txt'] as $pubFile) {
    $src = $backendSrc . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . $pubFile;
    if (is_file($src)) {
        copy($src, $stagePublic . DIRECTORY_SEPARATOR . $pubFile);
    }
}
foreach (['index.php', '.htaccess'] as $bridgeFile) {
    copy($bridgeSrc . DIRECTORY_SEPARATOR . $bridgeFile, $stagePublic . DIRECTORY_SEPARATOR . $bridgeFile);
}

// 2. Stage crmtravel-app (without dev vendor, local .env, logs, or tests)
$stageBackend = $stageBase . DIRECTORY_SEPARATOR . 'crmtravel-app';
mkdir($stageBackend, 0775, true);

foreach (['app', 'config', 'resources', 'routes', 'public'] as $dir) {
    copyTree($backendSrc . DIRECTORY_SEPARATOR . $dir, $stageBackend . DIRECTORY_SEPARATOR . $dir);
}

// Copy bootstrap (reset cache so composer post-autoload-dump generates production-only cache)
copyTree($backendSrc . DIRECTORY_SEPARATOR . 'bootstrap', $stageBackend . DIRECTORY_SEPARATOR . 'bootstrap');
foreach (['packages.php', 'services.php', 'config.php', 'routes-v7.php'] as $cacheFile) {
    $p = $stageBackend . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'cache' . DIRECTORY_SEPARATOR . $cacheFile;
    if (is_file($p)) {
        unlink($p);
    }
}

// Copy database (exclude local sqlite files)
copyTree($backendSrc . DIRECTORY_SEPARATOR . 'database', $stageBackend . DIRECTORY_SEPARATOR . 'database');
foreach (glob($stageBackend . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . '*.sqlite*') ?: [] as $sqliteFile) {
    unlink($sqliteFile);
}

// Recreate clean storage structure
$storageDirs = [
    'app/private',
    'app/public',
    'framework/cache/data',
    'framework/sessions',
    'framework/testing',
    'framework/views',
    'logs',
];
foreach ($storageDirs as $sub) {
    $dir = $stageBackend . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $sub);
    mkdir($dir, 0775, true);
    $srcIgnore = $backendSrc . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $sub) . DIRECTORY_SEPARATOR . '.gitignore';
    if (is_file($srcIgnore)) {
        copy($srcIgnore, $dir . DIRECTORY_SEPARATOR . '.gitignore');
    } else {
        file_put_contents($dir . DIRECTORY_SEPARATOR . '.gitignore', "*\n!.gitignore\n");
    }
}

foreach (['artisan', 'composer.json', 'composer.lock', '.env.example', '.editorconfig', '.gitattributes', '.gitignore'] as $rootFile) {
    $src = $backendSrc . DIRECTORY_SEPARATOR . $rootFile;
    if (is_file($src)) {
        copy($src, $stageBackend . DIRECTORY_SEPARATOR . $rootFile);
    }
}
$hostingerEnvExample = $workspaceRoot . DIRECTORY_SEPARATOR . 'deploy' . DIRECTORY_SEPARATOR . '.env.hostinger.example';
if (is_file($hostingerEnvExample)) {
    copy($hostingerEnvExample, $stageBackend . DIRECTORY_SEPARATOR . '.env.hostinger.example');
}

// Install production-only Composer dependencies in staged backend
$cmd = sprintf(
    'composer install --no-dev --optimize-autoloader --no-interaction --working-dir=%s 2>&1',
    escapeshellarg($stageBackend)
);
echo "Running: $cmd\n";
passthru($cmd, $exitCode);
if ($exitCode !== 0) {
    fwrite(STDERR, "composer install --no-dev failed in staged directory.\n");
    exit($exitCode);
}

// Build archives
$publicZip  = rtrim($outDir, "\\/") . DIRECTORY_SEPARATOR . 'crmtravel-public.zip';
$backendZip = rtrim($outDir, "\\/") . DIRECTORY_SEPARATOR . 'crmtravel-backend.zip';

$pubCount = zipDirectory($stagePublic, $publicZip);
$bakCount = zipDirectory($stageBackend, $backendZip);

echo sprintf("Built %s (%d files, %.2f KB)\n", $publicZip, $pubCount, filesize($publicZip) / 1024);
echo sprintf("Built %s (%d files, %.2f MB)\n", $backendZip, $bakCount, filesize($backendZip) / (1024 * 1024));
