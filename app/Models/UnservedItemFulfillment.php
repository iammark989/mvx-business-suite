<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UnservedItemFulfillment extends Model
{
    protected $fillable = [
        'unserved_item_id',
        'inventory_transaction_id',
        'quantity',
        'selected_uom_quantity',
        'uom_conversion',
        'fulfilled_by',
        'fulfilled_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'selected_uom_quantity' => 'decimal:4',
            'uom_conversion' => 'decimal:4',
            'fulfilled_at' => 'datetime',
        ];
    }

    public function unservedItem(): BelongsTo
    {
        return $this->belongsTo(UnservedItem::class);
    }

    public function inventoryTransaction(): BelongsTo
    {
        return $this->belongsTo(InventoryTransaction::class);
    }

    public function fulfiller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'fulfilled_by');
    }
}