<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryReservation;
use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\Inventory\InventoryReservationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class InventoryReservationServiceTest extends TestCase
{
    use RefreshDatabase;

    private function createSaleWithItem(
        Item $item,
        Warehouse $warehouse,
        User $user,
        string $quantity,
        string $conversion = '1.0000',
    ): array {
        $sale = Sale::query()->create([
            'sales_number' => 'SO-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'sales_date' => now()->toDateString(),
            'status' => 'draft',
            'delivery_type' => 'separate',
            'created_by' => $user->id,
        ]);

        $saleItem = SaleItem::query()->create([
            'sale_id' => $sale->id,
            'item_id' => $item->id,
            'item_number' => $item->item_number,
            'description' => $item->description,
            'uom_id' => $item->selling_uom_id,
            'quantity' => $quantity,
            'uom_conversion' => $conversion,
            'unit_price' => '10.0000',
            'discount_amount' => '0.00',
            'tax_amount' => '0.00',
            'line_total' => '10.00',
            'tax_classification' => $item->tax_classification,
        ]);

        return [$sale, $saleItem];
    }

    private function createStock(
        Item $item,
        Warehouse $warehouse,
        string $quantity,
    ): InventoryStock {
        return InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => $quantity,
        ]);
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

    public function test_it_reserves_the_full_requested_quantity_when_stock_is_sufficient(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000',
        );

        $stock = $this->createStock(
            $item,
            $warehouse,
            '10.0000',
        );

        $result = app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id, $user->id);

        $reservation = InventoryReservation::query()
            ->where('sale_item_id', $saleItem->id)
            ->firstOrFail();

        $this->assertSame('5.0000', $reservation->quantity);
        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->status
        );

        $this->assertSame(
            '5.0000',
            $result['items'][0]['total_reserved']
        );

        $this->assertSame(
            '0.0000',
            $result['items'][0]['unreserved_quantity']
        );

        // Reservation must not deduct physical stock.
        $this->assertSame(
            '10.0000',
            $stock->fresh()->quantity
        );

        $this->assertDatabaseCount('inventory_reservations', 1);
    }

    public function test_it_partially_reserves_when_stock_is_insufficient(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '10.0000',
        );

        $stock = $this->createStock(
            $item,
            $warehouse,
            '6.0000',
        );

        $result = app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id, $user->id);

        $reservation = InventoryReservation::query()
            ->where('sale_item_id', $saleItem->id)
            ->firstOrFail();

        $this->assertSame('6.0000', $reservation->quantity);

        $this->assertSame(
            '6.0000',
            $result['items'][0]['total_reserved']
        );

        $this->assertSame(
            '4.0000',
            $result['items'][0]['unreserved_quantity']
        );

        // Physical stock remains unchanged.
        $this->assertSame(
            '6.0000',
            $stock->fresh()->quantity
        );
    }

    public function test_it_converts_sales_quantity_into_base_selling_uom(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '3.0000',
            '24.0000',
        );

        $stock = $this->createStock(
            $item,
            $warehouse,
            '100.0000',
        );

        $result = app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id, $user->id);

        $reservation = InventoryReservation::query()
            ->where('sale_item_id', $saleItem->id)
            ->firstOrFail();

        // 3 selected UOM x 24 base units = 72 base units.
        $this->assertSame('72.0000', $reservation->quantity);

        $this->assertSame(
            $item->selling_uom_id,
            $reservation->base_uom_id
        );

        $this->assertSame(
            '72.0000',
            $result['items'][0]['requested_quantity']
        );

        $this->assertSame(
            '100.0000',
            $stock->fresh()->quantity
        );
    }

    public function test_it_prevents_two_draft_sales_from_reserving_the_same_stock(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$firstSale] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '7.0000',
        );

        [$secondSale] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '7.0000',
        );

        $this->createStock(
            $item,
            $warehouse,
            '10.0000',
        );

        $service = app(InventoryReservationService::class);

        $firstResult = $service->reserveDraftSale($firstSale->id);
        $secondResult = $service->reserveDraftSale($secondSale->id);

        $this->assertSame(
            '7.0000',
            $firstResult['items'][0]['total_reserved']
        );

        $this->assertSame(
            '3.0000',
            $secondResult['items'][0]['total_reserved']
        );

        $this->assertSame(
            '4.0000',
            $secondResult['items'][0]['unreserved_quantity']
        );

        $totalReserved = InventoryReservation::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->whereIn(
                'status',
                InventoryReservation::STOCK_COMMITMENT_STATUSES
            )
            ->sum('quantity');

        $this->assertEquals(10, (float) $totalReserved);
    }

    public function test_it_reserves_only_the_remaining_quantity_after_replenishment(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '8.0000',
        );

        $stock = $this->createStock(
            $item,
            $warehouse,
            '5.0000',
        );

        $service = app(InventoryReservationService::class);

        // First attempt reserves 5 units.
        $firstResult = $service->reserveDraftSale($sale->id);

        $this->assertSame(
            '5.0000',
            $firstResult['items'][0]['newly_reserved']
        );

        // Replenishment increases physical stock to 8.
        $stock->update([
            'quantity' => '8.0000',
        ]);

        // Second attempt should reserve only the remaining 3 units.
        $secondResult = $service->reserveDraftSale($sale->id);

        $this->assertSame(
            '5.0000',
            $secondResult['items'][0]['previously_reserved']
        );

        $this->assertSame(
            '3.0000',
            $secondResult['items'][0]['newly_reserved']
        );

        $this->assertSame(
            '8.0000',
            $secondResult['items'][0]['total_reserved']
        );

        $this->assertSame(
            '0.0000',
            $secondResult['items'][0]['unreserved_quantity']
        );

        // Append-only reservation history: two allocation records.
        $this->assertDatabaseCount('inventory_reservations', 2);

        // Still no physical stock deduction.
        $this->assertSame(
            '8.0000',
            $stock->fresh()->quantity
        );
    }

    public function test_it_releases_outstanding_draft_reservations(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '8.0000',
        );

        $stock = $this->createStock(
            $item,
            $warehouse,
            '10.0000',
        );

        $activeReservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '5.0000',
        );

        $reconciliationReservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '1.0000',
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
        );

        $releasedCount = app(InventoryReservationService::class)
            ->releaseDraftSaleReservations($sale->id);

        $this->assertSame(2, $releasedCount);

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $activeReservation->fresh()->status
        );

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $reconciliationReservation->fresh()->status
        );

        $this->assertNotNull(
            $activeReservation->fresh()->released_at
        );

        // Release must not change physical stock.
        $this->assertSame(
            '10.0000',
            $stock->fresh()->quantity
        );
    }

    public function test_it_rejects_reservation_for_a_non_draft_sale(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000',
        );

        $sale->update([
            'status' => 'confirmed',
        ]);

        $this->expectException(ValidationException::class);

        app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id);
    }

    public function test_it_blocks_reservation_during_an_active_physical_inventory_count(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000',
        );

        $this->createStock(
            $item,
            $warehouse,
            '10.0000',
        );

        PhysicalInventoryCount::query()->create([
            'count_number' => 'PIC-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'status' => 'IN_PROGRESS',
            'count_date' => now(),
            'created_by' => $user->id,
        ]);

        $this->expectException(ValidationException::class);

        app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id);
    }

    public function test_it_blocks_additional_reservation_when_line_requires_reconciliation(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '8.0000',
        );

        $this->createStock(
            $item,
            $warehouse,
            '10.0000',
        );

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '3.0000',
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
        );

        try {
            app(InventoryReservationService::class)
                ->reserveDraftSale($sale->id);

            $this->fail(
                'Expected a reconciliation validation exception.'
            );
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'sale_item',
                $exception->errors()
            );
        }

        $this->assertSame(
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
            $reservation->fresh()->status
        );

        // No additional reservation should have been created.
        $this->assertDatabaseCount('inventory_reservations', 1);
    }

    public function test_it_does_not_create_reservation_when_no_stock_is_available(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000'
        );

        $this->createStock($item, $warehouse, '0.0000');

        $result = app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id, $user->id);

        $this->assertSame('0.0000', $result['items'][0]['total_reserved']);
        $this->assertSame('5.0000', $result['items'][0]['unreserved_quantity']);

        $this->assertDatabaseMissing('inventory_reservations', [
            'sale_id' => $sale->id,
        ]);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '0.0000',
        ]);
    }

    public function test_it_rejects_zero_sales_quantity(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '0.0000'
        );

        $this->createStock($item, $warehouse, '10.0000');

        try {
            app(InventoryReservationService::class)
                ->reserveDraftSale($sale->id, $user->id);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertDatabaseMissing('inventory_reservations', [
            'sale_id' => $sale->id,
        ]);
    }

    public function test_it_rejects_negative_sales_quantity(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '-2.0000'
        );

        $this->createStock($item, $warehouse, '10.0000');

        try {
            app(InventoryReservationService::class)
                ->reserveDraftSale($sale->id, $user->id);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertDatabaseMissing('inventory_reservations', [
            'sale_id' => $sale->id,
        ]);
    }

    public function test_it_rejects_zero_uom_conversion(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000',
            '0.0000'
        );

        $this->createStock($item, $warehouse, '100.0000');

        try {
            app(InventoryReservationService::class)
                ->reserveDraftSale($sale->id, $user->id);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'quantity',
                $exception->errors()
            );
        }

        $this->assertDatabaseMissing('inventory_reservations', [
            'sale_id' => $sale->id,
        ]);
    }

    public function test_it_does_not_over_reserve_when_called_repeatedly(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000'
        );

        $this->createStock($item, $warehouse, '20.0000');

        $service = app(InventoryReservationService::class);

        $firstResult = $service->reserveDraftSale(
            $sale->id,
            $user->id
        );

        $secondResult = $service->reserveDraftSale(
            $sale->id,
            $user->id
        );

        $this->assertSame(
            '5.0000',
            $firstResult['items'][0]['total_reserved']
        );

        $this->assertSame(
            '0.0000',
            $secondResult['items'][0]['newly_reserved']
        );

        $this->assertSame(
            '5.0000',
            $secondResult['items'][0]['total_reserved']
        );

        $this->assertDatabaseCount('inventory_reservations', 1);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '20.0000',
        ]);
    }

    public function test_released_reservations_no_longer_consume_available_stock(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$firstSale, $firstSaleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000'
        );

        [$secondSale, $secondSaleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000'
        );

        $this->createStock($item, $warehouse, '5.0000');

        $reservationService = app(InventoryReservationService::class);

        // First draft reserves all available stock.
        $firstResult = $reservationService->reserveDraftSale(
            $firstSale->id,
            $user->id
        );

        $this->assertSame(
            '5.0000',
            $firstResult['items'][0]['total_reserved']
        );

        // Release the first draft's reservation.
        $releasedCount = $reservationService->releaseDraftSaleReservations(
            $firstSale->id
        );

        $this->assertSame(1, $releasedCount);

        $this->assertDatabaseHas('inventory_reservations', [
            'sale_id' => $firstSale->id,
            'status' => InventoryReservation::STATUS_RELEASED,
        ]);

        // Second draft should now be able to reserve the same physical stock.
        $secondResult = $reservationService->reserveDraftSale(
            $secondSale->id,
            $user->id
        );

        $this->assertSame(
            '5.0000',
            $secondResult['items'][0]['total_reserved']
        );

        $this->assertSame(
            '0.0000',
            $secondResult['items'][0]['unreserved_quantity']
        );

        $this->assertDatabaseHas('inventory_reservations', [
            'sale_id' => $secondSale->id,
            'status' => InventoryReservation::STATUS_ACTIVE,
            'quantity' => '5.0000',
        ]);
    }


    public function test_it_skips_voided_sales_items_when_reserving_stock(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000'
        );

        $this->createStock($item, $warehouse, '10.0000');

        $saleItem->update([
            'voided_at' => now(),
            'voided_by' => $user->id,
            'void_reason' => 'Removed from draft',
        ]);

        $result = app(InventoryReservationService::class)
            ->reserveDraftSale($sale->id, $user->id);

        $this->assertSame([], $result['items']);

        $this->assertDatabaseMissing('inventory_reservations', [
            'sale_item_id' => $saleItem->id,
        ]);

        $this->assertNotNull($saleItem->fresh()->voided_at);
    }



    public function test_it_releases_reservations_for_voided_sales_items(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '8.0000'
        );

        $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '5.0000'
        );

        $saleItem->update([
            'voided_at' => now(),
            'voided_by' => $user->id,
            'void_reason' => 'Removed from draft',
        ]);

        $releasedCount = app(InventoryReservationService::class)
            ->releaseDraftSaleReservations($sale->id);

        $this->assertSame(1, $releasedCount);

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $reservation->fresh()->status
        );

        $this->assertNotNull($reservation->fresh()->released_at);

        // The reservation record must remain in the database.
        $this->assertDatabaseHas('inventory_reservations', [
            'id' => $reservation->id,
            'sale_item_id' => $saleItem->id,
            'status' => InventoryReservation::STATUS_RELEASED,
        ]);
    }


    
public function test_it_releases_only_the_selected_sales_items_reservations(): void
{
    $item = Item::factory()->create();
    $warehouse = Warehouse::factory()->create();
    $user = User::factory()->create();

    // Create the draft sale and its first sales item.
    [$sale, $firstSaleItem] = $this->createSaleWithItem(
        $item,
        $warehouse,
        $user,
        '2.0000'
    );

    // Create the second sales item under the same sale.
    $secondSaleItem = SaleItem::query()->create([
        'sale_id' => $sale->id,
        'item_id' => $item->id,
        'item_number' => $item->item_number,
        'description' => $item->description,
        'uom_id' => $item->selling_uom_id,
        'quantity' => '3.0000',
        'uom_conversion' => '1.0000',
        'unit_price' => '10.0000',
        'discount_amount' => '0.00',
        'tax_amount' => '0.00',
        'line_total' => '30.00',
        'tax_classification' => $item->tax_classification,
    ]);

    $this->createStock($item, $warehouse, '20.0000');

    // Create reservations for the first sales item.
    $firstActiveReservation = $this->createReservation(
        $sale,
        $firstSaleItem,
        $item,
        '2.0000'
    );

    $firstReconciliationReservation = $this->createReservation(
        $sale,
        $firstSaleItem,
        $item,
        '1.0000',
        InventoryReservation::STATUS_RECONCILIATION_REQUIRED
    );

    // Create a reservation for the second sales item.
    $secondReservation = $this->createReservation(
        $sale,
        $secondSaleItem,
        $item,
        '3.0000'
    );

    // Release only the first sales item's reservations.
    $releasedCount = app(InventoryReservationService::class)
        ->releaseDraftSaleItemReservations(
            $sale->id,
            $firstSaleItem->id
        );

    $this->assertSame(2, $releasedCount);

    $this->assertDatabaseHas('inventory_reservations', [
        'id' => $firstActiveReservation->id,
        'status' => InventoryReservation::STATUS_RELEASED,
    ]);

    $this->assertDatabaseHas('inventory_reservations', [
        'id' => $firstReconciliationReservation->id,
        'status' => InventoryReservation::STATUS_RELEASED,
    ]);

    // The second sales item's reservation must remain untouched.
    $this->assertDatabaseHas('inventory_reservations', [
        'id' => $secondReservation->id,
        'status' => InventoryReservation::STATUS_ACTIVE,
        'quantity' => '3.0000',
    ]);

    $this->assertDatabaseCount('inventory_reservations', 3);
}


    public function test_it_rejects_releasing_reservations_for_an_item_from_another_sale(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$firstSale, $firstSaleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '5.0000'
        );

        [$secondSale, $secondSaleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
            '3.0000'
        );

        $this->createStock($item, $warehouse, '20.0000');

        $reservation = $this->createReservation(
            $secondSale,
            $secondSaleItem,
            $item,
            '3.0000'
        );

        try {
            app(InventoryReservationService::class)
                ->releaseDraftSaleItemReservations(
                    $firstSale->id,
                    $secondSaleItem->id
                );

            $this->fail('Expected a validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'sale_item',
                $exception->errors()
            );
        }

        $this->assertDatabaseHas('inventory_reservations', [
            'id' => $reservation->id,
            'status' => InventoryReservation::STATUS_ACTIVE,
        ]);
    }


}