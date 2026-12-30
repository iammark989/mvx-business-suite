<?php

namespace Tests\Feature\Sales;

use App\Models\InventoryReservation;
use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
use App\Models\InventoryTransaction;
use App\Models\UnservedItem;
use App\Models\Warehouse;
use App\Services\Sales\SalesService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class SalesServiceTest extends TestCase
{
    use RefreshDatabase;

    private SalesService $salesService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->salesService = app(SalesService::class);
    }

    private function createSaleWithItem(
        Item $item,
        Warehouse $warehouse,
        User $user,
        string $quantity = '1.0000',
        array $overrides = [],
    ): array {
        $sale = Sale::query()->create(array_merge([
            'sales_number' => 'SO-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'sales_date' => now()->toDateString(),
            'status' => 'draft',
            'delivery_type' => 'separate',
            'created_by' => $user->id,
            'subtotal' => '0.00',
            'discount_amount' => '0.00',
            'tax_amount' => '0.00',
            'grand_total' => '0.00',
        ], $overrides));

        $saleItem = SaleItem::query()->create([
            'sale_id' => $sale->id,
            'item_id' => $item->id,
            'item_number' => $item->item_number,
            'description' => $item->description,
            'uom_id' => $item->selling_uom_id,
            'quantity' => $quantity,
            'uom_conversion' => '1.0000',
            'unit_price' => '112.0000',
            'discount_amount' => '0.00',
            'tax_configuration_id' => null,
            'tax_classification' => $item->tax_classification,
            'tax_rate' => '12.0000',
            'taxable_amount' => '100.00',
            'tax_amount' => '12.00',
            'line_total' => '112.00',
            'fulfilled_quantity' => '0.0000',
        ]);

        return [$sale, $saleItem];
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
        string $quantity = '20.0000',
    ): InventoryStock {
        return InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => $quantity,
            'average_cost' => '10.0000',
            'inventory_value' => bcmul($quantity, '10.0000', 4),
        ]);
    }

    public function test_it_voids_a_draft_sales_item_and_preserves_its_history(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        $this->createStock($item, $warehouse);

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '1.0000',
        );

        $result = $this->salesService->voidDraftSaleItem(
            $sale->id,
            $saleItem->id,
            $user,
            'Customer cancelled this item.',
        );

        $this->assertSame($saleItem->id, $result->id);
        $this->assertNotNull($result->voided_at);
        $this->assertSame($user->id, $result->voided_by);
        $this->assertSame(
            'Customer cancelled this item.',
            $result->void_reason
        );

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $reservation->fresh()->status
        );

        $this->assertNotNull($reservation->fresh()->released_at);

        // The original sales item must remain in the database.
        $this->assertDatabaseHas('sales_items', [
            'id' => $saleItem->id,
            'sale_id' => $sale->id,
            'voided_by' => $user->id,
            'void_reason' => 'Customer cancelled this item.',
        ]);

        // Reservation history must also remain.
        $this->assertDatabaseHas('inventory_reservations', [
            'id' => $reservation->id,
            'sale_item_id' => $saleItem->id,
            'status' => InventoryReservation::STATUS_RELEASED,
        ]);
    }

    public function test_it_releases_only_the_selected_items_reservations_and_recalculates_totals(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $firstSaleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        $secondSaleItem = SaleItem::query()->create([
            'sale_id' => $sale->id,
            'item_id' => $item->id,
            'item_number' => $item->item_number,
            'description' => $item->description,
            'uom_id' => $item->selling_uom_id,
            'quantity' => '1.0000',
            'uom_conversion' => '1.0000',
            'unit_price' => '100.0000',
            'discount_amount' => '0.00',
            'tax_classification' => $item->tax_classification,
            'tax_rate' => '12.0000',
            'taxable_amount' => '100.00',
            'tax_amount' => '12.00',
            'line_total' => '112.00',
            'fulfilled_quantity' => '0.0000',
        ]);

        // First item: gross 200, discount 20, VAT-inclusive total 180.
        $firstSaleItem->update([
            'unit_price' => '200.0000',
            'discount_amount' => '20.00',
            'taxable_amount' => '160.71',
            'tax_amount' => '19.29',
            'line_total' => '180.00',
        ]);

        // Second item: gross 100, discount 0, tax 12.
        $sale->update([
            'subtotal' => '312.00',
            'discount_amount' => '20.00',
            'tax_amount' => '31.29',
            'grand_total' => '292.00',
        ]);

        $this->createStock($item, $warehouse);

        $firstActiveReservation = $this->createReservation(
            $sale,
            $firstSaleItem,
            $item,
            '2.0000',
        );

        $firstReconciliationReservation = $this->createReservation(
            $sale,
            $firstSaleItem,
            $item,
            '1.0000',
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
        );

        $secondReservation = $this->createReservation(
            $sale,
            $secondSaleItem,
            $item,
            '1.0000',
        );

        $this->salesService->voidDraftSaleItem(
            $sale->id,
            $firstSaleItem->id,
            $user,
            'Item removed from the order.',
        );

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $firstActiveReservation->fresh()->status
        );

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $firstReconciliationReservation->fresh()->status
        );

        // The other sales item's reservation must remain active.
        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $secondReservation->fresh()->status
        );

        // Only the second sales item contributes to the totals.
        $sale->refresh();

        $this->assertSame('112.00', $sale->subtotal);
        $this->assertSame('0.00', $sale->discount_amount);
        $this->assertSame('12.00', $sale->tax_amount);
        $this->assertSame('112.00', $sale->grand_total);
    }

    public function test_it_rejects_an_item_that_does_not_belong_to_the_sale(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$firstSale] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        [$secondSale, $secondSaleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        $this->createStock($item, $warehouse);

        $reservation = $this->createReservation(
            $secondSale,
            $secondSaleItem,
            $item,
            '1.0000',
        );

        try {
            $this->salesService->voidDraftSaleItem(
                $firstSale->id,
                $secondSaleItem->id,
                $user,
                'Invalid operation.',
            );

            $this->fail('Expected the item ownership check to fail.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'sale_item',
                $exception->errors()
            );
        }

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );

        $this->assertNull($secondSaleItem->fresh()->voided_at);
    }

    public function test_it_rejects_an_already_voided_item_and_rolls_back_reservation_release(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        $this->createStock($item, $warehouse);

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '1.0000',
        );

        $saleItem->update([
            'voided_at' => now(),
            'voided_by' => $user->id,
            'void_reason' => 'Previously voided.',
        ]);

        try {
            $this->salesService->voidDraftSaleItem(
                $sale->id,
                $saleItem->id,
                $user,
                'Attempting to void again.',
            );

            $this->fail('Expected an already-voided item to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'sale_item',
                $exception->errors()
            );
        }

        // The nested reservation release must roll back too.
        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );
    }

    public function test_it_rejects_voiding_an_item_from_a_confirmed_sale(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        $this->createStock($item, $warehouse);

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '1.0000',
        );

        $sale->update([
            'status' => 'confirmed',
        ]);

        try {
            $this->salesService->voidDraftSaleItem(
                $sale->id,
                $saleItem->id,
                $user,
                'Attempt to void confirmed item.',
            );

            $this->fail('Expected confirmed sale to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('sale', $exception->errors());
        }

        $this->assertNull($saleItem->fresh()->voided_at);

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );
    }

    public function test_it_blocks_voiding_during_an_active_physical_inventory_count(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        $this->createStock($item, $warehouse);

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '1.0000',
        );

        PhysicalInventoryCount::query()->create([
            'count_number' => 'PIC-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'status' => 'IN_PROGRESS',
            'count_date' => now(),
            'created_by' => $user->id,
        ]);

        try {
            $this->salesService->voidDraftSaleItem(
                $sale->id,
                $saleItem->id,
                $user,
                'Attempt during physical count.',
            );

            $this->fail('Expected active physical inventory count to block voiding.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('warehouse', $exception->errors());
        }

        $this->assertNull($saleItem->fresh()->voided_at);

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );
    }

    public function test_it_rejects_an_empty_void_reason(): void
    {
        $item = Item::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        [$sale, $saleItem] = $this->createSaleWithItem(
            $item,
            $warehouse,
            $user,
        );

        try {
            $this->salesService->voidDraftSaleItem(
                $sale->id,
                $saleItem->id,
                $user,
                '   ',
            );

            $this->fail('Expected an empty void reason to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'void_reason',
                $exception->errors()
            );
        }

        $this->assertNull($saleItem->fresh()->voided_at);
    }


    public function test_it_fully_fulfills_a_sale_item_and_consumes_its_reservation(): void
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

        $stock = $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '5.0000',
        );

        $this->salesService->confirmSale(
            $sale->id,
            [$saleItem->id => '5.0000'],
            $user,
        );

        $this->assertSame('confirmed', $sale->fresh()->status);
        $this->assertNotNull($sale->fresh()->confirmed_at);
        $this->assertSame($user->id, $sale->fresh()->confirmed_by);

        $this->assertSame('5.0000', $saleItem->fresh()->fulfilled_quantity);

        $this->assertSame(
            InventoryReservation::STATUS_CONSUMED,
            $reservation->fresh()->status
        );

        $this->assertSame('5.0000', $stock->fresh()->quantity);

        $this->assertDatabaseCount('inventory_transactions', 1);
        $this->assertDatabaseCount('unserved_items', 0);
    }

    public function test_it_partially_fulfills_a_sale_item_and_records_unserved_quantity(): void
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

        $stock = $this->createStock($item, $warehouse, '20.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '10.0000',
        );

        $this->salesService->confirmSale(
            $sale->id,
            [$saleItem->id => '7.0000'],
            $user,
        );

        $this->assertSame('confirmed', $sale->fresh()->status);
        $this->assertSame('7.0000', $saleItem->fresh()->fulfilled_quantity);

        // Only the fulfilled quantity is deducted.
        $this->assertSame('13.0000', $stock->fresh()->quantity);

        // The original reservation is consumed; unused reserved quantity
        // must not remain committed after confirmation.
        $this->assertSame(
            InventoryReservation::STATUS_CONSUMED,
            $reservation->fresh()->status
        );

        $unserved = UnservedItem::query()
            ->where('sale_item_id', $saleItem->id)
            ->firstOrFail();

        $this->assertSame('10.0000', $unserved->requested_quantity);
        $this->assertSame('7.0000', $unserved->served_quantity);
        $this->assertSame('3.0000', $unserved->unserved_quantity);
        $this->assertSame(UnservedItem::STATUS_OPEN, $unserved->status);
        $this->assertSame('stock_shortage', $unserved->reason_code);

        $this->assertDatabaseCount('inventory_transactions', 1);
    }

    public function test_it_allows_zero_fulfillment_and_records_the_full_quantity_as_unserved(): void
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

        $stock = $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '5.0000',
        );

        $this->salesService->confirmSale(
            $sale->id,
            [$saleItem->id => '0.0000'],
            $user,
        );

        $this->assertSame('confirmed', $sale->fresh()->status);
        $this->assertSame('0.0000', $saleItem->fresh()->fulfilled_quantity);

        // Zero fulfillment must not deduct physical stock.
        $this->assertSame('10.0000', $stock->fresh()->quantity);

        $this->assertSame(
            InventoryReservation::STATUS_RELEASED,
            $reservation->fresh()->status
        );

        $unserved = UnservedItem::query()
            ->where('sale_item_id', $saleItem->id)
            ->firstOrFail();

        $this->assertSame('5.0000', $unserved->requested_quantity);
        $this->assertSame('0.0000', $unserved->served_quantity);
        $this->assertSame('5.0000', $unserved->unserved_quantity);
        $this->assertSame('stock_shortage', $unserved->reason_code);

        $this->assertDatabaseCount('inventory_transactions', 0);
    }


    public function test_it_rejects_fulfillment_exceeding_the_active_reservation(): void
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

        $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '3.0000',
        );

        try {
            $this->salesService->confirmSale(
                $sale->id,
                [$saleItem->id => '5.0000'],
                $user,
            );

            $this->fail('Expected fulfillment exceeding reservation to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('sale_item', $exception->errors());
        }

        $this->assertSame('10.0000', InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->firstOrFail()->quantity);

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );

        $this->assertSame('draft', $sale->fresh()->status);
        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rejects_confirmation_when_a_reservation_requires_reconciliation(): void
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

        $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '5.0000',
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
        );

        try {
            $this->salesService->confirmSale(
                $sale->id,
                [$saleItem->id => '5.0000'],
                $user,
            );

            $this->fail('Expected reconciliation-required reservation to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('sale_item', $exception->errors());
        }

        $this->assertSame('draft', $sale->fresh()->status);

        $this->assertSame(
            InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
            $reservation->fresh()->status
        );

        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_blocks_sale_confirmation_during_an_active_physical_inventory_count(): void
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

        $this->createStock($item, $warehouse, '10.0000');

        $reservation = $this->createReservation(
            $sale,
            $saleItem,
            $item,
            '5.0000',
        );

        PhysicalInventoryCount::query()->create([
            'count_number' => 'PIC-' . fake()->unique()->numerify('######'),
            'warehouse_id' => $warehouse->id,
            'status' => 'IN_PROGRESS',
            'count_date' => now(),
            'created_by' => $user->id,
        ]);

        try {
            $this->salesService->confirmSale(
                $sale->id,
                [$saleItem->id => '5.0000'],
                $user,
            );

            $this->fail('Expected active physical inventory count to block confirmation.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('warehouse', $exception->errors());
        }

        $this->assertSame('draft', $sale->fresh()->status);

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $reservation->fresh()->status
        );

        $this->assertDatabaseCount('inventory_transactions', 0);
    }

    public function test_it_rolls_back_all_sale_inventory_changes_when_one_item_fails(): void
    {
        $warehouse = Warehouse::factory()->create();
        $user = User::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        [$sale, $firstSaleItem] = $this->createSaleWithItem(
            $firstItem,
            $warehouse,
            $user,
            '2.0000',
        );

        $secondSaleItem = SaleItem::query()->create([
            'sale_id' => $sale->id,
            'item_id' => $secondItem->id,
            'item_number' => $secondItem->item_number,
            'description' => $secondItem->description,
            'uom_id' => $secondItem->selling_uom_id,
            'quantity' => '5.0000',
            'uom_conversion' => '1.0000',
            'unit_price' => '100.0000',
            'discount_amount' => '0.00',
            'tax_classification' => $secondItem->tax_classification,
            'tax_rate' => '12.0000',
            'taxable_amount' => '500.00',
            'tax_amount' => '60.00',
            'line_total' => '560.00',
            'fulfilled_quantity' => '0.0000',
        ]);

        $firstStock = $this->createStock(
            $firstItem,
            $warehouse,
            '10.0000',
        );

        $secondStock = $this->createStock(
            $secondItem,
            $warehouse,
            '10.0000',
        );

        $firstReservation = $this->createReservation(
            $sale,
            $firstSaleItem,
            $firstItem,
            '2.0000',
        );

        $secondReservation = $this->createReservation(
            $sale,
            $secondSaleItem,
            $secondItem,
            '3.0000',
        );

        try {
            $this->salesService->confirmSale(
                $sale->id,
                [
                    $firstSaleItem->id => '2.0000',
                    $secondSaleItem->id => '5.0000',
                ],
                $user,
            );

            $this->fail('Expected the second item to fail reservation validation.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('sale_item', $exception->errors());
        }

        // The first item's successful deduction must also roll back.
        $this->assertSame('10.0000', $firstStock->fresh()->quantity);
        $this->assertSame('10.0000', $secondStock->fresh()->quantity);

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $firstReservation->fresh()->status
        );

        $this->assertSame(
            InventoryReservation::STATUS_ACTIVE,
            $secondReservation->fresh()->status
        );

        $this->assertSame('0.0000', $firstSaleItem->fresh()->fulfilled_quantity);
        $this->assertSame('0.0000', $secondSaleItem->fresh()->fulfilled_quantity);

        $this->assertSame('draft', $sale->fresh()->status);

        $this->assertDatabaseCount('inventory_transactions', 0);
        $this->assertDatabaseCount('unserved_items', 0);
    }


}