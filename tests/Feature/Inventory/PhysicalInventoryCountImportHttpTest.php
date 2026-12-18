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
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Facades\Excel;
use Maatwebsite\Excel\Excel as ExcelFormat;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class PhysicalInventoryCountImportHttpTest extends TestCase
{
    use RefreshDatabase;

    private function authorizedUser(): User
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $permission = Permission::findOrCreate(
            'physical-inventory-counts.view',
            'web'
        );

        $user->givePermissionTo($permission);

        return $user;
    }

    /**
     * Create an in-progress count with two stocked items.
     */
    private function createInProgressCount(User $user): array
    {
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

        $service = app(PhysicalInventoryCountService::class);

        $count = $service->createDraft([
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
            'remarks' => 'HTTP import test',
        ], $user->id);

        $count = $service->startCount($count->id, $user->id);

        return [
            'count' => $count,
            'firstItem' => $firstItem,
            'secondItem' => $secondItem,
        ];
    }

    /**
     * Generate a real XLSX workbook using the expected template headings.
     */
    private function createExcelFile(array $rows): UploadedFile
    {
        $export = new class($rows) implements FromArray, WithHeadings {
            public function __construct(
                private array $rows
            ) {}

            public function array(): array
            {
                return $this->rows;
            }

            public function headings(): array
            {
                return [
                    'Item Number',
                    'Description',
                    'UOM',
                    'System Quantity',
                    'Actual Count',
                    'Remarks',
                ];
            }
        };

        $contents = Excel::raw($export, ExcelFormat::XLSX);

        return UploadedFile::fake()->createWithContent(
            'physical-count.xlsx',
            $contents
        );
    }

    public function test_authorized_user_can_import_a_valid_excel_file(): void
    {
        $user = $this->authorizedUser();

        $data = $this->createInProgressCount($user);

        $file = $this->createExcelFile([
            [
                $data['firstItem']->item_number,
                $data['firstItem']->description,
                '',
                100,
                110,
                'Additional stock found',
            ],
            [
                $data['secondItem']->item_number,
                $data['secondItem']->description,
                '',
                50,
                45,
                'Stock discrepancy',
            ],
        ]);

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.import', $data['count']),
            ['file' => $file]
        );

        $response->assertRedirect();
        $response->assertSessionHas('notification', [
            'type' => 'success',
            'message' => 'Physical inventory count spreadsheet imported successfully. Please review the imported quantities and variances before posting.',
        ]);

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['firstItem']->id,
            'system_quantity' => '100.0000',
            'actual_quantity' => '110.0000',
            'variance_quantity' => '10.0000',
        ]);

        $this->assertDatabaseHas('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['secondItem']->id,
            'system_quantity' => '50.0000',
            'actual_quantity' => '45.0000',
            'variance_quantity' => '-5.0000',
        ]);

        $this->assertNotNull(
            $data['count']->fresh()->imported_at
        );
    }

    public function test_user_without_permission_cannot_import_excel_file(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $data = $this->createInProgressCount($user);

        $file = $this->createExcelFile([
            [
                $data['firstItem']->item_number,
                '',
                '',
                100,
                100,
                '',
            ],
            [
                $data['secondItem']->item_number,
                '',
                '',
                50,
                50,
                '',
            ],
        ]);

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.import', $data['count']),
            ['file' => $file]
        );

        $response->assertForbidden();
    }

    public function test_it_rejects_files_that_are_not_xlsx(): void
    {
        $user = $this->authorizedUser();

        $data = $this->createInProgressCount($user);

        $file = UploadedFile::fake()->create(
            'physical-count.csv',
            10,
            'text/csv'
        );

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.import', $data['count']),
            ['file' => $file]
        );

        $response->assertSessionHasErrors('file');
    }

    public function test_it_rejects_imports_for_draft_counts(): void
    {
        $user = $this->authorizedUser();

        $data = $this->createInProgressCount($user);

        $count = $data['count'];

        $count->update(['status' => 'DRAFT']);

        $file = $this->createExcelFile([
            [
                $data['firstItem']->item_number,
                '',
                '',
                100,
                100,
                '',
            ],
            [
                $data['secondItem']->item_number,
                '',
                '',
                50,
                50,
                '',
            ],
        ]);

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.import', $count),
            ['file' => $file]
        );

        $response->assertStatus(422);
    }

    public function test_failed_import_does_not_partially_update_count_items(): void
    {
        $user = $this->authorizedUser();

        $data = $this->createInProgressCount($user);

        $file = $this->createExcelFile([
            [
                $data['firstItem']->item_number,
                '',
                '',
                100,
                110,
                'Additional stock found',
            ],
            [
                $data['secondItem']->item_number,
                '',
                '',
                50,
                45,
                '',
            ],
        ]);

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.import', $data['count']),
            ['file' => $file]
        );

        $response->assertSessionHasErrors('file');

        $this->assertDatabaseMissing('physical_inventory_count_items', [
            'physical_inventory_count_id' => $data['count']->id,
            'item_id' => $data['firstItem']->id,
            'actual_quantity' => '110.0000',
        ]);

        $this->assertNull(
            $data['count']->fresh()->imported_at
        );
    }
}