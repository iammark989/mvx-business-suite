<?php

namespace Tests\Feature\Inventory;

use App\Exports\PhysicalInventoryCountTemplateExport;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\PhysicalInventoryCountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Maatwebsite\Excel\Facades\Excel;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class PhysicalInventoryCountExportTest extends TestCase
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

    private function createCount(
        Warehouse $warehouse,
        User $user,
        string $status = 'IN_PROGRESS'
    ): PhysicalInventoryCount {
        $item = Item::factory()->create();

        $service = app(PhysicalInventoryCountService::class);

        $count = $service->createDraft([
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
            'remarks' => 'Export test',
        ], $user->id);

        if ($status === 'IN_PROGRESS') {
            $service->startCount($count->id, $user->id);
        } else {
            $count->update(['status' => $status]);
        }

        return $count->fresh(['items.item']);
    }

    public function test_authorized_user_can_download_the_count_template(): void
    {
        Excel::fake();

        $user = $this->authorizedUser();
        $warehouse = Warehouse::factory()->create();

        $count = $this->createCount($warehouse, $user);

        $filename = 'physical-inventory-count-'
            . $count->count_number
            . '.xlsx';

        $response = $this->actingAs($user)->get(
            route('physical-inventory-counts.download-template', $count)
        );

        $response->assertOk();

        Excel::assertDownloaded(
            $filename,
            function (PhysicalInventoryCountTemplateExport $export) use ($count) {
                $this->assertSame([
                    'Item Number',
                    'Description',
                    'UOM',
                    'System Quantity',
                    'Actual Count',
                    'Remarks',
                ], $export->headings());

                $rows = $export->collection();

                $this->assertCount(1, $rows);

                $row = $rows->first();

                $this->assertSame(
                    $count->items->first()->item->item_number,
                    $row[0]
                );

                $this->assertEquals(
                    $count->items->first()->system_quantity,
                    $row[3]
                );

                return true;
            }
        );
    }

    public function test_user_without_permission_cannot_download_template(): void
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        $warehouse = Warehouse::factory()->create();

        $count = $this->createCount($warehouse, $user);

        $response = $this->actingAs($user)->get(
            route('physical-inventory-counts.download-template', $count)
        );

        $response->assertForbidden();
    }

    public function test_template_cannot_be_downloaded_for_a_draft_count(): void
    {
        $user = $this->authorizedUser();
        $warehouse = Warehouse::factory()->create();

        $count = $this->createCount(
            $warehouse,
            $user,
            'DRAFT'
        );

        $response = $this->actingAs($user)->get(
            route('physical-inventory-counts.download-template', $count)
        );

        $response->assertStatus(422);
    }

    public function test_template_cannot_be_downloaded_for_a_posted_count(): void
    {
        $user = $this->authorizedUser();
        $warehouse = Warehouse::factory()->create();

        $count = $this->createCount(
            $warehouse,
            $user,
            'POSTED'
        );

        $response = $this->actingAs($user)->get(
            route('physical-inventory-counts.download-template', $count)
        );

        $response->assertStatus(422);
    }
}