<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OpeningInventoryItem extends Model
{
    protected $fillable = [
        'opening_inventory_id',
        'item_id',
        'quantity',
        'unit_cost'
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'unit_cost' => 'decimal:4',
        ];
    }

    public function openingInventory(): BelongsTo
    {
        return $this->belongsTo(OpeningInventory::class);
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }
}