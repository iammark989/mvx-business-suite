<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryReservation extends Model
{
    public const STATUS_ACTIVE = 'active';

    public const STATUS_CONSUMED = 'consumed';

    public const STATUS_RELEASED = 'released';

    public const STATUS_RECONCILIATION_REQUIRED = 'reconciliation_required';

    /**
     * These statuses continue to occupy physical stock.
     */
    public const STOCK_COMMITMENT_STATUSES = [
        self::STATUS_ACTIVE,
        self::STATUS_RECONCILIATION_REQUIRED,
    ];

    protected $fillable = [
        'sale_id',
        'sale_item_id',
        'item_id',
        'warehouse_id',
        'base_uom_id',
        'quantity',
        'status',
        'reserved_at',
        'released_at',
        'consumed_at',
        'reserved_by',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'reserved_at' => 'datetime',
            'released_at' => 'datetime',
            'consumed_at' => 'datetime',
        ];
    }

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function saleItem(): BelongsTo
    {
        return $this->belongsTo(SaleItem::class);
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function baseUom(): BelongsTo
    {
        return $this->belongsTo(Uom::class, 'base_uom_id');
    }

    public function reservedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reserved_by');
    }
}