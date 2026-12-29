<?php

namespace App\Services\Sales;

use App\Models\Item;
use App\Models\TaxConfiguration;
use Carbon\CarbonInterface;
use Illuminate\Validation\ValidationException;

class SalesTaxService
{
    /**
     * Calculate one sales line using its VAT-inclusive selling price.
     *
     * The returned values can be saved directly to sales_items.
     */
    public function calculateLine(
        Item $item,
        string $quantity,
        string $unitPrice,
        string $discountAmount,
        CarbonInterface $saleDate,
    ): array {
        $this->validateDecimal($quantity, 'quantity');
        $this->validateDecimal($unitPrice, 'unit_price');
        $this->validateDecimal($discountAmount, 'discount_amount');

        if (bccomp($quantity, '0', 8) <= 0) {
            throw ValidationException::withMessages([
                'quantity' => 'Sales quantity must be greater than zero.',
            ]);
        }

        if (bccomp($unitPrice, '0', 8) < 0) {
            throw ValidationException::withMessages([
                'unit_price' => 'Unit price cannot be negative.',
            ]);
        }

        if (bccomp($discountAmount, '0', 8) < 0) {
            throw ValidationException::withMessages([
                'discount_amount' => 'Discount cannot be negative.',
            ]);
        }

        $taxConfiguration = $this->resolveTaxConfiguration(
            $item,
            $saleDate,
        );

        // Calculate the VAT-inclusive gross amount.
        $grossAmount = $this->roundMoney(
            bcmul($quantity, $unitPrice, 8)
        );

        // Apply the line discount before extracting VAT.
        if (bccomp($discountAmount, $grossAmount, 2) > 0) {
            throw ValidationException::withMessages([
                'discount_amount' => 'Discount cannot exceed the sales line amount.',
            ]);
        }

        $lineTotal = bcsub($grossAmount, $discountAmount, 2);

        $rate = (string) $taxConfiguration->rate;
        $taxAmount = '0.00';

        if (
            $taxConfiguration->classification === 'VAT'
            && bccomp($rate, '0', 4) > 0
        ) {
            // VAT-inclusive formula:
            // VAT = Gross Amount * VAT Rate / (100 + VAT Rate)
            $taxAmount = $this->roundMoney(
                bcdiv(
                    bcmul($lineTotal, $rate, 8),
                    bcadd('100', $rate, 4),
                    8,
                )
            );
        }

        // For VAT, this is the amount excluding VAT.
        // For 0% classifications, this equals the line total.
        $taxableAmount = bcsub($lineTotal, $taxAmount, 2);

        return [
            'tax_configuration_id' => $taxConfiguration->id,
            'tax_classification' => $taxConfiguration->classification,
            'tax_rate' => $rate,
            'taxable_amount' => $taxableAmount,
            'tax_amount' => $taxAmount,
            'line_total' => $lineTotal,
        ];
    }

    /**
     * Resolve the tax configuration applicable to the item on the sale date.
     */
    private function resolveTaxConfiguration(
        Item $item,
        CarbonInterface $saleDate,
    ): TaxConfiguration {
        $classification = $item->tax_classification;

        if (blank($classification)) {
            throw ValidationException::withMessages([
                'tax_classification' => "Item {$item->item_number} has no tax classification.",
            ]);
        }

        $taxConfiguration = TaxConfiguration::query()
            ->where('classification', $classification)
            ->where('is_active', true)
            ->whereDate('effective_from', '<=', $saleDate->toDateString())
            ->where(function ($query) use ($saleDate) {
                $query
                    ->whereNull('effective_until')
                    ->orWhereDate(
                        'effective_until',
                        '>=',
                        $saleDate->toDateString(),
                    );
            })
            ->orderByDesc('effective_from')
            ->first();

        if (! $taxConfiguration) {
            throw ValidationException::withMessages([
                'tax_classification' => "No active tax configuration is available for classification {$classification} on {$saleDate->toDateString()}.",
            ]);
        }

        return $taxConfiguration;
    }

    /**
     * Round a non-negative monetary value to two decimal places.
     */
    private function roundMoney(string $amount): string
    {
        return bcdiv(
            bcadd($amount, '0.00500000', 8),
            '1',
            2,
        );
    }

    /**
     * Ensure the supplied value is a valid non-negative decimal.
     */
    private function validateDecimal(string $value, string $field): void
    {
        if (! preg_match('/^\d+(?:\.\d+)?$/', $value)) {
            throw ValidationException::withMessages([
                $field => "The {$field} value must be a valid non-negative decimal.",
            ]);
        }
    }
}