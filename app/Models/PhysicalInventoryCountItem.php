<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PhysicalInventoryCountItem extends Model
{
    protected $fillable = [
        'physical_inventory_count_id',
        'item_id',
        'system_quantity',
        'actual_quantity',
        'variance_quantity',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'system_quantity' => 'decimal:4',
            'actual_quantity' => 'decimal:4',
            'variance_quantity' => 'decimal:4',
        ];
    }

    public function physicalInventoryCount(): BelongsTo
    {
        return $this->belongsTo(PhysicalInventoryCount::class);
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }
}