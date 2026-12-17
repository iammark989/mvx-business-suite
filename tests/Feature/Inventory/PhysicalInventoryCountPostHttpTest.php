<?php

namespace Tests\Feature\Inventory;

use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\PhysicalInventoryCountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class PhysicalInventoryCountPostHttpTest extends TestCase
{
    use RefreshDatabase;

    private function userWithPermissions(array $permissions): User
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);

        foreach ($permissions as $permissionName) {
            $permission = Permission::findOrCreate(
                $permissionName,
                'web'
            );

            $user->givePermissionTo($permission);
        }

        return $user;
    }

    private function createReadyToPostCount(User $user): PhysicalInventoryCount
    {
        $warehouse = Warehouse::factory()->create();
        $item = Item::factory()->create();

        InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
            'quantity' => '100.0000',
        ]);

        $service = app(PhysicalInventoryCountService::class);

        $count = $service->createDraft([
            'warehouse_id' => $warehouse->id,
            'count_date' => now()->toDateTimeString(),
            'remarks' => 'PIC posting HTTP test',
        ], $user->id);

        $count = $service->startCount($count->id, $user->id);

        $count->items()->where('item_id', $item->id)->update([
            'actual_quantity' => '110.0000',
            'variance_quantity' => '10.0000',
            'valuation_unit_cost' => '25.0000',
            'is_included' => true,
            'remarks' => 'Additional stock found',
        ]);

        $count->update([
            'imported_file_name' => 'pic-test.xlsx',
            'imported_at' => now(),
        ]);

        return $count->fresh();
    }

    public function test_user_with_view_permission_but_without_post_permission_cannot_post_count(): void
    {
        $user = $this->userWithPermissions([
            'physical-inventory-counts.view',
        ]);

        $count = $this->createReadyToPostCount($user);

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.post', $count)
        );

        $response->assertForbidden();

        $this->assertSame(
            'IN_PROGRESS',
            $count->fresh()->status
        );

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $count->items()->first()->item_id,
            'warehouse_id' => $count->warehouse_id,
            'quantity' => '100.0000',
        ]);
    }

    public function test_user_with_post_permission_can_post_count(): void
    {
        $user = $this->userWithPermissions([
            'physical-inventory-counts.view',
            'physical-inventory-counts.post',
        ]);

        $count = $this->createReadyToPostCount($user);

        $response = $this->actingAs($user)->post(
            route('physical-inventory-counts.post', $count)
        );

        $response->assertRedirect(
            route('physical-inventory-counts.show', $count)
        );

        $response->assertSessionHas(
            'success',
            'Physical inventory count posted successfully.'
        );

        $this->assertSame(
            'POSTED',
            $count->fresh()->status
        );

        $this->assertDatabaseHas('inventory_stocks', [
            'item_id' => $count->items()->first()->item_id,
            'warehouse_id' => $count->warehouse_id,
            'quantity' => '110.0000',
        ]);
    }
}