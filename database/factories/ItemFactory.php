<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Item;
use App\Models\Uom;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Item>
 */
class ItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'item_number' => fake()->unique()->numerify('#######'),
            'description' => fake()->sentence(4),
            'short_description' => fake()->words(3, true),

            'category_id' => Category::factory(),

            'brand_id' => null,
            'default_supplier_id' => null,

            'purchase_uom_id' => Uom::factory(),
            'selling_uom_id' => Uom::factory(),

            'purchase_qty' => '1.0000',
            'selling_qty' => '1.0000',

            'weight_grams' => '0.0000',

            'tax_classification' => fake()->randomElement([
                'VAT',
                'VAT-EX',
                'ZERO',
                'NON-VAT',
            ]),

            'is_active' => true,
        ];
    }
}