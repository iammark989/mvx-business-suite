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
                'VATABLE', '12.0000',
                '2.0000', '100.0000', '20.00',
                '160.71', '19.29', '180.00',
            ],
            'VAT-EX' => [
                'VAT-EX', '0.0000',
                '2.0000', '100.0000', '20.00',
                '180.00', '0.00', '180.00',
            ],
            'ZERO-RATED' => [
                'ZERO-RATED', '0.0000',
                '2.0000', '100.0000', '20.00',
                '180.00', '0.00', '180.00',
            ],
            'NON-VAT' => [
                'NON-VAT', '0.0000',
                '2.0000', '100.0000', '20.00',
                '180.00', '0.00', '180.00',
            ],
        ];
    }

    #[DataProvider('taxScenarios')]
    public function test_it_calculates_sales_item_tax_correctly(
        string $classification,
        string $rate,
        string $quantity,
        string $unitPrice,
        string $discount,
        string $expectedTaxable,
        string $expectedTax,
        string $expectedTotal
    ): void {
        $configuration = new TaxConfiguration([
            'classification' => $classification,
            'rate' => $rate,
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            $quantity,
            $unitPrice,
            $discount
        );

        $this->assertSame($expectedTaxable, $result['taxable_amount']);
        $this->assertSame($expectedTax, $result['tax_amount']);
        $this->assertSame($expectedTotal, $result['line_total']);
        $this->assertSame($classification, $result['tax_classification']);
        $this->assertSame($rate, $result['tax_rate']);
    }

    public function test_it_calculates_fractional_quantity_and_price_correctly(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => '12.0000',
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            '3.0000',
            '19.9900',
            '5.00'
        );

        $this->assertSame('49.08', $result['taxable_amount']);
        $this->assertSame('5.89', $result['tax_amount']);
        $this->assertSame('54.97', $result['line_total']);
    }

    public function test_it_rounds_tax_amount_to_two_decimal_places(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => '12.5000',
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            '1.0000',
            '0.0500'
        );

        $this->assertSame('0.04', $result['taxable_amount']);
        $this->assertSame('0.01', $result['tax_amount']);
        $this->assertSame('0.05', $result['line_total']);
    }

    public function test_it_accepts_zero_unit_price(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => '12.0000',
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            '1.0000',
            '0.0000'
        );

        $this->assertSame('0.00', $result['taxable_amount']);
        $this->assertSame('0.00', $result['tax_amount']);
        $this->assertSame('0.00', $result['line_total']);
    }

    public function test_it_accepts_zero_discount(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => '12.0000',
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            '1.0000',
            '100.0000',
            '0.00'
        );

        $this->assertSame('89.29', $result['taxable_amount']);
        $this->assertSame('10.71', $result['tax_amount']);
        $this->assertSame('100.00', $result['line_total']);
    }

    public function test_it_accepts_discount_equal_to_gross_amount(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => '12.0000',
        ]);

        $result = $this->taxService->calculate(
            $configuration,
            '1.0000',
            '100.0000',
            '100.00'
        );

        $this->assertSame('0.00', $result['taxable_amount']);
        $this->assertSame('0.00', $result['tax_amount']);
        $this->assertSame('0.00', $result['line_total']);
    }

    public function test_it_rejects_zero_quantity(): void
    {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => '12.0000',
        ]);

        $this->expectException(InvalidArgumentException::class);

        $this->taxService->calculate(
            $configuration,
            '0.0000',
            '100.0000'
        );
    }

    public function test_it_rejects_negative_quantity(): void
    {
        $this->assertInvalidCalculation('-1.0000', '100.0000');
    }

    public function test_it_rejects_negative_unit_price(): void
    {
        $this->assertInvalidCalculation('1.0000', '-100.0000');
    }

    public function test_it_rejects_negative_discount(): void
    {
        $this->assertInvalidCalculation(
            '1.0000',
            '100.0000',
            '-1.00'
        );
    }

    public function test_it_rejects_discount_greater_than_gross_amount(): void
    {
        $this->assertInvalidCalculation(
            '1.0000',
            '100.0000',
            '150.00'
        );
    }

    public function test_it_rejects_quantity_with_more_than_four_decimal_places(): void
    {
        $this->assertInvalidCalculation('1.00001', '100.0000');
    }

    public function test_it_rejects_unit_price_with_more_than_four_decimal_places(): void
    {
        $this->assertInvalidCalculation('1.0000', '100.00001');
    }

    public function test_it_rejects_discount_with_more_than_two_decimal_places(): void
    {
        $this->assertInvalidCalculation(
            '1.0000',
            '100.0000',
            '1.001'
        );
    }

    public function test_it_rejects_negative_tax_rate(): void
    {
        $this->assertInvalidCalculation(
            '1.0000',
            '100.0000',
            '0.00',
            '-12.0000'
        );
    }

    public function test_it_rejects_tax_rate_greater_than_one_hundred_percent(): void
    {
        $this->assertInvalidCalculation(
            '1.0000',
            '100.0000',
            '0.00',
            '100.0001'
        );
    }

    private function assertInvalidCalculation(
        string $quantity,
        string $unitPrice,
        string $discount = '0.00',
        string $rate = '12.0000'
    ): void {
        $configuration = new TaxConfiguration([
            'classification' => 'VATABLE',
            'rate' => $rate,
        ]);

        $this->expectInvalidCalculation(
            $configuration,
            $quantity,
            $unitPrice,
            $discount
        );
    }

    private function expectInvalidCalculation(
        TaxConfiguration $configuration,
        string $quantity,
        string $unitPrice,
        string $discount
    ): void {
        try {
            $this->taxService->calculate(
                $configuration,
                $quantity,
                $unitPrice,
                $discount
            );

            $this->fail('Expected InvalidArgumentException was not thrown.');
        } catch (InvalidArgumentException) {
            $this->assertTrue(true);
        }
    }
}