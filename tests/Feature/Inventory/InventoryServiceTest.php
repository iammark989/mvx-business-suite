<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryStock;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\Warehouse;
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
}