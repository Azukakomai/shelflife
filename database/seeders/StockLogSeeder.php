<?php

namespace Database\Seeders;

use App\Actions\RecordStockMovement;
use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Database\Seeder;

class StockLogSeeder extends Seeder
{
    /**
     * Seed 30 realistic stock logs through the stock movement action so
     * product stock and log history stay consistent.
     */
    public function run(): void
    {
        if (StockLog::query()->exists()) {
            return;
        }

        $recordStockMovement = app(RecordStockMovement::class);
        $user = User::query()->orderBy('id')->firstOrFail();
        $products = Product::query()->get()->keyBy('sku');

        $openingStock = [
            'BEV-001' => 24, 'BEV-002' => 40, 'BEV-003' => 12, 'BEV-004' => 36, 'BEV-005' => 30,
            'SNK-001' => 60, 'SNK-002' => 35, 'SNK-003' => 18, 'SNK-004' => 14, 'SNK-005' => 22,
            'OFF-001' => 45, 'OFF-002' => 25, 'OFF-003' => 50, 'OFF-004' => 10, 'OFF-005' => 20,
        ];

        // 15 opening stock logs, all recorded 30 days ago in the morning.
        $openingStart = now()->subDays(30)->setTime(8, 0);
        $index = 0;

        foreach ($openingStock as $sku => $quantity) {
            $recordStockMovement->handle(
                product: $products[$sku],
                type: StockLog::TYPE_IN,
                quantity: $quantity,
                user: $user,
                notes: 'Opening stock',
                occurredAt: $openingStart->copy()->addMinutes($index * 9),
            );

            $index++;
        }

        // 15 later movements ending with a handful of products at or below min stock.
        $movements = [
            [24, '09:15', 'BEV-001', StockLog::TYPE_OUT, 15, 'Counter sales'],
            [23, '10:40', 'BEV-002', StockLog::TYPE_OUT, 20, 'Wholesale order #1042'],
            [22, '09:05', 'BEV-003', StockLog::TYPE_OUT, 6, 'Counter sales'],
            [21, '14:30', 'BEV-004', StockLog::TYPE_OUT, 12, 'Counter sales'],
            [20, '11:20', 'SNK-001', StockLog::TYPE_OUT, 30, 'Bulk order - office pantry'],
            [19, '16:05', 'BEV-005', StockLog::TYPE_OUT, 18, 'Counter sales'],
            [17, '13:45', 'SNK-002', StockLog::TYPE_OUT, 15, 'Counter sales'],
            [15, '08:50', 'BEV-002', StockLog::TYPE_IN, 24, 'Restock delivery (PO-2041)'],
            [13, '10:10', 'OFF-001', StockLog::TYPE_OUT, 20, 'Office supply order'],
            [11, '15:25', 'BEV-001', StockLog::TYPE_OUT, 6, 'Counter sales'],
            [9, '12:00', 'SNK-001', StockLog::TYPE_OUT, 22, 'Bulk order - staff cafe'],
            [7, '09:35', 'BEV-003', StockLog::TYPE_OUT, 4, 'Counter sales'],
            [5, '11:50', 'OFF-003', StockLog::TYPE_OUT, 38, 'Office supply order'],
            [3, '14:15', 'SNK-005', StockLog::TYPE_OUT, 12, 'Counter sales'],
            [1, '08:30', 'OFF-005', StockLog::TYPE_IN, 10, 'Restock delivery (PO-2049)'],
        ];

        foreach ($movements as [$daysAgo, $time, $sku, $type, $quantity, $notes]) {
            [$hour, $minute] = array_map('intval', explode(':', $time));

            $recordStockMovement->handle(
                product: $products[$sku],
                type: $type,
                quantity: $quantity,
                user: $user,
                notes: $notes,
                occurredAt: now()->subDays($daysAgo)->setTime($hour, $minute),
            );
        }
    }
}
