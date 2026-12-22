<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class SaleItem extends Model
{
    protected $table = 'sales_items';

    protected $fillable = [
        'sale_id',
        'item_id',
        'item_number',
        'description',
        'uom_id',
        'quantity',
        'uom_conversion',
        'unit_price',
        'discount_amount',

        // Tax snapshots
        'tax_configuration_id',
        'tax_classification',
        'tax_rate',
        'taxable_amount',

        'tax_amount',
        'line_total',

        // Fulfillment tracking
        'fulfilled_quantity',

        // Voiding
        'voided_at',
        'voided_by',
        'void_reason',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'uom_conversion' => 'decimal:4',
            'unit_price' => 'decimal:4',
            'discount_amount' => 'decimal:2',

            // Tax snapshots
            'tax_rate' => 'decimal:4',
            'taxable_amount' => 'decimal:2',

            'tax_amount' => 'decimal:2',
            'line_total' => 'decimal:2',

            'fulfilled_quantity' => 'decimal:4',
            
            'voided_at' => 'datetime',
        ];
    }

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function uom(): BelongsTo
    {
        return $this->belongsTo(Uom::class);
    }

    public function taxConfiguration(): BelongsTo
    {
        return $this->belongsTo(TaxConfiguration::class);
    }

    public function inventoryReservations(): HasMany
    {
        return $this->hasMany(InventoryReservation::class);
    }

    public function unservedItem(): HasOne
    {
        return $this->hasOne(UnservedItem::class);
    }

    public function voider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'voided_by');
    }

    public function scopeActive($query)
    {
        return $query->whereNull('voided_at');
    }
}