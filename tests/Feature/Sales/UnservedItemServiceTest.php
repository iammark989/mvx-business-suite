<?php

namespace Tests\Feature\Sales;

use App\Models\InventoryStock;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\UnservedItem;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\UnservedItemService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class UnservedItemServiceTest extends TestCase
{
    use RefreshDatabase;

    private UnservedItemService $unservedItemService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unservedItemService = app(UnservedItemService::class);
    }

    private function createUnservedItem(
        Item $item,
        Warehouse $warehouse,
        User $user,
        string $requested = '5.0000',
        string $served = '2.0000',
        string $unserved = '3.0000',
    ): array {
        $sale = Sale::query()->create([
            'sales_number' => 'SO-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'sales_date' => now()->toDateString(),
            'status' => 'confirmed',
            'delivery_type' => 'separate',
            'created_by' => $user->id,
            'subtotal' => '500.00',
            'discount_amount' => '0.00',
            'tax_amount' => '60.00',
            'grand_total' => '560.00',
        ]);

        $saleItem = SaleItem::query()->create([
            'sale_id' => $sale->id,
            'item_id' => $item->id,
            'item_number' => $item->item_number,
            'description' => $item->description,
            'uom_id' => $item->selling_uom_id,
            'quantity' => $requested,
            'uom_conversion' => '1.0000',
            'unit_price' => '100.0000',
            'discount_amount' => '0.00',
            'tax_configuration_id' => null,
            'tax_classification' => $item->tax_classification,
            'tax_rate' => '12.0000',
            'taxable_amount' => '500.00',
            'tax_amount' => '60.00',
            'line_total' => '560.00',
            'fulfilled_quantity' => $served,
        ]);

        $unservedItem = UnservedItem::query()->create([
            'sale_id' => $sale->id,
            'sale_item_id' => $saleItem->id,
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'base_uom_id' => $item->selling_uom_id,
            'requested_quantity' => $requested,
            'served_quantity' => $served,
            'unserved_quantity' => $unserved,
            'reason_code' => 'stock_shortage',
            'status' => UnservedItem::STATUS_OPEN,
            'created_by' => $user->id,
        ]);

        return [$sale, $saleItem, $unservedItem];
    }

    private function createStock(
        Item $item,
        Warehouse $warehouse,
        string $quantity = '10.0000',
        string $averageCost = '10.0000',
    ): InventoryStock {
        return InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => $quantity,
            'average_cost' => $averageCost,
            'inventory_value' => bcmul($quantity, $averageCost, 4),
        ]);
    }

    public function test_it_partially_fulfills_an_open_unserved_item(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse);

        $result = $this->unservedItemService->fulfill(
            $unservedItem->id,
            '1.0000',
            $user,
        );

        $this->assertSame('3.0000', $result->served_quantity);
        $this->assertSame('2.0000', $result->unserved_quantity);
        $this->assertSame(
            UnservedItem::STATUS_OPEN,
            $result->status
        );

        $this->assertNull($result->resolved_by);
        $this->assertNull($result->resolved_at);

        // Physical inventory is deducted exactly once.
        $this->assertSame('9.0000', $stock->fresh()->quantity);

        $this->assertDatabaseCount('inventory_transactions', 1);

        $transaction = InventoryTransaction::query()->firstOrFail();

        $this->assertSame('SALE', $transaction->transaction_type);
        $this->assertSame('1.0000', $transaction->quantity_out);
        $this->assertSame('10.0000', $transaction->unit_cost);
        $this->assertSame(
            'UNSERVED-' . $unservedItem->id,
            $transaction->reference_number
        );

        $this->assertSame(
            '3.0000',
            $saleItem->fresh()->fulfilled_quantity
        );
    }

    public function test_it_resolves_an_unserved_item_when_fully_fulfilled(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse);

        $result = $this->unservedItemService->fulfill(
            $unservedItem->id,
            '3.0000',
            $user,
        );

        $this->assertSame('5.0000', $result->served_quantity);
        $this->assertSame('0.0000', $result->unserved_quantity);

        $this->assertSame(
            UnservedItem::STATUS_RESOLVED,
            $result->status
        );

        $this->assertSame($user->id, $result->resolved_by);
        $this->assertNotNull($result->resolved_at);

        $this->assertSame('7.0000', $stock->fresh()->quantity);

        $this->assertDatabaseCount('inventory_transactions', 1);

        $this->assertSame(
            '5.0000',
            $saleItem->fresh()->fulfilled_quantity
        );
    }

    public function test_it_rejects_fulfillment_exceeding_outstanding_quantity(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse);

        try {
            $this->unservedItemService->fulfill(
                $unservedItem->id,
                '4.0000',
                $user,
            );

            $this->fail('Expected excessive fulfillment quantity to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertSame('2.0000', $unservedItem->fresh()->served_quantity);
        $this->assertSame('3.0000', $unservedItem->fresh()->unserved_quantity);
        $this->assertSame('10.0000', $stock->fresh()->quantity);

        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_fulfillment_for_a_non_open_unserved_item(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $unservedItem->update([
            'status' => UnservedItem::STATUS_CANCELLED,
        ]);

        $stock = $this->createStock($item, $warehouse);

        try {
            $this->unservedItemService->fulfill(
                $unservedItem->id,
                '1.0000',
                $user,
            );

            $this->fail('Expected non-open unserved item to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'status',
                $exception->errors()
            );
        }

        $this->assertSame('10.0000', $stock->fresh()->quantity);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rolls_back_fulfillment_when_an_active_inventory_count_blocks_movement(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse);

        PhysicalInventoryCount::query()->create([
            'count_number' => 'PIC-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'status' => 'IN_PROGRESS',
            'count_date' => now(),
            'created_by' => $user->id,
        ]);

        try {
            $this->unservedItemService->fulfill(
                $unservedItem->id,
                '1.0000',
                $user,
            );

            $this->fail('Expected active inventory count to block fulfillment.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'warehouse',
                $exception->errors()
            );
        }

        // The outer transaction must roll back all fulfillment updates.
        $this->assertSame('2.0000', $unservedItem->fresh()->served_quantity);
        $this->assertSame('3.0000', $unservedItem->fresh()->unserved_quantity);
        $this->assertSame(
            UnservedItem::STATUS_OPEN,
            $unservedItem->fresh()->status
        );

        $this->assertSame('10.0000', $stock->fresh()->quantity);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_converts_additional_base_quantity_to_the_original_sales_uom(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
            requested: '5.0000',
            served: '2.0000',
            unserved: '3.0000',
        );

        // One selected sales UOM represents 24 base selling UOM units.
        $saleItem->update([
            'quantity' => '5.0000',
            'uom_conversion' => '24.0000',
            'fulfilled_quantity' => '2.0000',
        ]);

        $this->createStock(
            $item,
            $warehouse,
            '100.0000',
        );

        // Three base units represent 0.1250 of the selected sales UOM.
        $result = $this->unservedItemService->fulfill(
            $unservedItem->id,
            '3.0000',
            $user,
        );

        $this->assertSame('5.0000', $result->served_quantity);
        $this->assertSame('0.0000', $result->unserved_quantity);

        $this->assertSame(
            '2.1250',
            $saleItem->fresh()->fulfilled_quantity
        );

        $this->assertSame(
            UnservedItem::STATUS_RESOLVED,
            $result->status
        );
    }
}