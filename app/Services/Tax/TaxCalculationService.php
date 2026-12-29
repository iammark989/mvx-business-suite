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

        if (! $configuration) {
            throw (new ModelNotFoundException())
                ->setModel(TaxConfiguration::class);
        }

        return $configuration;
    }

    /**
     * Calculate tax and line totals for a sales item.
     *
     * Selling prices are tax-exclusive.
     * All monetary calculations use decimal arithmetic.
     */
    
    public function calculate(
        TaxConfiguration $configuration,
        string $quantity,
        string $unitPrice,
        string $discountAmount = '0.00'
    ): array {
        $quantity = $this->normalizeDecimal(
            $quantity,
            'Quantity',
            11,
            4
        );

        $unitPrice = $this->normalizeDecimal(
            $unitPrice,
            'Unit price',
            11,
            4
        );

        $discountAmount = $this->normalizeDecimal(
            $discountAmount,
            'Discount',
            13,
            2
        );

        $taxRate = $this->normalizeDecimal(
            (string) $configuration->rate,
            'Tax rate',
            4,
            4
        );

        if (bccomp($taxRate, '100.0000', 4) > 0) {
            throw new InvalidArgumentException(
                'Tax rate cannot exceed 100%.'
            );
        }

        if (bccomp($quantity, '0.0000', 4) <= 0) {
            throw new InvalidArgumentException(
                'Quantity must be greater than zero.'
            );
        }

        // Calculate the VAT-inclusive gross amount.
        $grossRaw = bcmul($quantity, $unitPrice, 8);
        $grossAmount = $this->roundMoney($grossRaw);

        if (bccomp($discountAmount, $grossAmount, 2) > 0) {
            throw new InvalidArgumentException(
                'Discount cannot exceed the gross amount.'
            );
        }

        // Deduct discount before extracting VAT.
        $grossAfterDiscount = bcsub(
            $grossAmount,
            $discountAmount,
            2
        );

        if (bccomp($taxRate, '0.0000', 4) > 0) {
            // Extract VAT from the VAT-inclusive amount.
            //
            // Taxable amount = Gross after discount x 100 / (100 + VAT rate)
            $taxableRaw = bcdiv(
                bcmul($grossAfterDiscount, '100', 8),
                bcadd('100.0000', $taxRate, 4),
                8
            );

            $taxableAmount = $this->roundMoney($taxableRaw);

            // Calculate VAT as the difference to ensure
            // taxable amount + VAT always equals the gross amount.
            $taxAmount = bcsub(
                $grossAfterDiscount,
                $taxableAmount,
                2
            );
        } else {
            // VAT-EX, ZERO, and NON-VAT.
            $taxableAmount = $grossAfterDiscount;
            $taxAmount = '0.00';
        }

        // Selling price already includes VAT.
        $lineTotal = $grossAfterDiscount;

        return [
            'tax_configuration_id' => $configuration->id,
            'tax_classification' => $configuration->classification,
            'tax_rate' => $taxRate,
            'taxable_amount' => $taxableAmount,
            'tax_amount' => $taxAmount,
            'line_total' => $lineTotal,
        ];
    }


    /**
     * Validate and normalize a non-negative decimal value.
     */
    private function normalizeDecimal(
        string $value,
        string $field,
        int $maxWholeDigits,
        int $scale
    ): string {
        $value = trim($value);

        $pattern = '/^\d{1,' . $maxWholeDigits
            . '}(?:\.\d{1,' . $scale . '})?$/';

        if (! preg_match($pattern, $value)) {
            throw new InvalidArgumentException(
                "{$field} must be a valid non-negative number "
                . "with up to {$scale} decimal places."
            );
        }

        [$whole, $decimal] = array_pad(
            explode('.', $value, 2),
            2,
            ''
        );

        return $whole . '.' . str_pad($decimal, $scale, '0');
    }

    /**
     * Round a non-negative amount to two decimal places.
     */
    private function roundMoney(string $amount): string
    {
        $scaledAmount = bcmul($amount, '100', 8);

        // Add half a cent, then truncate to whole cents.
        $roundedCents = bcadd($scaledAmount, '0.5', 0);

        return bcdiv($roundedCents, '100', 2);
    }
}