<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class BackupDatabaseCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'backup:database
                            {--path= : Directory to store backups in (defaults to storage/app/backups)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create a consistent SQLite backup using VACUUM INTO and prune backups older than 14 days';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $connection = config('database.default');
        $driver = config("database.connections.{$connection}.driver");
        $database = config("database.connections.{$connection}.database");

        if ($driver !== 'sqlite') {
            $this->error('Database backups are only supported for SQLite connections.');

            return self::FAILURE;
        }

        if (! is_string($database) || $database === ':memory:' || ! File::exists($database)) {
            $this->error('The SQLite database file could not be found.');

            return self::FAILURE;
        }

        $directory = $this->option('path') ?: storage_path('app/backups');
        File::ensureDirectoryExists($directory);

        $today = now()->toDateString();
        $target = rtrim($directory, '/\\').DIRECTORY_SEPARATOR."shelflife-{$today}.sqlite";
        $temporary = $target.'.tmp';

        File::delete($temporary);

        $quotedTemporary = str_replace("'", "''", $temporary);

        DB::connection($connection)->statement("VACUUM INTO '{$quotedTemporary}'");

        if (File::exists($target)) {
            File::delete($target);
        }

        File::move($temporary, $target);

        $pruned = $this->pruneOldBackups($directory);

        $this->info("Database backup written to {$target}.");
        $this->info("Pruned {$pruned} backup(s) older than 14 days.");

        return self::SUCCESS;
    }

    /**
     * Delete dated backups older than the 14-day retention window.
     */
    private function pruneOldBackups(string $directory): int
    {
        $cutoff = now()->subDays(14)->toDateString();
        $pruned = 0;

        foreach (File::glob(rtrim($directory, '/\\').'/shelflife-*.sqlite') as $path) {
            $name = basename($path);

            if (! preg_match('/^shelflife-(\d{4}-\d{2}-\d{2})\.sqlite$/', $name, $matches)) {
                continue;
            }

            if ($matches[1] < $cutoff) {
                File::delete($path);
                $pruned++;
            }
        }

        return $pruned;
    }
}
