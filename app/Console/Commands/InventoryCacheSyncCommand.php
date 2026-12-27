<?php

namespace App\Console\Commands;

use App\Support\InventoryCache;
use Illuminate\Console\Command;

class InventoryCacheSyncCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'inventory:cache-sync
                            {--warm : Rebuild and warm the cache entries after invalidating them}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Invalidate and optionally warm the inventory caches';

    /**
     * Execute the console command.
     */
    public function handle(InventoryCache $cache): int
    {
        $warm = (bool) $this->option('warm');

        $cache->resync($warm);

        $this->info($warm
            ? 'Inventory cache invalidated and warmed.'
            : 'Inventory cache invalidated.');

        return self::SUCCESS;
    }
}
