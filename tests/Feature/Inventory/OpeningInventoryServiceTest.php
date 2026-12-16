<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryStock;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\OpeningInventory;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\InventoryService;
use App\Services\OpeningInventoryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use App\Models\PhysicalInventoryCount;
use Tests\TestCase;

class OpeningInventoryServiceTest extends TestCase
{
    use RefreshDatabase;

    private OpeningInventoryService $openingInventoryService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->openingInventoryService = app(OpeningInventoryService::class);
    }

    private function validDocumentData(
        Warehouse $warehouse,
        array $items,
    ): array {
        $items = array_map(
            fn (array $item) => [
                'unit_cost' => '10.0000',
                ...$item,
            ],
            $items,
        );

        return [
            'warehouse_id' => $warehouse->id,
            'transaction_date' => now()->toDateTimeString(),
            'remarks' => 'Opening inventory test',
            'items' => $items,
        ];
    }

    public function test_it_creates_an_opening_inventory_draft_without_changing_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '100.0000',
                ],
            ]),
            $user->id,
        );

        $this->assertSame('DRAFT', $document->status);
        $this->assertNotEmpty($document->opening_number);
        $this->assertCount(1, $document->items);

        $this->assertDatabaseHas('opening_inventories', [
            'id' => $document->id,
            'status' => 'DRAFT',
            'warehouse_id' => $warehouse->id,
            'created_by' => $user->id,
        ]);

        $this->assertDatabaseHas('opening_inventory_items', [
            'opening_inventory_id' => $document->id,
            'item_id' => $item->id,
            'quantity' => '100.0000',
        ]);

        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ]);

        $this->assertDatabaseMissing('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'OPENING',
        ]);
    }

    public function test_it_updates_an_existing_draft(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $firstItem->id,
                    'quantity' => '10.0000',
                ],
            ]),
            $user->id,
        );

        $updatedDocument = $this->openingInventoryService->updateDraft(
            $document,
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $secondItem->id,
                    'quantity' => '25.0000',
                ],
            ]),
        );

        $this->assertSame('DRAFT', $updatedDocument->status);
        $this->assertCount(1, $updatedDocument->items);

        $this->assertDatabaseMissing('opening_inventory_items', [
            'opening_inventory_id' => $document->id,
            'item_id' => $firstItem->id,
        ]);

        $this->assertDatabaseHas('opening_inventory_items', [
            'opening_inventory_id' => $document->id,
            'item_id' => $secondItem->id,
            'quantity' => '25.0000',
        ]);
    }

    public function test_it_posts_opening_inventory_and_updates_stock(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '100.5000',
                ],
            ]),
            $user->id,
        );

        $postedDocument = $this->openingInventoryService->post(
            $document,
            $user->id,
        );

        $this->assertSame('POSTED', $postedDocument->status);
        $this->assertSame($user->id, $postedDocument->posted_by);
        $this->assertNotNull($postedDocument->posted_at);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '100.5000',
        ]);

        $this->assertDatabaseHas('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'OPENING',
            'reference_number' => $document->opening_number,
            'quantity_in' => '100.5000',
            'quantity_out' => '0.0000',
            'balance_after' => '100.5000',
            'created_by' => $user->id,
        ]);
    }

    public function test_it_posts_multiple_items_in_one_document(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $firstItem->id,
                    'quantity' => '10.0000',
                ],
                [
                    'item_id' => $secondItem->id,
                    'quantity' => '20.0000',
                ],
            ]),
            $user->id,
        );

        $this->openingInventoryService->post($document, $user->id);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $firstItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '10.0000',
        ]);

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $secondItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '20.0000',
        ]);

        $this->assertSame(
            2,
            InventoryTransaction::query()
                ->where('reference_number', $document->opening_number)
                ->where('transaction_type', 'OPENING')
                ->count()
        );
    }

    public function test_it_prevents_a_duplicate_opening_balance_for_the_same_item_and_warehouse(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        app(InventoryService::class)->recordMovement(
            itemId: $item->id,
            warehouseId: $warehouse->id,
            transactionType: 'OPENING',
            direction: 'IN',
            quantity: '10.0000',
            referenceNumber: 'OPN-EXISTING',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '20.0000',
                ],
            ]),
            $user->id,
        );

        try {
            $this->openingInventoryService->post($document, $user->id);

            $this->fail('Expected a duplicate opening balance validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('items', $exception->errors());
        }

        $this->assertSame('DRAFT', $document->fresh()->status);

        $this->assertSame(
            1,
            InventoryTransaction::query()
                ->where('item_id', $item->id)
                ->where('warehouse_id', $warehouse->id)
                ->where('transaction_type', 'OPENING')
                ->count()
        );
    }

    public function test_it_rolls_back_all_movements_when_one_item_fails(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        // The second item already has an opening balance.
        app(InventoryService::class)->recordMovement(
            itemId: $secondItem->id,
            warehouseId: $warehouse->id,
            transactionType: 'OPENING',
            direction: 'IN',
            quantity: '5.0000',
            referenceNumber: 'OPN-EXISTING',
            createdBy: $user->id,
            unitCost: '10.0000',
        );

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $firstItem->id,
                    'quantity' => '10.0000',
                ],
                [
                    'item_id' => $secondItem->id,
                    'quantity' => '20.0000',
                ],
            ]),
            $user->id,
        );

        try {
            $this->openingInventoryService->post($document, $user->id);

            $this->fail('Expected the posting process to fail.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('items', $exception->errors());
        }

        // The first item's movement must also be rolled back.
        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $firstItem->id,
            'warehouse_id' => $warehouse->id,
        ]);

        $this->assertDatabaseMissing('inventory_transactions', [
            'item_id' => $firstItem->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'OPENING',
        ]);

        // The existing opening balance remains unchanged.
        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $secondItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '5.0000',
        ]);

        $this->assertSame('DRAFT', $document->fresh()->status);
    }

    public function test_it_prevents_posting_an_already_posted_document(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '10.0000',
                ],
            ]),
            $user->id,
        );

        $this->openingInventoryService->post($document, $user->id);

        $this->expectException(ValidationException::class);

        $this->openingInventoryService->post(
            $document->fresh(),
            $user->id,
        );
    }

    public function test_it_prevents_updating_a_posted_document(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '10.0000',
                ],
            ]),
            $user->id,
        );

        $this->openingInventoryService->post($document, $user->id);

        $this->expectException(ValidationException::class);

        $this->openingInventoryService->updateDraft(
            $document->fresh(),
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '20.0000',
                ],
            ]),
        );
    }

    public function test_it_prevents_posting_opening_inventory_during_an_active_physical_count(): void
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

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

        // Create an opening inventory draft.
        $document = $this->openingInventoryService->createDraft(
            $this->validDocumentData($warehouse, [
                [
                    'item_id' => $item->id,
                    'quantity' => '100.0000',
                ],
            ]),
            $user->id,
        );

        try {
            $this->openingInventoryService->post($document, $user->id);

            $this->fail(
                'Expected posting to be blocked during an active physical inventory count.'
            );
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('warehouse', $exception->errors());
        }

        // The document must remain a draft.
        $this->assertSame('DRAFT', $document->fresh()->status);

        // No stock movement must be recorded.
        $this->assertDatabaseMissing('inventory_stocks', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ]);

        $this->assertDatabaseMissing('inventory_transactions', [
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'transaction_type' => 'OPENING',
        ]);
    }
}