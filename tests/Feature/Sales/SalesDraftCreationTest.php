<?php

namespace Tests\Feature\Sales;

use App\Models\Customer;
use App\Models\InventoryReservation;
use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\ItemPrice;
use App\Models\PaymentTerm;
use App\Models\PriceType;
use App\Models\TaxConfiguration;
use App\Models\User;
use App\Models\Uom;
use Illuminate\Validation\ValidationException;
use App\Models\Warehouse;
use App\Services\Sales\SalesService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SalesDraftCreationTest extends TestCase
{
    use RefreshDatabase;

    private SalesService $salesService;

    private User $actor;

    private Warehouse $warehouse;

    private Customer $customer;

    private PriceType $priceType;

    private Uom $purchaseUom;

    private Uom $sellingUom;

    protected function setUp(): void
    {
        parent::setUp();

        $this->salesService = app(SalesService::class);

        $this->actor = User::factory()->create();

        $this->warehouse = Warehouse::factory()->create();

        $this->priceType = PriceType::query()->create([
            'code' => 'RET',
            'name' => 'Retail Price',
            'description' => 'Standard retail selling price.',
            'is_active' => true,
        ]);

        $paymentTerm = PaymentTerm::query()->create([
            'code' => 'COD',
            'name' => 'Cash on Delivery',
            'days' => 0,
            'is_active' => true,
        ]);

        $this->customer = Customer::query()->create([
            'customer_code' => 'CUST000001',
            'name' => 'Walk-in Customer',
            'price_type_id' => $this->priceType->id,
            'payment_term_id' => $paymentTerm->id,
            'credit_enabled' => false,
            'credit_limit' => '0.00',
            'is_active' => true,
        ]);

        $this->purchaseUom = Uom::factory()->create();

        $this->sellingUom = Uom::factory()->create();

        TaxConfiguration::query()->create([
            'code' => 'VAT',
            'name' => 'VATable',
            'classification' => 'VAT',
            'rate' => '12.0000',
            'description' => 'Subject to Value Added Tax.',
            'effective_from' => '2026-01-01',
            'effective_until' => null,
            'is_active' => true,
        ]);
    }

    private function createTestItem(): Item
    {
        $item = Item::factory()->create([
            'purchase_uom_id' => $this->purchaseUom->id,
            'selling_uom_id' => $this->sellingUom->id,
            'purchase_qty' => '1.0000',
            'selling_qty' => '24.0000',
            'tax_classification' => 'VAT',
            'is_active' => true,
        ]);
        

        ItemPrice::query()->create([
            'item_id' => $item->id,
            'price_type_id' => $this->priceType->id,
            'price' => '10.0000',
        ]);

        InventoryStock::query()->create([
            'item_id' => $item->id,
            'warehouse_id' => $this->warehouse->id,
            'quantity' => '100.0000',
        ]);

        return $item;
    }

    private function validSaleData(array $overrides = []): array
    {
        return array_merge([
            'customer_id' => $this->customer->id,
            'warehouse_id' => $this->warehouse->id,
            'sales_date' => '2026-12-26',
            'delivery_type' => 'separate',
        ], $overrides);
    }

    public function test_it_creates_draft_sale_using_selling_uom(): void
    {
        $item = $this->createTestItem();

        $sale = $this->salesService->createDraftSale([
            'customer_id' => $this->customer->id,
            'warehouse_id' => $this->warehouse->id,
            'sales_date' => '2026-12-26',
            'delivery_type' => 'separate',
            'items' => [
                [
                    'item_id' => $item->id,
                    'uom_id' => $this->sellingUom->id,
                    'quantity' => '2.0000',
                    'discount_amount' => '5.00',
                ],
            ],
        ], $this->actor);

        $saleItem = $sale->items->first();

        // Sale and item snapshots.
        $this->assertSame('draft', $sale->status);
        $this->assertSame($this->customer->id, $sale->customer_id);
        $this->assertSame($this->priceType->id, $sale->price_type_id);

        $this->assertSame($this->sellingUom->id, $saleItem->uom_id);
        $this->assertSame('2.0000', $saleItem->quantity);
        $this->assertSame('1.0000', $saleItem->uom_conversion);
        $this->assertSame('10.0000', $saleItem->unit_price);

        // Tax calculation (VAT-inclusive):
        // Gross: 2 x 10.00 = 20.00
        // Discount: 5.00
        // VAT-inclusive total: 15.00
        // Taxable amount: 13.39
        // VAT: 1.61

        $this->assertSame('VAT', $saleItem->tax_classification);
        $this->assertSame('12.0000', $saleItem->tax_rate);
        $this->assertSame('13.39', $saleItem->taxable_amount);
        $this->assertSame('1.61', $saleItem->tax_amount);
        $this->assertSame('15.00', $saleItem->line_total);

        $this->assertSame('20.00', $sale->subtotal);
        $this->assertSame('5.00', $sale->discount_amount);
        $this->assertSame('1.61', $sale->tax_amount);
        $this->assertSame('15.00', $sale->grand_total);

        $this->assertNotNull($saleItem->tax_configuration_id);

        // Inventory reservation remains in the base selling UOM.
        $reservation = InventoryReservation::query()
            ->where('sale_item_id', $saleItem->id)
            ->where('status', InventoryReservation::STATUS_ACTIVE)
            ->firstOrFail();

        $this->assertSame('2.0000', $reservation->quantity);
        $this->assertSame(
            $this->sellingUom->id,
            $reservation->base_uom_id
        );

        // Draft reservation does not deduct physical stock.
        $this->assertSame(
            '100.0000',
            InventoryStock::query()
                ->where('item_id', $item->id)
                ->where('warehouse_id', $this->warehouse->id)
                ->value('quantity')
        );
    }

    public function test_it_creates_draft_sale_using_purchase_uom(): void
    {
        $item = $this->createTestItem();

        $sale = $this->salesService->createDraftSale([
            'customer_id' => $this->customer->id,
            'warehouse_id' => $this->warehouse->id,
            'sales_date' => '2026-12-26',
            'delivery_type' => 'separate',
            'items' => [
                [
                    'item_id' => $item->id,
                    'uom_id' => $this->purchaseUom->id,
                    'quantity' => '2.0000',
                    'discount_amount' => '0.00',
                ],
            ],
        ], $this->actor);

        $saleItem = $sale->items->first();

        // One CASE contains 24 PIECES.
        $this->assertSame($this->purchaseUom->id, $saleItem->uom_id);
        $this->assertSame('2.0000', $saleItem->quantity);
        $this->assertSame('24.0000', $saleItem->uom_conversion);

        // Selling price is 10.00 per PIECE.
        // Purchase price is 10.00 x 24 = 240.00 per CASE.
        $this->assertSame('240.0000', $saleItem->unit_price);

        // Tax calculation (VAT-inclusive):
        // Gross: 2 x 240.00 = 480.00
        // Taxable amount: 428.57
        // VAT: 51.43
        // Total: 480.00

        $this->assertSame('VAT', $saleItem->tax_classification);
        $this->assertSame('12.0000', $saleItem->tax_rate);
        $this->assertSame('428.57', $saleItem->taxable_amount);
        $this->assertSame('51.43', $saleItem->tax_amount);
        $this->assertSame('480.00', $saleItem->line_total);

        $this->assertSame('480.00', $sale->subtotal);
        $this->assertSame('0.00', $sale->discount_amount);
        $this->assertSame('51.43', $sale->tax_amount);
        $this->assertSame('480.00', $sale->grand_total);

        // Inventory reservation must convert 2 CASE into 48 PIECES.
        $reservation = InventoryReservation::query()
            ->where('sale_item_id', $saleItem->id)
            ->where('status', InventoryReservation::STATUS_ACTIVE)
            ->firstOrFail();

        $this->assertSame('48.0000', $reservation->quantity);
        $this->assertSame(
            $this->sellingUom->id,
            $reservation->base_uom_id
        );

        // Reserving inventory must not deduct physical stock.
        $this->assertSame(
            '100.0000',
            InventoryStock::query()
                ->where('item_id', $item->id)
                ->where('warehouse_id', $this->warehouse->id)
                ->value('quantity')
        );
    }

    public function test_it_rejects_an_inactive_item(): void
    {
        $item = $this->createTestItem();
        $item->update(['is_active' => false]);

        try {
            $this->salesService->createDraftSale(
                $this->validSaleData([
                    'items' => [
                        [
                            'item_id' => $item->id,
                            'uom_id' => $item->selling_uom_id,
                            'quantity' => '1.0000',
                        ],
                    ],
                ]),
                $this->actor
            );

            $this->fail('Expected inactive item to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('items', $exception->errors());
        }

        $this->assertDatabaseCount('sales', 0);
    }

    public function test_it_rejects_an_invalid_uom_for_an_item(): void
    {
        $item = $this->createTestItem();
        $invalidUom = Uom::factory()->create();

        try {
            $this->salesService->createDraftSale(
                $this->validSaleData([
                    'items' => [
                        [
                            'item_id' => $item->id,
                            'uom_id' => $invalidUom->id,
                            'quantity' => '1.0000',
                        ],
                    ],
                ]),
                $this->actor
            );

            $this->fail('Expected invalid UOM to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'items.0.uom_id',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('sales', 0);
    }

    public function test_it_rejects_an_item_without_a_configured_price(): void
    {
        $item = $this->createTestItem();

        ItemPrice::query()
            ->where('item_id', $item->id)
            ->where('price_type_id', $this->priceType->id)
            ->delete();

        try {
            $this->salesService->createDraftSale(
                $this->validSaleData([
                    'items' => [
                        [
                            'item_id' => $item->id,
                            'uom_id' => $item->selling_uom_id,
                            'quantity' => '1.0000',
                        ],
                    ],
                ]),
                $this->actor
            );

            $this->fail('Expected missing item price to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'items.0.item_id',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('sales', 0);
    }

    public function test_it_rejects_an_item_without_an_active_tax_configuration(): void
    {
        $item = $this->createTestItem();

        TaxConfiguration::query()
            ->where('classification', $item->tax_classification)
            ->update(['is_active' => false]);

        try {
            $this->salesService->createDraftSale(
                $this->validSaleData([
                    'items' => [
                        [
                            'item_id' => $item->id,
                            'uom_id' => $item->selling_uom_id,
                            'quantity' => '1.0000',
                        ],
                    ],
                ]),
                $this->actor
            );

            $this->fail('Expected missing tax configuration to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'items.0.tax_classification',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('sales', 0);
    }

    public function test_it_rejects_zero_quantity(): void
    {
        $item = $this->createTestItem();

        try {
            $this->salesService->createDraftSale(
                $this->validSaleData([
                    'items' => [
                        [
                            'item_id' => $item->id,
                            'uom_id' => $item->selling_uom_id,
                            'quantity' => '0.0000',
                        ],
                    ],
                ]),
                $this->actor
            );

            $this->fail('Expected zero quantity to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'items.0',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('sales', 0);
    }

    public function test_it_rejects_a_discount_greater_than_the_gross_amount(): void
    {
        $item = $this->createTestItem();

        try {
            $this->salesService->createDraftSale(
                $this->validSaleData([
                    'items' => [
                        [
                            'item_id' => $item->id,
                            'uom_id' => $item->selling_uom_id,
                            'quantity' => '1.0000',
                            'discount_amount' => '1000.00',
                        ],
                    ],
                ]),
                $this->actor
            );

            $this->fail('Expected excessive discount to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'items.0',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('sales', 0);
    }
}