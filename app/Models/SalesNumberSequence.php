<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalesNumberSequence extends Model
{
    protected $fillable = [
        'sales_date',
        'last_number',
    ];

    protected function casts(): array
    {
        return [
            'sales_date' => 'date',
            'last_number' => 'integer',
        ];
    }
}