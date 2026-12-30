<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class DatabaseBackupTest extends TestCase
{
    private string $workspace;

    protected function setUp(): void
    {
        parent::setUp();

        $this->workspace = sys_get_temp_dir().DIRECTORY_SEPARATOR.'shelflife-backup-test-'.bin2hex(random_bytes(6));
        File::ensureDirectoryExists($this->workspace);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->workspace);

        parent::tearDown();
    }

    public function test_backup_command_creates_a_sqlite_snapshot_and_prunes_old_backups(): void
    {
        $this->travelTo('2026-12-28 12:00:00');

        $source = $this->workspace.DIRECTORY_SEPARATOR.'source.sqlite';
        $pdo = new \PDO('sqlite:'.$source);
        $pdo->exec('CREATE TABLE items (name TEXT NOT NULL)');
        $pdo->exec("INSERT INTO items (name) VALUES ('Espresso Beans')");
        $pdo = null;

        config(['database.connections.sqlite.database' => $source]);
        DB::purge('sqlite');

        $backups = $this->workspace.DIRECTORY_SEPARATOR.'backups';
        File::ensureDirectoryExists($backups);

        // 14 days old is still within the retention window and must be kept.
        File::put($backups.DIRECTORY_SEPARATOR.'shelflife-2026-12-14.sqlite', 'keep');
        // 15 days old is outside the retention window and must be pruned.
        File::put($backups.DIRECTORY_SEPARATOR.'shelflife-2026-12-13.sqlite', 'delete');

        $this->artisan('backup:database', ['--path' => $backups])
            ->expectsOutput('Pruned 1 backup(s) older than 14 days.')
            ->assertSuccessful();

        $target = $backups.DIRECTORY_SEPARATOR.'shelflife-2026-12-28.sqlite';

        $this->assertFileExists($target);
        $this->assertFileExists($backups.DIRECTORY_SEPARATOR.'shelflife-2026-12-14.sqlite');
        $this->assertFileDoesNotExist($backups.DIRECTORY_SEPARATOR.'shelflife-2026-12-13.sqlite');
        $this->assertFileDoesNotExist($target.'.tmp');

        $backup = new \PDO('sqlite:'.$target);
        $this->assertSame('Espresso Beans', $backup->query('SELECT name FROM items')->fetchColumn());
        $backup = null;

        // Re-running on the same day replaces the backup cleanly.
        $this->artisan('backup:database', ['--path' => $backups])->assertSuccessful();
        $this->assertFileExists($target);
    }
}
