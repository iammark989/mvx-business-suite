<?php

namespace Tests\Feature\Sales;

use App\Models\Item;
use App\Models\TaxConfiguration;
use App\Services\Sales\SalesTaxService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class SalesTaxServiceTest extends TestCase
{
    use RefreshDatabase;

    private function createTaxConfiguration(
        string $classification,
        string $rate,
        string $effectiveFrom = '2026-01-01',
        ?string $effectiveUntil = null,
        bool $isActive = true,
        ?string $code = null,
    ): TaxConfiguration {
        return TaxConfiguration::query()->create([
            'code' => $code ?? $classification,
            'name' => $classification,
            'classification' => $classification,
            'rate' => $rate,
            'description' => "Test configuration for {$classification}",
            'effective_from' => $effectiveFrom,
            'effective_until' => $effectiveUntil,
            'is_active' => $isActive,
        ]);
    }

    private function createItem(string $classification = 'VAT'): Item
    {
        return Item::factory()->create([
            'tax_classification' => $classification,
        ]);
    }

    public function test_it_extracts_vat_from_a_vat_inclusive_selling_price(): void
    {
        $this->createTaxConfiguration('VAT', '12.0000');

        $item = $this->createItem('VAT');

        $result = app(SalesTaxService::class)->calculateLine(
            $item,
            '1.0000',
            '112.0000',
            '0.00',
            CarbonImmutable::parse('2026-12-29'),
        );

        $this->assertSame('VAT', $result['tax_classification']);
        $this->assertSame('12.0000', $result['tax_rate']);
        $this->assertSame('100.00', $result['taxable_amount']);
        $this->assertSame('12.00', $result['tax_amount']);
        $this->assertSame('112.00', $result['line_total']);
    }

    public function test_it_calculates_vat_after_applying_line_discount(): void
    {
        $this->createTaxConfiguration('VAT', '12.0000');

        $item = $this->createItem('VAT');

        $result = app(SalesTaxService::class)->calculateLine(
            $item,
            '2.0000',
            '112.0000',
            '10.00',
            CarbonImmutable::parse('2026-12-29'),
        );

        $this->assertSame('191.07', $result['taxable_amount']);
        $this->assertSame('22.93', $result['tax_amount']);
        $this->assertSame('214.00', $result['line_total']);
    }

    public function test_it_handles_all_zero_rate_tax_classifications(): void
    {
        $classifications = [
            'VAT-EX',
            'ZERO',
            'NON-VAT',
        ];

        foreach ($classifications as $classification) {
            $this->createTaxConfiguration(
                $classification,
                '0.0000',
                code: $classification,
            );

            $item = $this->createItem($classification);

            $result = app(SalesTaxService::class)->calculateLine(
                $item,
                '2.0000',
                '112.0000',
                '0.00',
                CarbonImmutable::parse('2026-12-29'),
            );

            $this->assertSame(
                $classification,
                $result['tax_classification'],
            );

            $this->assertSame('0.0000', $result['tax_rate']);
            $this->assertSame('224.00', $result['taxable_amount']);
            $this->assertSame('0.00', $result['tax_amount']);
            $this->assertSame('224.00', $result['line_total']);
        }
    }

    public function test_it_uses_the_tax_configuration_effective_on_the_sale_date(): void
    {
        $oldConfiguration = $this->createTaxConfiguration(
            'VAT',
            '12.0000',
            '2026-01-01',
            '2026-12-31',
            true,
            'VAT-2026',
        );

        $newConfiguration = $this->createTaxConfiguration(
            'VAT',
            '15.0000',
            '2027-01-01',
            null,
            true,
            'VAT-2027',
        );

        $item = $this->createItem('VAT');

        $service = app(SalesTaxService::class);

        $oldResult = $service->calculateLine(
            $item,
            '1.0000',
            '112.0000',
            '0.00',
            CarbonImmutable::parse('2026-12-31'),
        );

        $newResult = $service->calculateLine(
            $item,
            '1.0000',
            '115.0000',
            '0.00',
            CarbonImmutable::parse('2027-01-01'),
        );

        $this->assertSame(
            $oldConfiguration->id,
            $oldResult['tax_configuration_id'],
        );

        $this->assertSame('12.0000', $oldResult['tax_rate']);
        $this->assertSame('12.00', $oldResult['tax_amount']);

        $this->assertSame(
            $newConfiguration->id,
            $newResult['tax_configuration_id'],
        );

        $this->assertSame('15.0000', $newResult['tax_rate']);
        $this->assertSame('15.00', $newResult['tax_amount']);
    }

    public function test_it_uses_the_latest_effective_configuration_when_dates_overlap(): void
    {
        $this->createTaxConfiguration(
            'VAT',
            '12.0000',
            '2026-01-01',
            null,
            true,
            'VAT-OLD',
        );

        $newConfiguration = $this->createTaxConfiguration(
            'VAT',
            '15.0000',
            '2026-06-01',
            null,
            true,
            'VAT-NEW',
        );

        $item = $this->createItem('VAT');

        $result = app(SalesTaxService::class)->calculateLine(
            $item,
            '1.0000',
            '115.0000',
            '0.00',
            CarbonImmutable::parse('2026-12-29'),
        );

        $this->assertSame(
            $newConfiguration->id,
            $result['tax_configuration_id'],
        );

        $this->assertSame('15.0000', $result['tax_rate']);
    }

    public function test_it_rejects_an_inactive_tax_configuration(): void
    {
        $this->createTaxConfiguration(
            'VAT',
            '12.0000',
            '2026-01-01',
            null,
            false,
        );

        $item = $this->createItem('VAT');

        try {
            app(SalesTaxService::class)->calculateLine(
                $item,
                '1.0000',
                '112.0000',
                '0.00',
                CarbonImmutable::parse('2026-12-29'),
            );

            $this->fail('Expected a tax configuration validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'tax_classification',
                $exception->errors(),
            );
        }
    }

    public function test_it_rejects_an_expired_tax_configuration(): void
    {
        $this->createTaxConfiguration(
            'VAT',
            '12.0000',
            '2026-01-01',
            '2026-06-30',
        );

        $item = $this->createItem('VAT');

        try {
            app(SalesTaxService::class)->calculateLine(
                $item,
                '1.0000',
                '112.0000',
                '0.00',
                CarbonImmutable::parse('2026-12-29'),
            );

            $this->fail('Expected a tax configuration validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'tax_classification',
                $exception->errors(),
            );
        }
    }

    public function test_it_rejects_an_item_without_a_tax_configuration(): void
    {
        $item = $this->createItem('VAT');

        try {
            app(SalesTaxService::class)->calculateLine(
                $item,
                '1.0000',
                '112.0000',
                '0.00',
                CarbonImmutable::parse('2026-12-29'),
            );

            $this->fail('Expected a tax configuration validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'tax_classification',
                $exception->errors(),
            );
        }
    }

    public function test_it_rejects_a_discount_greater_than_the_gross_amount(): void
    {
        $this->createTaxConfiguration('VAT', '12.0000');

        $item = $this->createItem('VAT');

        try {
            app(SalesTaxService::class)->calculateLine(
                $item,
                '1.0000',
                '100.0000',
                '150.00',
                CarbonImmutable::parse('2026-12-29'),
            );

            $this->fail('Expected a discount validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'discount_amount',
                $exception->errors(),
            );
        }
    }

    public function test_it_rejects_zero_or_negative_sales_quantity(): void
    {
        $this->createTaxConfiguration('VAT', '12.0000');

        $item = $this->createItem('VAT');

        foreach (['0.0000', '-1.0000'] as $quantity) {
            try {
                app(SalesTaxService::class)->calculateLine(
                    $item,
                    $quantity,
                    '112.0000',
                    '0.00',
                    CarbonImmutable::parse('2026-12-29'),
                );

                $this->fail('Expected a quantity validation exception.');
            } catch (ValidationException $exception) {
                $this->assertArrayHasKey(
                    'quantity',
                    $exception->errors(),
                );
            }
        }
    }
}