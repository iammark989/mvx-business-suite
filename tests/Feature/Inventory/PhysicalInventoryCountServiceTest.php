<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryTransaction;
use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\User;
use Spatie\Permission\Models\Permission;
use App\Models\Warehouse;
use App\Models\ItemPrice;
use App\Models\PriceType;
use App\Services\InventoryService;
use App\Services\PhysicalInventoryCountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class PhysicalInventoryCountServiceTest extends TestCase
{
    use RefreshDatabase;

    private PhysicalInventoryCountService $physicalInventoryCountService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->physicalInventoryCountService = app(
            PhysicalInventoryCountService::class
        );
    }

    private function grantPermission(User $user, string $permission): void
    {
        $permissionModel = Permission::findOrCreate($permission, 'web');

        $user->givePermissionTo($permissionModel);
    }

    private function validDocumentData(Warehouse $warehouse): array
    {
        return [
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
            'remarks' => 'Physical inventory count test',
        ];
    }

    public function test_it_creates_a_draft_without_changing_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->assertSame('DRAFT', $document->status);
        $this->assertNotEmpty($document->count_number);
        $this->assertSame($warehouse->id, $document->warehouse_id);
        $this->assertSame($user->id, $document->created_by);

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'status' => 'DRAFT',
            'warehouse_id' => $warehouse->id,
            'created_by' => $user->id,
        ]);

        $this->assertDatabaseCount('physical_inventory_count_items', 0);

        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ]);
    }

    public function test_it_starts_a_count_and_captures_existing_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '125.5000',
            referenceNumber: 'GR-PIC-TEST-001',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $startedDocument = $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $this->assertSame('IN_PROGRESS', $startedDocument->status);
        $this->assertSame($user->id, $startedDocument->started_by);
        $this->assertNotNull($startedDocument->started_at);

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $document->id,
            'item_id' => $item->id,
            'system_quantity' => '125.5000',
        ]);

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'status' => 'IN_PROGRESS',
            'started_by' => $user->id,
        ]);
    }

    public function test_it_includes_active_items_with_zero_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $itemWithStock = Item::factory()->create();
        $itemWithoutStock = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $itemWithStock->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '50.0000',
            referenceNumber: 'GR-PIC-TEST-002',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $document->id,
            'item_id' => $itemWithStock->id,
            'system_quantity' => '50.0000',
        ]);

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $document->id,
            'item_id' => $itemWithoutStock->id,
            'system_quantity' => '0.0000',
        ]);
    }

    public function test_it_prevents_creating_another_count_in_the_same_warehouse(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        Item::factory()->create();

        $firstDocument = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $firstDocument->id,
            $user->id,
        );

        try {
            $this->physicalInventoryCountService->createDraft(
                $this->validDocumentData($warehouse),
                $user->id,
            );

            $this->fail(
                'A second count should not be created while another count is in progress.'
            );
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'warehouse_id',
                $exception->errors()
            );
        }

        $this->assertSame('IN_PROGRESS', $firstDocument->fresh()->status);

        $this->assertDatabaseCount('physical_inventory_counts', 1);

        $this->assertDatabaseCount('physical_inventory_count_items', 1);
    }

    public function test_it_allows_counts_in_different_warehouses(): void
    {
        $user = User::factory()->create();

        $firstWarehouse = Warehouse::factory()->create();
        $secondWarehouse = Warehouse::factory()->create();

        Item::factory()->create();

        $firstDocument = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($firstWarehouse),
            $user->id,
        );

        $secondDocument = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($secondWarehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $firstDocument->id,
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $secondDocument->id,
            $user->id,
        );

        $this->assertSame('IN_PROGRESS', $firstDocument->fresh()->status);
        $this->assertSame('IN_PROGRESS', $secondDocument->fresh()->status);
    }

    public function test_it_cannot_start_a_count_that_is_not_a_draft(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        Item::factory()->create();

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        try {
            $this->physicalInventoryCountService->startCount(
                $document->id,
                $user->id,
            );

            $this->fail(
                'Expected an already started count to be rejected.'
            );
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertSame('IN_PROGRESS', $document->fresh()->status);
    }

    public function test_it_blocks_inventory_movements_when_count_is_in_progress(): void
    {
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => 100,
        ]);

        $count = app(PhysicalInventoryCountService::class)->createDraft([
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
        ]);

        app(PhysicalInventoryCountService::class)->startCount($count->id);

        try {
            app(InventoryService::class)->recordMovement(
                itemId: $item->id,
                warehouseId: $warehouse->id,
                transactionType: 'RECEIPT',
                direction: 'IN',
                quantity: '10',
                unitCost: '10.0000',
            );

            $this->fail('Inventory movement should be blocked during an active physical inventory count.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('warehouse', $exception->errors());
        }

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '100.0000',
        ]);
    }

    public function test_it_allows_inventory_movements_when_count_is_only_draft(): void
    {
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => 100,
        ]);

        app(PhysicalInventoryCountService::class)->createDraft([
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
        ]);

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '10',
            unitCost: '10.0000',
        );

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '110.0000',
        ]);
    }


    public function test_it_posts_a_positive_variance_and_increases_stock(): void
    {
        $user = User::factory()->create();
        $this->grantPermission($user, 'physical-inventory-counts.post');
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '100.0000',
            referenceNumber: 'GR-PIC-POST-001',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $document->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '115.0000',
            'variance_quantity' => '15.0000',
            'valuation_unit_cost' => '10.0000',
            'is_included' => true,
            'remarks' => 'Additional stock found during count',
        ]);;

        $document->update([
            'imported_file_name' => 'pic-test.xlsx',
            'imported_at' => now(),
        ]);

        $postedDocument = $this->physicalInventoryCountService->postCount(
            $document->id,
            $user,
        );

        $this->assertSame('POSTED', $postedDocument->status);
        $this->assertSame($user->id, $postedDocument->posted_by);
        $this->assertNotNull($postedDocument->posted_at);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '115.0000',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_IN',
            'reference_number' => $document->count_number,
            'quantity_in' => '15.0000',
            'quantity_out' => '0.0000',
            'created_by' => $user->id,
        ]);
    }


    public function test_it_posts_a_negative_variance_and_decreases_stock(): void
    {
        $user = User::factory()->create();
        $this->grantPermission($user, 'physical-inventory-counts.post');
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '100.0000',
            referenceNumber: 'GR-PIC-POST-002',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $document->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '80.0000',
            'variance_quantity' => '-20.0000',
            'valuation_unit_cost' => '10.0000',
            'is_included' => true,
            'remarks' => 'Stock shortage found during count',
        ]);

        $document->update([
            'imported_file_name' => 'pic-test.xlsx',
            'imported_at' => now(),
        ]);

        $postedDocument = $this->physicalInventoryCountService->postCount(
            $document->id,
            $user,
        );

        $this->assertSame('POSTED', $postedDocument->status);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '80.0000',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_OUT',
            'reference_number' => $document->count_number,
            'quantity_in' => '0.0000',
            'quantity_out' => '20.0000',
            'created_by' => $user->id,
        ]);
    }


    public function test_it_prevents_posting_the_same_count_twice(): void
    {
        $user = User::factory()->create();
        $this->grantPermission($user, 'physical-inventory-counts.post');
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '100.0000',
            referenceNumber: 'GR-PIC-POST-003',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $document->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '110.0000',
            'variance_quantity' => '10.0000',
            'valuation_unit_cost' => '10.0000',
            'is_included' => true,
            'remarks' => 'Stock shortage found during count',
        ]);

        $document->update([
            'imported_file_name' => 'pic-test.xlsx',
            'imported_at' => now(),
        ]);

        $this->physicalInventoryCountService->postCount(
            $document->id,
            $user,
        );

        try {
            $this->physicalInventoryCountService->postCount(
                $document->id,
                $user,
            );

            $this->fail('Expected a posted count to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '110.0000',
        ]);

        $this->assertDatabaseCount('inventory_transactions', 2);
    }



    public function test_it_rejects_posting_when_variance_would_make_stock_negative(): void
    {
        $user = User::factory()->create();
        $this->grantPermission($user, 'physical-inventory-counts.post');
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '5.0000',
            referenceNumber: 'GR-PIC-POST-004',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $document->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '0.0000',
            'variance_quantity' => '-5.0000',
            'valuation_unit_cost' => '10.0000',
            'is_included' => true,
            'remarks' => 'Stock shortage found during count',
        ]);

        $document->update([
            'imported_file_name' => 'pic-test.xlsx',
            'imported_at' => now(),
        ]);

        // Simulate a concurrent or inconsistent stock change
        // after the count snapshot: available stock is now only 3.
        InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->update([
                'quantity' => '3.0000',
            ]);

        try {
            $this->physicalInventoryCountService->postCount(
                $document->id,
                $user,
            );

            $this->fail('Expected posting to be rejected when stock would become negative.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('quantity', $exception->errors());
        }

        $this->assertSame('IN_PROGRESS', $document->fresh()->status);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '3.0000',
        ]);

        $this->assertDatabaseCount('inventory_transactions', 1);
    }

    public function test_it_uses_purchase_price_as_fallback_cost_for_positive_variance_when_warehouse_has_no_average_cost(): void
    {
        $user = User::factory()->create();
        $this->grantPermission($user, 'physical-inventory-counts.post');
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $purchasePriceType = PriceType::query()->firstOrCreate(
            ['code' => 'PUR'],
            [
                'name' => 'Purchase Price',
                'description' => 'Purchase price for testing.',
                'is_active' => true,
            ]
        );

        ItemPrice::query()->create([
            'item_id' => $item->id,
            'price_type_id' => $purchasePriceType->id,
            'price' => '25.0000',
        ]);

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $document->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '10.0000',
            'variance_quantity' => '10.0000',
            'valuation_unit_cost' => '25.0000',
            'is_included' => true,
            'remarks' => 'Additional stock found during count',
        ]);

        $document->update([
            'imported_file_name' => 'pic-pur-fallback-test.xlsx',
            'imported_at' => now(),
        ]);

        $this->physicalInventoryCountService->postCount(
            $document->id,
            $user,
        );

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '10.0000',
            'average_cost' => '25.0000',
            'inventory_value' => '250.0000',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_IN',
            'quantity_in' => '10.0000',
            'unit_cost' => '25.0000',
        ]);
    }

    public function test_it_snapshots_purchase_price_when_importing_count_rows(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $purchasePriceType = PriceType::query()->firstOrCreate(
            ['code' => 'PUR'],
            [
                'name' => 'Purchase Price',
                'description' => 'Purchase price for testing.',
                'is_active' => true,
            ]
        );

        ItemPrice::query()->create([
            'item_id' => $item->id,
            'price_type_id' => $purchasePriceType->id,
            'price' => '25.0000',
        ]);

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $this->physicalInventoryCountService->importCountRows(
            $document->id,
            [
                [
                    'item_number' => $item->item_number,
                    'actual_count' => '10',
                    'remarks' => 'Additional stock found',
                ],
            ],
            'pic-import-test.xlsx',
        );

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $document->id,
            'item_id' => $item->id,
            'actual_quantity' => '10.0000',
            'variance_quantity' => '10.0000',
            'valuation_unit_cost' => '25.0000',
            'is_included' => true,
        ]);

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'imported_file_name' => 'pic-import-test.xlsx',
        ]);
    }

    public function test_it_cancels_a_draft_count_and_preserves_audit_information(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $cancelledDocument = $this->physicalInventoryCountService->cancelCount(
            $document->id,
            $user->id,
        );

        $this->assertSame('CANCELLED', $cancelledDocument->status);
        $this->assertSame($user->id, $cancelledDocument->cancelled_by);
        $this->assertNotNull($cancelledDocument->cancelled_at);

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'status' => 'CANCELLED',
            'cancelled_by' => $user->id,
        ]);

        // Cancellation must not delete the document or its count items.
        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'count_number' => $document->count_number,
        ]);

        $this->assertDatabaseCount('physical_inventory_count_items', 0);
    }

    public function test_it_cancels_an_in_progress_count_and_preserves_count_items(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '100.0000',
            referenceNumber: 'GR-PIC-CANCEL-001',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $document->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '110.0000',
            'variance_quantity' => '10.0000',
            'valuation_unit_cost' => '10.0000',
            'is_included' => true,
            'remarks' => 'Additional stock found',
        ]);

        $cancelledDocument = $this->physicalInventoryCountService->cancelCount(
            $document->id,
            $user->id,
        );

        $this->assertSame('CANCELLED', $cancelledDocument->status);
        $this->assertSame($user->id, $cancelledDocument->cancelled_by);
        $this->assertNotNull($cancelledDocument->cancelled_at);

        // Preserve the original snapshot and imported count data.
        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $document->id,
            'item_id' => $item->id,
            'system_quantity' => '100.0000',
            'actual_quantity' => '110.0000',
            'variance_quantity' => '10.0000',
            'is_included' => true,
        ]);

        // Cancellation must release the inventory movement restriction.
        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '5.0000',
            referenceNumber: 'GR-PIC-CANCEL-002',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '105.0000',
        ]);
    }

    public function test_it_cannot_cancel_a_posted_count(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $item = Item::factory()->create();

        $purchasePriceType = PriceType::query()->firstOrCreate(
            ['code' => 'PUR'],
            [
                'name' => 'Purchase Price',
                'description' => 'Purchase price for testing.',
                'is_active' => true,
            ]
        );

        ItemPrice::query()->create([
            'item_id' => $item->id,
            'price_type_id' => $purchasePriceType->id,
            'price' => '10.0000',
        ]);

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->startCount(
            $document->id,
            $user->id,
        );

        $this->physicalInventoryCountService->importCountRows(
            $document->id,
            [
                [
                    'item_number' => $item->item_number,
                    'actual_count' => '0',
                    'remarks' => '',
                ],
            ],
            'pic-cancellation-test.xlsx',
        );

        $this->physicalInventoryCountService->postCount(
            $document->id,
            $user,
        );

        try {
            $this->physicalInventoryCountService->cancelCount(
                $document->id,
                $user->id,
            );

            $this->fail('A posted physical inventory count should not be cancellable.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'status' => 'POSTED',
        ]);
    }

    public function test_it_cannot_cancel_an_already_cancelled_count(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $document = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->cancelCount(
            $document->id,
            $user->id,
        );

        try {
            $this->physicalInventoryCountService->cancelCount(
                $document->id,
                $user->id,
            );

            $this->fail('An already-cancelled physical inventory count should not be cancellable again.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $document->id,
            'status' => 'CANCELLED',
            'cancelled_by' => $user->id,
        ]);
    }

    public function test_it_allows_a_new_count_after_previous_count_is_cancelled(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $firstDocument = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->physicalInventoryCountService->cancelCount(
            $firstDocument->id,
            $user->id,
        );

        $secondDocument = $this->physicalInventoryCountService->createDraft(
            $this->validDocumentData($warehouse),
            $user->id,
        );

        $this->assertSame('CANCELLED', $firstDocument->fresh()->status);
        $this->assertSame('DRAFT', $secondDocument->status);
        $this->assertNotSame($firstDocument->id, $secondDocument->id);

        $this->assertDatabaseCount('physical_inventory_counts', 2);
    }
}