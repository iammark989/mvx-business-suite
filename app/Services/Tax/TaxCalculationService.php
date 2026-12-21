<?php

namespace App\Services\Tax;

use App\Models\TaxConfiguration;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use InvalidArgumentException;

class TaxCalculationService
{
    /**
     * Get the applicable tax configuration for a classification
     * on a specific transaction date.
     */
    public function getConfiguration(
        string $classification,
        CarbonInterface|string $transactionDate
    ): TaxConfiguration {
        $configuration = TaxConfiguration::query()
            ->where('classification', $classification)
            ->where('is_active', true)
            ->whereDate('effective_from', '<=', $transactionDate)
            ->where(function ($query) use ($transactionDate) {
                $query->whereNull('effective_until')
                    ->orWhereDate('effective_until', '>=', $transactionDate);
            })
            ->orderByDesc('effective_from')
            ->first();

        if (!$configuration) {
            throw (new ModelNotFoundException())
                ->setModel(TaxConfiguration::class);
        }

        return $configuration;
    }

    /**
     * Calculate tax and line totals for a sales item.
     *
     * Selling prices are tax-exclusive.
     */
    public function calculate(
        TaxConfiguration $configuration,
        float $quantity,
        float $unitPrice,
        float $discountAmount = 0
    ): array {
        if ($quantity <= 0) {
            throw new InvalidArgumentException(
                'Quantity must be greater than zero.'
            );
        }

        if ($unitPrice < 0 || $discountAmount < 0) {
            throw new InvalidArgumentException(
                'Price and discount cannot be negative.'
            );
        }

        // Calculate gross amount.
        $grossAmount = round($quantity * $unitPrice, 2);

        if ($discountAmount > $grossAmount) {
            throw new InvalidArgumentException(
                'Discount cannot exceed the gross amount.'
            );
        }

        // Net amount after discount.
        $taxableAmount = round(
            $grossAmount - $discountAmount,
            2
        );

        // Tax rate is expressed as a percentage.
        $taxRate = (float) $configuration->rate;

        $taxAmount = round(
            $taxableAmount * ($taxRate / 100),
            2
        );

        // Final amount payable.
        $lineTotal = round(
            $taxableAmount + $taxAmount,
            2
        );

        return [
            'tax_configuration_id' => $configuration->id,
            'tax_classification' => $configuration->classification,
            'tax_rate' => $taxRate,
            'taxable_amount' => $taxableAmount,
            'tax_amount' => $taxAmount,
            'line_total' => $lineTotal,
        ];
    }
}