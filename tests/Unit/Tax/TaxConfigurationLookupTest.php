<?php

namespace Tests\Feature\Tax;

use App\Models\TaxConfiguration;
use App\Services\Tax\TaxCalculationService;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TaxConfigurationLookupTest extends TestCase
{
    use RefreshDatabase;

    private TaxCalculationService $taxService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->taxService = app(TaxCalculationService::class);
    }

    public function test_it_retrieves_the_active_configuration_for_a_classification(): void
    {
        $id = $this->createTaxConfiguration([
            'code' => 'VAT12',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2026-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);

        $configuration = $this->taxService->getConfiguration(
            'VATABLE',
            '2026-06-15'
        );

        $this->assertSame($id, $configuration->id);
        $this->assertSame('VATABLE', $configuration->classification);
        $this->assertSame('12.0000', $configuration->rate);
    }

    public function test_it_does_not_retrieve_an_inactive_configuration(): void
    {
        $this->createTaxConfiguration([
            'code' => 'VAT12-INACTIVE',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2026-01-01',
            'effective_until' => null,
            'is_active' => false,
        ]);

        $this->expectException(ModelNotFoundException::class);

        $this->taxService->getConfiguration(
            'VATABLE',
            '2026-06-15'
        );
    }

    public function test_it_does_not_retrieve_a_configuration_before_its_effective_date(): void
    {
        $this->createTaxConfiguration([
            'code' => 'VAT-FUTURE',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2027-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);

        $this->expectException(ModelNotFoundException::class);

        $this->taxService->getConfiguration(
            'VATABLE',
            '2026-12-31'
        );
    }

    public function test_it_does_not_retrieve_an_expired_configuration(): void
    {
        $this->createTaxConfiguration([
            'code' => 'VAT-EXPIRED',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2025-01-01',
            'effective_until' => '2025-12-31',
            'is_active' => true,
        ]);

        $this->expectException(ModelNotFoundException::class);

        $this->taxService->getConfiguration(
            'VATABLE',
            '2026-01-01'
        );
    }

    public function test_it_selects_the_latest_applicable_configuration_when_periods_overlap(): void
    {
        $olderId = $this->createTaxConfiguration([
            'code' => 'VAT-OLD',
            'classification' => 'VATABLE',
            'rate' => '10.0000',
            'effective_from' => '2025-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);

        $newerId = $this->createTaxConfiguration([
            'code' => 'VAT-NEW',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2026-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);

        $configuration = $this->taxService->getConfiguration(
            'VATABLE',
            '2026-06-15'
        );

        $this->assertNotSame($olderId, $configuration->id);
        $this->assertSame($newerId, $configuration->id);
        $this->assertSame('12.0000', $configuration->rate);
    }

    public function test_it_includes_the_effective_start_and_end_dates(): void
    {
        $id = $this->createTaxConfiguration([
            'code' => 'VAT-BOUNDARY',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2026-01-01',
            'effective_until' => '2026-12-31',
            'is_active' => true,
        ]);

        $startConfiguration = $this->taxService->getConfiguration(
            'VATABLE',
            '2026-01-01'
        );

        $endConfiguration = $this->taxService->getConfiguration(
            'VATABLE',
            '2026-12-31'
        );

        $this->assertSame($id, $startConfiguration->id);
        $this->assertSame($id, $endConfiguration->id);
    }

    public function test_it_accepts_a_carbon_transaction_date(): void
    {
        $id = $this->createTaxConfiguration([
            'code' => 'VAT-CARBON',
            'classification' => 'VATABLE',
            'rate' => '12.0000',
            'effective_from' => '2026-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);

        $configuration = $this->taxService->getConfiguration(
            'VATABLE',
            Carbon::parse('2026-06-15')
        );

        $this->assertSame($id, $configuration->id);
    }

    public function test_it_throws_exception_when_no_applicable_configuration_exists(): void
    {
        $this->expectException(ModelNotFoundException::class);

        $this->taxService->getConfiguration(
            'VATABLE',
            '2026-06-15'
        );
    }

    public function test_it_does_not_use_a_configuration_from_another_classification(): void
    {
        $this->createTaxConfiguration([
            'code' => 'VAT-EX',
            'classification' => 'VAT-EX',
            'rate' => '0.0000',
            'effective_from' => '2026-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);

        $this->expectException(ModelNotFoundException::class);

        $this->taxService->getConfiguration(
            'VATABLE',
            '2026-06-15'
        );
    }

    private function createTaxConfiguration(array $attributes): int
    {
        return DB::table('tax_configurations')->insertGetId([
            'code' => $attributes['code'],
            'name' => $attributes['code'],
            'classification' => $attributes['classification'],
            'rate' => $attributes['rate'],
            'description' => null,
            'effective_from' => $attributes['effective_from'],
            'effective_until' => $attributes['effective_until'],
            'is_active' => $attributes['is_active'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}