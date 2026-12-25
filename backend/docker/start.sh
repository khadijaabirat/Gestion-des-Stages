#!/bin/sh
set -eu
# Bootstrap only an entirely empty schema. Never reset, seed or upgrade an existing one.
php -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (Illuminate\Support\Facades\DB::select("SHOW TABLES") === []) {
    exit(Illuminate\Support\Facades\Artisan::call("migrate", ["--force" => true], new Symfony\Component\Console\Output\ConsoleOutput()));
}
echo "Existing schema detected. Use artisan migrate:status to review pending migrations.\n";
'
exec apache2-foreground
