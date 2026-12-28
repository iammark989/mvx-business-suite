<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryStock;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\Warehouse;
use App\Models\PhysicalInventoryCount;
use App\Models\InventoryReservation;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\UnservedItem;
use App\Models\User;
use App\Services\InventoryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class InventoryServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_records_an_inbound_inventory_movement(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $transaction = app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'OPENING',
            direction: 'IN',
            quantity: '10.5000',
            unitCost: '10.0000',
            remarks: 'Initial inventory',
        );

        $stock = InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->firstOrFail();

        $this->assertSame('10.5000', $stock->quantity);

        $this->assertSame('OPENING', $transaction->transaction_type);
        $this->assertSame('10.5000', $transaction->quantity_in);
        $this->assertSame('0.0000', $transaction->quantity_out);
        $this->assertSame('10.5000', $transaction->balance_after);

        $this->assertDatabaseCount('inventory_transactions', 1);
    }

    public function test_it_records_an_outbound_inventory_movement(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $inventoryService = app(InventoryService::class);

        // Establish an opening stock of 10 units.
        $inventoryService->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'OPENING',
            direction: 'IN',
            quantity: '10.0000',
            unitCost: '10.0000',
        );

        // Deduct 2.5 units through a regular outbound movement.
        $transaction = $inventoryService->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'TRANSFER_OUT',
            direction: 'OUT',
            quantity: '2.5000',
            remarks: 'Inventory transfer',
        );

        $stock = InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->firstOrFail();

        $this->assertSame('7.5000', $stock->quantity);

        $this->assertSame('TRANSFER_OUT', $transaction->transaction_type);
        $this->assertSame('0.0000', $transaction->quantity_in);
        $this->assertSame('2.5000', $transaction->quantity_out);
        $this->assertSame('7.5000', $transaction->balance_after);

        $this->assertDatabaseCount('inventory_transactions', 2);
    }

    public function test_it_rejects_generic_sale_inventory_movements(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'SALE',
                direction: 'OUT',
                quantity: '2.5000',
            );

            $this->fail('Expected a sales movement validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'transaction_type',
                $exception->errors()
            );
        }

        // A rejected sale movement must not create or modify inventory.
        $this->assertDatabaseCount('inventory_stocks', 0);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_prevents_outbound_movement_when_stock_is_insufficient(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $inventoryService = app(InventoryService::class);

        // Establish an opening stock of 5 units.
        $inventoryService->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'OPENING',
            direction: 'IN',
            quantity: '5.0000',
            unitCost: '10.0000',
        );

        // Attempt to deduct more than the available stock.
        try {
            $inventoryService->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'TRANSFER_OUT',
                direction: 'OUT',
                quantity: '8.0000',
            );

            $this->fail('Expected an insufficient stock validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $stock = InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->firstOrFail();

        // Stock must remain unchanged.
        $this->assertSame('5.0000', $stock->quantity);

        // Only the opening transaction should exist.
        $this->assertDatabaseCount('inventory_transactions', 1);
    }

    public function test_it_rejects_a_movement_with_an_incorrect_direction(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'OPENING',
                direction: 'OUT',
                quantity: '5.0000',
            );

            $this->fail('Expected a direction validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'direction',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('inventory_stocks', 0);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_an_invalid_transaction_type(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'INVALID_TYPE',
                direction: 'IN',
                quantity: '5.0000',
            );

            $this->fail('Expected a transaction type validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'transaction_type',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('inventory_stocks', 0);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_a_zero_quantity_movement(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'OPENING',
                direction: 'IN',
                quantity: '0.0000',
            );

            $this->fail('Expected a quantity validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('inventory_stocks', 0);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_a_negative_quantity_movement(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'OPENING',
                direction: 'IN',
                quantity: '-5.0000',
            );

            $this->fail('Expected a quantity validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('inventory_stocks', 0);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_quantities_with_more_than_four_decimal_places(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'OPENING',
                direction: 'IN',
                quantity: '1.12345',
            );

            $this->fail('Expected a quantity precision validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('inventory_stocks', 0);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_accepts_quantities_with_four_decimal_places(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $transaction = app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'OPENING',
            direction: 'IN',
            quantity: '1.1234',
            unitCost: '10.0000',
        );

        $stock = InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->firstOrFail();

        $this->assertSame('1.1234', $stock->quantity);
        $this->assertSame('1.1234', $transaction->quantity_in);
        $this->assertSame('1.1234', $transaction->balance_after);

        $this->assertDatabaseCount('inventory_transactions', 1);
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


    public function test_it_records_an_additional_unserved_sale_movement(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, , $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock(
            $item,
            $warehouse,
            '10.0000',
            '12.5000',
        );

        // The original reservation has already been consumed.
        $reservation = $this->createReservation(
            $unservedItem->sale,
            $unservedItem->saleItem,
            $item,
            '2.0000',
            InventoryReservation::STATUS_CONSUMED,
        );

        $transaction = app(InventoryService::class)
            ->recordUnservedSaleMovement(
                $unservedItem,
                '2.0000',
                $user,
            );

        $this->assertSame('8.0000', $stock->fresh()->quantity);
        $this->assertSame('100.0000', $stock->fresh()->inventory_value);

        $this->assertSame('SALE', $transaction->transaction_type);
        $this->assertSame('UNSERVED-' . $unservedItem->id, $transaction->reference_number);
        $this->assertSame('2.0000', $transaction->quantity_out);
        $this->assertSame('0.0000', $transaction->quantity_in);
        $this->assertSame('12.5000', $transaction->unit_cost);
        $this->assertSame('25.0000', $transaction->total_cost);
        $this->assertSame('8.0000', $transaction->balance_after);

        // InventoryService must not update the unserved record itself.
        $this->assertSame('2.0000', $unservedItem->fresh()->served_quantity);
        $this->assertSame('3.0000', $unservedItem->fresh()->unserved_quantity);
        $this->assertSame(UnservedItem::STATUS_OPEN, $unservedItem->fresh()->status);

        // The original reservation remains unchanged.
        $this->assertSame(
            InventoryReservation::STATUS_CONSUMED,
            $reservation->fresh()->status
        );

        $this->assertDatabaseCount('inventory_transactions', 1);
    }

    public function test_it_rejects_unserved_fulfillment_exceeding_outstanding_quantity(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, , $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse);

        try {
            app(InventoryService::class)->recordUnservedSaleMovement(
                $unservedItem,
                '4.0000',
                $user,
            );

            $this->fail('Expected fulfillment exceeding outstanding quantity to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('quantity', $exception->errors());
        }

        $this->assertSame('10.0000', $stock->fresh()->quantity);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_protects_other_active_reservations_during_unserved_fulfillment(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '8.0000',
            InventoryReservation::STATUS_ACTIVE,
        );

        try {
            app(InventoryService::class)->recordUnservedSaleMovement(
                $unservedItem,
                '3.0000',
                $user,
            );

            $this->fail('Expected active reservations to protect committed stock.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('quantity', $exception->errors());
        }

        $this->assertSame('10.0000', $stock->fresh()->quantity);

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );

        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_protects_reconciliation_required_reservations_during_unserved_fulfillment(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem, $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '8.0000',
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
        );

        try {
            app(InventoryService::class)->recordUnservedSaleMovement(
                $unservedItem,
                '3.0000',
                $user,
            );

            $this->fail('Expected reconciliation-required reservations to protect committed stock.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('quantity', $exception->errors());
        }

        $this->assertSame('10.0000', $stock->fresh()->quantity);

        $this->assertSame(
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
            $reservation->fresh()->status
        );

        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_blocks_unserved_fulfillment_during_an_active_physical_inventory_count(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, , $unservedItem] = $this->createUnservedItem(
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
            app(InventoryService::class)->recordUnservedSaleMovement(
                $unservedItem,
                '2.0000',
                $user,
            );

            $this->fail('Expected active physical inventory count to block fulfillment.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('warehouse', $exception->errors());
        }

        $this->assertSame('10.0000', $stock->fresh()->quantity);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_zero_unserved_fulfillment_quantity(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [, , $unservedItem] = $this->createUnservedItem(
            $item,
            $warehouse,
            $user,
        );

        $stock = $this->createStock($item, $warehouse);

        try {
            app(InventoryService::class)->recordUnservedSaleMovement(
                $unservedItem,
                '0.0000',
                $user,
            );

            $this->fail('Expected zero fulfillment quantity to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('quantity', $exception->errors());
        }

        $this->assertSame('10.0000', $stock->fresh()->quantity);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }


    private function createReservation(
        Sale $sale,
        SaleItem $saleItem,
        Item $item,
        string $quantity,
        string $status = InventoryReservation::STATUS_ACTIVE,
    ): InventoryReservation {
        return InventoryReservation::query()->create([
            'sale_id' => $sale->id,
            'sale_item_id' => $saleItem->id,
            'item_id' => $item->id,
            'warehouse_id' => $sale->warehouse_id,
            'base_uom_id' => $item->selling_uom_id,
            'quantity' => $quantity,
            'status' => $status,
            'reserved_at' => now(),
        ]);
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

}