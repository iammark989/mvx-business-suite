<?php

namespace Tests\Feature\Sales;

use App\Models\InventoryReservation;
use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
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
            'unit_price' => '100.0000',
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

        // First item: gross 200, discount 20, tax 21.60.
        $firstSaleItem->update([
            'unit_price' => '200.0000',
            'discount_amount' => '20.00',
            'taxable_amount' => '180.00',
            'tax_amount' => '21.60',
            'line_total' => '201.60',
        ]);

        // Second item: gross 100, discount 0, tax 12.
        $sale->update([
            'subtotal' => '300.00',
            'discount_amount' => '20.00',
            'tax_amount' => '33.60',
            'grand_total' => '313.60',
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

        $this->assertSame('100.00', $sale->subtotal);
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
}