<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\ItemPrice;
use App\Models\PriceType;
use App\Services\PhysicalInventoryCountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class PhysicalInventoryCountImportTest extends TestCase
{
    use RefreshDatabase;

    private PhysicalInventoryCountService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = app(PhysicalInventoryCountService::class);
    }

    /**
     * Create an in-progress count with two items.
     */
    private function createInProgressCount(): array
    {
        $user = User::factory()->create();
        $warehouse = Warehouse::factory()->create();

        $firstItem = Item::factory()->create();
        $secondItem = Item::factory()->create();

        $purchasePriceType = PriceType::query()->firstOrCreate(
            ['code' => 'PUR'],
            [
                'name' => 'Purchase Price',
                'description' => 'Purchase price for testing.',
                'is_active' => true,
            ]
        );

        foreach ([$firstItem, $secondItem] as $item) {
            ItemPrice::query()->create([
                'item_id' => $item->id,
                'price_type_id' => $purchasePriceType->id,
                'price' => '25.0000',
            ]);
        }

        InventoryStock::query()->create([
            'item_id' => $firstItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '100.0000',
        ]);

        InventoryStock::query()->create([
            'item_id' => $secondItem->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '50.0000',
        ]);

        $count = $this->service->createDraft([
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
            'remarks' => 'Import test',
        ], $user->id);

        $count = $this->service->startCount(
            $count->id,
            $user->id
        );

        return [
            'count' => $count,
            'firstItem' => $firstItem,
            'secondItem' => $secondItem,
        ];
    }

    public function test_it_imports_actual_counts_and_calculates_variances(): void
    {
        $data = $this->createInProgressCount();

        $count = $data['count'];
        $firstItem = $data['firstItem'];
        $secondItem = $data['secondItem'];

        $updatedCount = $this->service->importCountRows(
            $count->id,
            [
                [
                    'item_number' => $firstItem->item_number,
                    'actual_count' => '110',
                    'remarks' => 'Additional stock found',
                ],
                [
                    'item_number' => $secondItem->item_number,
                    'actual_count' => '45',
                    'remarks' => 'Damaged or missing stock',
                ],
            ],
            'physical-count.xlsx'
        );

        $this->assertSame('IN_PROGRESS', $updatedCount->status);

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $count->id,
            'item_id' => $firstItem->id,
            'system_quantity' => '100.0000',
            'actual_quantity' => '110.0000',
            'variance_quantity' => '10.0000',
            'remarks' => 'Additional stock found',
        ]);

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $count->id,
            'item_id' => $secondItem->id,
            'system_quantity' => '50.0000',
            'actual_quantity' => '45.0000',
            'variance_quantity' => '-5.0000',
            'remarks' => 'Damaged or missing stock',
        ]);

        $this->assertDatabaseHas('physical_inventory_counts', [
            'id' => $count->id,
            'imported_file_name' => 'physical-count.xlsx',
        ]);

        $this->assertNotNull($updatedCount->imported_at);
    }

    public function test_it_ignores_uploaded_system_quantities(): void
    {
        $data = $this->createInProgressCount();

        $count = $data['count'];
        $item = $data['firstItem'];

        $this->service->importCountRows(
            $count->id,
            [
                [
                    'item_number' => $item->item_number,
                    'system_quantity' => '999999',
                    'actual_count' => '105',
                    'remarks' => 'Counted stock',
                ],
                [
                    'item_number' => $data['secondItem']->item_number,
                    'system_quantity' => '888888',
                    'actual_count' => '50',
                    'remarks' => null,
                ],
            ],
            'physical-count.xlsx'
        );

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $count->id,
            'item_id' => $item->id,
            'system_quantity' => '100.0000',
            'actual_quantity' => '105.0000',
            'variance_quantity' => '5.0000',
        ]);
    }

    public function test_it_rejects_duplicate_item_numbers(): void
    {
        $data = $this->createInProgressCount();

        try {
            $this->service->importCountRows(
                $data['count']->id,
                [
                    [
                        'item_number' => $data['firstItem']->item_number,
                        'actual_count' => '100',
                        'remarks' => null,
                    ],
                    [
                        'item_number' => $data['firstItem']->item_number,
                        'actual_count' => '105',
                        'remarks' => 'Duplicate',
                    ],
                    [
                        'item_number' => $data['secondItem']->item_number,
                        'actual_count' => '50',
                        'remarks' => null,
                    ],
                ],
                'physical-count.xlsx'
            );

            $this->fail('Duplicate item numbers should be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('file', $exception->errors());
        }

        $this->assertDatabaseMissing('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['firstItem']->id,
            'actual_quantity' => '100.0000',
        ]);
    }

    public function test_it_rejects_unknown_item_numbers(): void
    {
        $data = $this->createInProgressCount();

        try {
            $this->service->importCountRows(
                $data['count']->id,
                [
                    [
                        'item_number' => '9999999',
                        'actual_count' => '100',
                        'remarks' => 'Unknown item',
                    ],
                    [
                        'item_number' => $data['firstItem']->item_number,
                        'actual_count' => '100',
                        'remarks' => null,
                    ],
                    [
                        'item_number' => $data['secondItem']->item_number,
                        'actual_count' => '50',
                        'remarks' => null,
                    ],
                ],
                'physical-count.xlsx'
            );

            $this->fail('Unknown item numbers should be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('file', $exception->errors());
        }
    }

    
    public function test_it_excludes_items_omitted_from_partial_count_import(): void
    {
        $data = $this->createInProgressCount();

        $this->service->importCountRows(
            $data['count']->id,
            [
                [
                    'item_number' => $data['firstItem']->item_number,
                    'actual_count' => '100',
                    'remarks' => null,
                ],
            ],
            'physical-count.xlsx'
        );

        // The submitted item should be included.
        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['firstItem']->id,
            'actual_quantity' => '100.0000',
            'is_included' => true,
        ]);

        // Omitted items should remain excluded.
        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['secondItem']->id,
            'actual_quantity' => null,
            'is_included' => false,
        ]);
    }


    public function test_it_rejects_negative_actual_quantities(): void
    {
        $data = $this->createInProgressCount();

        try {
            $this->service->importCountRows(
                $data['count']->id,
                [
                    [
                        'item_number' => $data['firstItem']->item_number,
                        'actual_count' => '-1',
                        'remarks' => 'Invalid quantity',
                    ],
                    [
                        'item_number' => $data['secondItem']->item_number,
                        'actual_count' => '50',
                        'remarks' => null,
                    ],
                ],
                'physical-count.xlsx'
            );

            $this->fail('Negative actual quantities should be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('actual_count', $exception->errors());
        }
    }

    public function test_it_requires_remarks_for_nonzero_variances(): void
    {
        $data = $this->createInProgressCount();

        try {
            $this->service->importCountRows(
                $data['count']->id,
                [
                    [
                        'item_number' => $data['firstItem']->item_number,
                        'actual_count' => '110',
                        'remarks' => null,
                    ],
                    [
                        'item_number' => $data['secondItem']->item_number,
                        'actual_count' => '50',
                        'remarks' => null,
                    ],
                ],
                'physical-count.xlsx'
            );

            $this->fail('Remarks should be required for nonzero variances.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('file', $exception->errors());
        }

        $this->assertDatabaseMissing('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['firstItem']->id,
            'actual_quantity' => '110.0000',
        ]);
    }

    public function test_it_rejects_imports_when_count_is_not_in_progress(): void
    {
        $data = $this->createInProgressCount();

        $count = $data['count'];
        $count->update(['status' => 'DRAFT']);

        try {
            $this->service->importCountRows(
                $count->id,
                [
                    [
                        'item_number' => $data['firstItem']->item_number,
                        'actual_count' => '100',
                        'remarks' => null,
                    ],
                    [
                        'item_number' => $data['secondItem']->item_number,
                        'actual_count' => '50',
                        'remarks' => null,
                    ],
                ],
                'physical-count.xlsx'
            );

            $this->fail('Imports should only be allowed for active counts.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }
    }
}