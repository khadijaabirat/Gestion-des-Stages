<?php

declare(strict_types=1);

// The two volumes have different readers. The API never mounts MySQL's root password.
function secret(string $name): string
{
    $path = '/run/database-keys/'.$name;
    if (!is_file($path)) {
        file_put_contents($path.'.new', bin2hex(random_bytes(32)), LOCK_EX);
        rename($path.'.new', $path);
        chmod($path, 0444);
    }
    $value = trim(file_get_contents($path));
    if (strlen($value) !== 64) {
        throw new RuntimeException("Invalid database key file: $name");
    }
    return $value;
}

secret('root');
$password = secret('user');
$path = '/run/nexus/laravel.env';
if (!file_exists($path)) {
    $env = file_get_contents('.env.example');
    foreach ([
        'APP_KEY' => 'base64:'.base64_encode(random_bytes(32)),
        'REVERB_APP_SECRET' => bin2hex(random_bytes(32)),
        'DB_PASSWORD' => $password,
    ] as $name => $value) {
        $env = preg_replace('/^'.$name.'=\s*$/m', $name.'='.$value, $env, -1, $count);
        if ($count !== 1) {
            throw new RuntimeException("Missing or duplicate $name in template");
        }
    }
    file_put_contents($path.'.new', $env, LOCK_EX);
    chown($path.'.new', 'www-data');
    chmod($path.'.new', 0400);
    rename($path.'.new', $path);
}

foreach (['app', 'app/public', 'app/private', 'logs', 'framework', 'framework/cache', 'framework/cache/data', 'framework/views', 'framework/sessions'] as $dir) {
    $dir = 'storage/'.$dir;
    if (!is_dir($dir) && !mkdir($dir, 0775, true)) {
        throw new RuntimeException("Cannot create $dir");
    }
    chown($dir, 'www-data');
}
