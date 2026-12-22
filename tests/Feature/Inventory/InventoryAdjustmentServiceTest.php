<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryAdjustment;
use App\Models\InventoryStock;
use Spatie\Permission\Models\Permission;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\InventoryAdjustmentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use App\Models\PhysicalInventoryCount;
use Tests\TestCase;
use App\Services\InventoryService;

class InventoryAdjustmentServiceTest extends TestCase
{
    use RefreshDatabase;

    private InventoryAdjustmentService $adjustmentService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->adjustmentService = app(InventoryAdjustmentService::class);
    }

    private function grantPermission(User $user, string $permission): void
    {
        $permissionModel = Permission::findOrCreate($permission, 'web');

        $user->givePermissionTo($permissionModel);
    }
    

    private function validDocumentData(
        Warehouse $warehouse,
        array $items,
    ): array {
        return [
            'warehouse_id' => $warehouse->id,
            'transaction_date' => now()->toDateTimeString(),
            'remarks' => 'Manual inventory adjustment test',
            'items' => $items,
        ];
    }

    public function test_it_creates_an_inventory_adjustment_draft_without_changing_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '10.0000',
                    'remarks' => 'Found additional stock.',
                ],
            ]),
            $user->id,
        );

        $this->assertSame('DRAFT', $document->status);
        $this->assertNotEmpty($document->adjustment_number);
        $this->assertCount(1, $document->items);

        $this->assertDatabaseHas('inventory_adjustments', [
            'id' => $document->id,
            'status' => 'DRAFT',
            'warehouse_id' => $warehouse->id,
            'created_by' => $user->id,
        ]);

        $this->assertDatabaseHas('inventory_adjustment_items', [
            'inventory_adjustment_id' => $document->id,
            'item_id' => $item->id,
            'adjustment_type' => 'INCREASE',
            'quantity' => '10.0000',
            'remarks' => 'Found additional stock.',
        ]);

        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ]);

        $this->assertDatabaseMissing('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_IN',
        ]);
    }

    public function test_it_updates_an_existing_draft(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $firstItem->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '10.0000',
                    'remarks' => 'Initial adjustment.',
                ],
            ]),
            $user->id,
        );

        $updatedDocument = $this->adjustmentService->updateDraft(
            $document,
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $secondItem->id,
                    'adjustment_type' => 'DECREASE',
                    'quantity' => '5.0000',
                    'remarks' => 'Corrected stock quantity.',
                ],
            ]),
        );

        $this->assertSame('DRAFT', $updatedDocument->status);
        $this->assertCount(1, $updatedDocument->items);

        $this->assertDatabaseMissing('inventory_adjustment_items', [
            'inventory_adjustment_id' => $document->id,
            'item_id' => $firstItem->id,
        ]);

        $this->assertDatabaseHas('inventory_adjustment_items', [
            'inventory_adjustment_id' => $document->id,
            'item_id' => $secondItem->id,
            'adjustment_type' => 'DECREASE',
            'quantity' => '5.0000',
            'remarks' => 'Corrected stock quantity.',
        ]);

        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $secondItem->id,
            'warehouse_id' => $warehouse->id,
        ]);
    }

    public function test_it_posts_an_increase_adjustment_and_updates_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '25.5000',
                    'unit_cost' => '10.0000',
                    'remarks' => 'Additional stock discovered.',
                ],
            ]),
            $user->id,
        );

        $postedDocument = $this->adjustmentService->post(
            $document,
            $user,
        );

        $this->assertSame('POSTED', $postedDocument->status);
        $this->assertSame($user->id, $postedDocument->posted_by);
        $this->assertNotNull($postedDocument->posted_at);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '25.5000',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_IN',
            'reference_number' => $document->adjustment_number,
            'quantity_in' => '25.5000',
            'quantity_out' => '0.0000',
            'balance_after' => '25.5000',
            'created_by' => $user->id,
            'remarks' => 'Additional stock discovered.',
        ]);
    }

    public function test_it_uses_existing_average_cost_instead_of_manual_unit_cost_for_increase(): void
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
            referenceNumber: 'GR-TEST-AVG-001',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '20.0000',
                    'unit_cost' => '15.0000',
                    'remarks' => 'Additional stock discovered.',
                ],
            ]),
            $user->id,
        );

        $this->adjustmentService->post($document, $user);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '120.0000',
            'average_cost' => '10.0000',
            'inventory_value' => '1200.0000',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_IN',
            'quantity_in' => '20.0000',
            'unit_cost' => '10.0000',
            'total_cost' => '200.0000',
        ]);
    }

    public function test_it_posts_a_decrease_adjustment_and_updates_stock(): void
    {
        $user = User::factory()->create();

        $this->grantPermission($user, 'inventory.adjustments.out');
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '100.0000',
            referenceNumber: 'GR-TEST-001',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'DECREASE',
                    'quantity' => '30.2500',
                    'remarks' => 'Damaged inventory.',
                ],
            ]),
            $user->id,
        );

        $postedDocument = $this->adjustmentService->post(
            $document,
            $user,
        );

        $this->assertSame('POSTED', $postedDocument->status);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '69.7500',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_OUT',
            'reference_number' => $document->adjustment_number,
            'quantity_in' => '0.0000',
            'quantity_out' => '30.2500',
            'balance_after' => '69.7500',
            'remarks' => 'Damaged inventory.',
        ]);
    }

    public function test_it_posts_multiple_items_in_one_document(): void
    {
        $user = User::factory()->create();

        $this->grantPermission($user, 'inventory.adjustments.out');
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $secondItem->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '50.0000',
            referenceNumber: 'GR-TEST-002',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $firstItem->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '20.0000',
                    'unit_cost' => '10.0000',
                    'remarks' => 'Additional stock found.',
                ],
                [
                    'item_id' => $secondItem->id,
                    'adjustment_type' => 'DECREASE',
                    'quantity' => '10.0000',
                    'remarks' => 'Damaged stock.',
                ],
            ]),
            $user->id,
        );

        $this->adjustmentService->post($document, $user);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $firstItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '20.0000',
        ]);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $secondItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '40.0000',
        ]);

        $this->assertSame(
            2,
            InventoryTransaction::query()
                ->where('reference_number', $document->adjustment_number)
                ->whereIn('transaction_type', [
                    'ADJUSTMENT_IN',
                    'ADJUSTMENT_OUT',
                ])
                ->count(),
        );
    }

    public function test_it_rolls_back_all_movements_when_one_item_has_insufficient_stock(): void
    {
        $user = User::factory()->create();
        $this->grantPermission($user, 'inventory.adjustments.out');
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $firstItem->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '20.0000',
                    'unit_cost' => '10.0000',
                    'remarks' => 'Additional stock discovered.',
                ],
                [
                    'item_id' => $secondItem->id,
                    'adjustment_type' => 'DECREASE',
                    'quantity' => '10.0000',
                    'remarks' => 'Stock correction.',
                ],
            ]),
            $user->id,
        );

        try {
            $this->adjustmentService->post($document, $user);

            $this->fail('Expected insufficient stock validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('quantity', $exception->errors());
        }

        // The first item's movement must also be rolled back.
        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $firstItem->id,
            'warehouse_id' => $warehouse->id,
        ]);

        $this->assertDatabaseMissing('inventory_transactions', [
            'reference_number' => $document->adjustment_number,
        ]);

        $this->assertSame('DRAFT', $document->fresh()->status);
    }

    public function test_it_rejects_duplicate_items_in_one_document(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        try {
            $this->adjustmentService->createDraft(
                $this->validDocumentData($warehouse, [
                    [
                        'item_id' => $item->id,
                        'adjustment_type' => 'INCREASE',
                        'quantity' => '10.0000',
                        'remarks' => 'First adjustment.',
                    ],
                    [
                        'item_id' => $item->id,
                        'adjustment_type' => 'DECREASE',
                        'quantity' => '5.0000',
                        'remarks' => 'Second adjustment.',
                    ],
                ]),
                $user->id,
            );

            $this->fail('Expected duplicate item validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('items.1.item_id', $exception->errors());
        }

        $this->assertDatabaseCount('inventory_adjustments', 0);
    }

    public function test_it_rejects_an_invalid_adjustment_type(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $this->expectException(ValidationException::class);

        $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'TRANSFER',
                    'quantity' => '10.0000',
                    'remarks' => 'Invalid adjustment type.',
                ],
            ]),
            $user->id,
        );
    }

    public function test_it_rejects_a_zero_adjustment_quantity(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $this->expectException(ValidationException::class);

        $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '0.0000',
                    'remarks' => 'Zero quantity test.',
                ],
            ]),
            $user->id,
        );
    }

    public function test_it_prevents_posting_and_updating_a_posted_document(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '10.0000',
                    'unit_cost' => '10.0000',
                    'remarks' => 'Initial adjustment.',
                ],
            ]),
            $user->id,
        );

        $this->adjustmentService->post($document, $user);

        $this->assertSame('POSTED', $document->fresh()->status);

        try {
            $this->adjustmentService->post(
                $document->fresh(),
                $user,
            );

            $this->fail('Expected duplicate posting validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('inventory_adjustment', $exception->errors());
        }

        try {
            $this->adjustmentService->updateDraft(
                $document->fresh(),
                $this->validDocumentData($warehouse, [
                    [
                        'item_id' => $item->id,
                        'adjustment_type' => 'INCREASE',
                        'quantity' => '20.0000',
                        'remarks' => 'Attempted modification.',
                    ],
                ]),
            );

            $this->fail('Expected posted document update validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('inventory_adjustment', $exception->errors());
        }

        $this->assertSame(
            1,
            InventoryTransaction::query()
                ->where('reference_number', $document->adjustment_number)
                ->count(),
        );
    }

    public function test_it_prevents_posting_adjustment_during_an_active_physical_count(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        // Create existing stock before starting the physical count.
        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'RECEIPT',
            direction: 'IN',
            quantity: '50.0000',
            referenceNumber: 'GR-PIC-TEST-001',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        // Create an active physical inventory count.
        PhysicalInventoryCount::query()->create([
            'count_number' => 'PIC-TEST-0001',
            'warehouse_id' => $warehouse->id,
            'status' => 'IN_PROGRESS',
            'count_date' => now(),
            'created_by' => $user->id,
            'started_by' => $user->id,
            'started_at' => now(),
        ]);

        // Create a manual adjustment draft.
        $document = $this->adjustmentService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'adjustment_type' => 'INCREASE',
                    'quantity' => '20.0000',
                    'remarks' => 'Additional stock discovered.',
                ],
            ]),
            $user->id,
        );

        try {
            $this->adjustmentService->post($document, $user);

            $this->fail(
                'Expected adjustment posting to be blocked during an active physical inventory count.'
            );
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('warehouse', $exception->errors());
        }

        // The adjustment must remain a draft.
        $this->assertSame('DRAFT', $document->fresh()->status);

        // Existing stock must remain unchanged.
        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '50.0000',
        ]);

        // No adjustment transaction must be recorded.
        $this->assertDatabaseMissing('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'ADJUSTMENT_IN',
            'reference_number' => $document->adjustment_number,
        ]);
    }
}