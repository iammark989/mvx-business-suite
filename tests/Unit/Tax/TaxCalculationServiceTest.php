<?php

namespace Tests\Unit\Tax;

use App\Models\TaxConfiguration;
use App\Services\Tax\TaxCalculationService;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class TaxCalculationServiceTest extends TestCase
{
    private TaxCalculationService $taxService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->taxService = new TaxCalculationService();
    }

    public static function taxScenarios(): array
    {
        return [
            'VATABLE' => [
                'VATABLE', 12.0000, 180.00, 21.60, 201.60,
            ],
            'VAT-EX' => [
                'VAT-EX', 0.0000, 180.00, 0.00, 180.00,
            ],
            'ZERO-RATED' => [
                'ZERO-RATED', 0.0000, 180.00, 0.00, 180.00,
            ],
            'NON-VAT' => [
                'NON-VAT', 0.0000, 180.00, 0.00, 180.00,
            ],
        ];
    }

    #[DataProvider('taxScenarios')]
    public function test_it_calculates_sales_item_tax_correctly(
        string $classification,
        float $rate,
        float $expectedTaxableAmount,
        float $expectedTax,
        float $expectedTotal
    ): void {
        $configuration = new TaxConfiguration([
            'classification' => $classification,
            'rate' => $rate,
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            2,
            100,
            20
        );

        $this->assertEquals(
            $expectedTaxableAmount,
            $result['taxable_amount']
        );

        $this->assertEquals(
            $expectedTax,
            $result['tax_amount']
        );

        $this->assertEquals(
            $expectedTotal,
            $result['line_total']
        );

        $this->assertEquals(
            $classification,
            $result['tax_classification']
        );

        $this->assertEquals(
            $rate,
            $result['tax_rate']
        );
    }

    public function test_it_rejects_zero_quantity(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => 12,
        ]);

        $this->expectException(InvalidArgumentException::class);

        $this->taxService->calculate(
            $configuration,
            0,
            100
        );
    }

    public function test_it_rejects_discount_greater_than_gross_amount(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => 12,
        ]);

        $this->expectException(InvalidArgumentException::class);

        $this->taxService->calculate(
            $configuration,
            1,
            100,
            150
        );
    }
}