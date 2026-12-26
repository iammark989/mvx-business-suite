<?php

namespace App\Services\Sales;

use App\Models\Customer;
use App\Models\Item;
use App\Models\ItemPrice;
use App\Models\PriceType;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalesNumberSequence;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\InventoryReservation;
use App\Models\UnservedItem;
use App\Services\InventoryService;
use App\Services\Inventory\InventoryReservationService;
use App\Services\Tax\TaxCalculationService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use Throwable;

class SalesService
{
    private const WALK_IN_CUSTOMER_CODE = 'CUST000001';

    public function __construct(
        private readonly InventoryReservationService $inventoryReservationService,
        private readonly TaxCalculationService $taxCalculationService,
        private readonly InventoryService $inventoryService,
    ) {}

    /**
     * Create a draft sale.
     *
     * Prices and taxes are calculated on the server.
     * Inventory is reserved after the sale items are created.
     */
    public function createDraftSale(
        array $data,
        User $actor
    ): Sale {
        if (! $actor->exists) {
            throw ValidationException::withMessages([
                'actor' => 'A valid authenticated user is required.',
            ]);
        }

        if (
            ! isset($data['warehouse_id'])
            || ! is_numeric($data['warehouse_id'])
            || (int) $data['warehouse_id'] <= 0
        ) {
            throw ValidationException::withMessages([
                'warehouse_id' => 'A valid warehouse is required.',
            ]);
        }

        if (
            ! isset($data['items'])
            || ! is_array($data['items'])
            || count($data['items']) === 0
        ) {
            throw ValidationException::withMessages([
                'items' => 'At least one sales item is required.',
            ]);
        }

        try {
            $salesDate = CarbonImmutable::parse(
                $data['sales_date'] ?? now()
            )->startOfDay();
        } catch (Throwable) {
            throw ValidationException::withMessages([
                'sales_date' => 'A valid sales date is required.',
            ]);
        }

        $salesDateString = $salesDate->toDateString();

        return DB::transaction(function () use (
            $data,
            $actor,
            $salesDate,
            $salesDateString
        ) {
            /*
             * Resolve customer and price type.
             */
            [$customer, $priceType] = $this->resolveCustomerAndPriceType(
                $data['customer_id'] ?? null
            );

            /*
             * Lock warehouse first.
             *
             * This follows the inventory locking convention:
             * warehouse -> sale -> sale items -> item -> stock -> reservations.
             */
            $warehouse = Warehouse::query()
                ->whereKey((int) $data['warehouse_id'])
                ->where('is_active', true)
                ->lockForUpdate()
                ->first();

            if (! $warehouse) {
                throw ValidationException::withMessages([
                    'warehouse_id' => 'The selected warehouse is unavailable.',
                ]);
            }

            /*
             * Validate and retrieve the requested items.
             */
            $requestedLines = collect($data['items'])->values();

            foreach ($requestedLines as $index => $line) {
                if (
                    ! is_array($line)
                    || ! isset($line['item_id'])
                    || ! is_numeric($line['item_id'])
                    || (int) $line['item_id'] <= 0
                ) {
                    throw ValidationException::withMessages([
                        "items.{$index}.item_id" => 'A valid item is required.',
                    ]);
                }

                if (
                    ! isset($line['uom_id'])
                    || ! is_numeric($line['uom_id'])
                    || (int) $line['uom_id'] <= 0
                ) {
                    throw ValidationException::withMessages([
                        "items.{$index}.uom_id" => 'A valid unit of measure is required.',
                    ]);
                }
            }

            $itemIds = $requestedLines
                ->pluck('item_id')
                ->map(fn ($id) => (int) $id)
                ->unique()
                ->values();

            $items = Item::query()
                ->whereIn('id', $itemIds)
                ->where('is_active', true)
                ->get()
                ->keyBy('id');

            if ($items->count() !== $itemIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected items are unavailable.',
                ]);
            }

            /*
             * Retrieve authoritative prices for the customer's price type.
             */
            $itemPrices = ItemPrice::query()
                ->whereIn('item_id', $itemIds)
                ->where('price_type_id', $priceType->id)
                ->get()
                ->keyBy('item_id');

            /*
             * Prepare all sales item snapshots.
             *
             * No frontend-submitted price or tax amount is trusted.
             */
            $preparedItems = [];

            $subtotal = '0.00';
            $totalDiscount = '0.00';
            $totalTax = '0.00';
            $grandTotal = '0.00';

            foreach ($requestedLines as $index => $line) {
                $itemId = (int) $line['item_id'];
                $uomId = (int) $line['uom_id'];

                /** @var Item $item */
                $item = $items->get($itemId);

                /** @var ItemPrice|null $itemPrice */
                $itemPrice = $itemPrices->get($itemId);

                if (! $itemPrice) {
                    throw ValidationException::withMessages([
                        "items.{$index}.item_id" =>
                            'No price is configured for this item and price type.',
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Determine the selected UOM and conversion ratio.
                |--------------------------------------------------------------------------
                |
                | Selling UOM is the base UOM used by inventory reservations.
                |
                */

                if ($uomId === (int) $item->selling_uom_id) {
                    $conversionRatio = '1.0000';
                } elseif ($uomId === (int) $item->purchase_uom_id) {
                    $purchaseQty = (string) $item->purchase_qty;
                    $sellingQty = (string) $item->selling_qty;

                    if (
                        bccomp($purchaseQty, '0.0000', 4) <= 0
                        || bccomp($sellingQty, '0.0000', 4) <= 0
                    ) {
                        throw ValidationException::withMessages([
                            "items.{$index}.uom_id" =>
                                'The item UOM conversion quantities must be greater than zero.',
                        ]);
                    }

                    $conversionRatio = bcdiv(
                        $sellingQty,
                        $purchaseQty,
                        4
                    );
                } else {
                    throw ValidationException::withMessages([
                        "items.{$index}.uom_id" =>
                            'The selected UOM is not valid for this item.',
                    ]);
                }

                /*
                 * ItemPrice.price is the price per selling UOM.
                 *
                 * Purchase UOM price:
                 * selling price x purchase conversion quantity.
                 */
                $sellingPrice = (string) $itemPrice->price;

                $unitPrice = bccomp(
                    $conversionRatio,
                    '1.0000',
                    4
                ) === 0
                    ? $sellingPrice
                    : $this->roundDecimal(
                        bcmul($sellingPrice, $conversionRatio, 8),
                        4
                    );

                $quantity = (string) ($line['quantity'] ?? '');

                $discountAmount = (string) (
                    $line['discount_amount'] ?? '0.00'
                );

                /*
                 * Retrieve tax configuration applicable to this item
                 * on the transaction date.
                 */
                try {
                    $taxConfiguration = $this->taxCalculationService
                        ->getConfiguration(
                            $item->tax_classification,
                            $salesDateString
                        );
                } catch (ModelNotFoundException) {
                    throw ValidationException::withMessages([
                        "items.{$index}.tax_classification" =>
                            'No active tax configuration exists for this item on the sales date.',
                    ]);
                }

                /*
                 * Calculate tax and line totals.
                 */
                try {
                    $calculation = $this->taxCalculationService->calculate(
                        $taxConfiguration,
                        $quantity,
                        $unitPrice,
                        $discountAmount
                    );
                } catch (InvalidArgumentException $exception) {
                    throw ValidationException::withMessages([
                        "items.{$index}" => $exception->getMessage(),
                    ]);
                }

                /*
                 * Calculate sale-level totals.
                 *
                 * taxable_amount is already net of discount.
                 * Add discount back to obtain gross subtotal.
                 */
                $grossAmount = bcadd(
                    $calculation['taxable_amount'],
                    $discountAmount,
                    2
                );

                $subtotal = bcadd($subtotal, $grossAmount, 2);

                $totalDiscount = bcadd(
                    $totalDiscount,
                    $discountAmount,
                    2
                );

                $totalTax = bcadd(
                    $totalTax,
                    $calculation['tax_amount'],
                    2
                );

                $grandTotal = bcadd(
                    $grandTotal,
                    $calculation['line_total'],
                    2
                );

                $preparedItems[] = [
                    'item_id' => $item->id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,
                    'uom_id' => $uomId,
                    'quantity' => $quantity,
                    'uom_conversion' => $conversionRatio,
                    'unit_price' => $unitPrice,
                    'discount_amount' => $discountAmount,
                    ...$calculation,
                    'fulfilled_quantity' => '0.0000',
                ];
            }

            /*
             * Generate the daily sales number.
             *
             * The sequence increment is inside this transaction.
             * A failed sale creation rolls it back.
             */
            $salesNumber = $this->generateSalesNumber(
                $salesDateString
            );

            /*
             * Create the draft sale.
             */
            $sale = Sale::query()->create([
                'sales_number' => $salesNumber,
                'customer_id' => $customer->id,
                'warehouse_id' => $warehouse->id,
                'sales_date' => $salesDateString,
                'status' => 'draft',
                'delivery_type' => $data['delivery_type'] ?? 'separate',
                'subtotal' => $subtotal,
                'discount_amount' => $totalDiscount,
                'tax_amount' => $totalTax,
                'grand_total' => $grandTotal,
                'created_by' => $actor->id,
                'price_type_id' => $priceType->id,
                'fulfillment_status' => 'pending',
                'notes' => $data['notes'] ?? null,
            ]);

            /*
             * Create sales item snapshots.
             */
            foreach ($preparedItems as $preparedItem) {
                $sale->items()->create($preparedItem);
            }

            /*
             * Reserve available inventory.
             *
             * The reservation service locks the sale and its items
             * and handles conversion into base selling UOM.
             *
             * Partial reservations are allowed by that service.
             */
            $this->inventoryReservationService->reserveDraftSale(
                $sale->id,
                $actor->id
            );

            return $sale->load([
                'customer',
                'warehouse',
                'priceType',
                'items.item',
                'items.uom',
                'items.taxConfiguration',
                'inventoryReservations',
            ]);
        }, 3);
    }

    /**
     * Resolve the selected customer and its active price type.
     *
     * When no customer is selected, use the configured walk-in customer.
     */
    private function resolveCustomerAndPriceType(
        mixed $customerId
    ): array {
        if ($customerId === '' || $customerId === null) {
            $customer = Customer::query()
                ->where('customer_code', self::WALK_IN_CUSTOMER_CODE)
                ->where('is_active', true)
                ->first();
        } else {
            if (! is_numeric($customerId) || (int) $customerId <= 0) {
                throw ValidationException::withMessages([
                    'customer_id' => 'The selected customer is invalid.',
                ]);
            }

            $customer = Customer::query()
                ->whereKey((int) $customerId)
                ->where('is_active', true)
                ->first();
        }

        if (! $customer) {
            throw ValidationException::withMessages([
                'customer_id' => 'The selected customer is unavailable.',
            ]);
        }

        $priceType = PriceType::query()
            ->whereKey($customer->price_type_id)
            ->where('is_active', true)
            ->first();

        if (! $priceType) {
            throw ValidationException::withMessages([
                'customer_id' =>
                    'The customer does not have an active price type.',
            ]);
        }

        return [$customer, $priceType];
    }

    /**
     * Generate the next daily sales number.
     *
     * Format: SO-YYYYMMDD-000001
     */
    private function generateSalesNumber(string $salesDate): string
    {
        DB::table('sales_number_sequences')->insertOrIgnore([
            'sales_date' => $salesDate,
            'last_number' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $sequence = SalesNumberSequence::query()
            ->whereDate('sales_date', $salesDate)
            ->lockForUpdate()
            ->firstOrFail();

        $nextNumber = $sequence->last_number + 1;

        if ($nextNumber > 999999) {
            throw ValidationException::withMessages([
                'sales_number' =>
                    'The daily sales number limit has been reached.',
            ]);
        }

        $sequence->update([
            'last_number' => $nextNumber,
        ]);

        $formattedDate = CarbonImmutable::parse($salesDate)
            ->format('Ymd');

        return 'SO-' . $formattedDate . '-'
            . str_pad((string) $nextNumber, 6, '0', STR_PAD_LEFT);
    }

    /**
     * Round a non-negative decimal to the requested scale.
     *
     * BCMath is used to avoid floating-point calculations.
     */
    private function roundDecimal(
        string $value,
        int $scale
    ): string {
        $factor = '1' . str_repeat('0', $scale);

        $scaledValue = bcmul($value, $factor, 8);

        $roundedValue = bcadd($scaledValue, '0.5', 0);

        return bcdiv($roundedValue, $factor, $scale);
    }

    /**
     * Confirm a draft sale using the actual fulfilled quantity of each item.
     *
     * Inventory reservations are consumed or released according to actual
     * fulfillment. Unserved quantities are preserved for later resolution.
     */
    public function confirmSale(
        int $saleId,
        array $fulfilledQuantities,
        User $actor
    ): Sale {
        if (! $actor->exists) {
            throw ValidationException::withMessages([
                'actor' => 'A valid authenticated user is required to confirm a sale.',
            ]);
        }

        // Read the warehouse ID first so we can follow warehouse-first locking.
        $initialSale = Sale::query()->findOrFail($saleId);

        return DB::transaction(function () use (
            $saleId,
            $fulfilledQuantities,
            $actor,
            $initialSale
        ) {
            $warehouse = Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($initialSale->warehouse_id);

            $activeCount = \App\Models\PhysicalInventoryCount::query()
                ->where('warehouse_id', $warehouse->id)
                ->where('status', 'IN_PROGRESS')
                ->lockForUpdate()
                ->first();

            if ($activeCount) {
                throw ValidationException::withMessages([
                    'warehouse' => 'Sales confirmation is blocked because a physical inventory count is in progress for this warehouse.',
                ]);
            }

            $sale = Sale::query()
                ->whereKey($saleId)
                ->lockForUpdate()
                ->firstOrFail();

            if ((int) $sale->warehouse_id !== (int) $warehouse->id) {
                throw ValidationException::withMessages([
                    'sale' => 'The sale warehouse changed during confirmation. Please retry.',
                ]);
            }

            if ($sale->status !== 'draft') {
                throw ValidationException::withMessages([
                    'sale' => 'Only draft sales can be confirmed.',
                ]);
            }

            $saleItems = SaleItem::query()
                ->where('sale_id', $sale->id)
                ->whereNull('voided_at')
                ->orderBy('item_id')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            if ($saleItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'sale' => 'A sale must contain at least one active item before confirmation.',
                ]);
            }

            /*
            * Validate the submitted fulfillment item IDs.
            * Every active sale item must have an explicit fulfillment quantity.
            */
            $expectedIds = $saleItems
                ->pluck('id')
                ->map(fn ($id) => (string) $id)
                ->sort()
                ->values()
                ->all();

            $submittedIds = collect(array_keys($fulfilledQuantities))
                ->map(fn ($id) => (string) $id)
                ->sort()
                ->values()
                ->all();

            if ($expectedIds !== $submittedIds) {
                throw ValidationException::withMessages([
                    'fulfilled_quantities' => 'A fulfillment quantity must be provided for every active sale item, and no unrelated sale item may be submitted.',
                ]);
            }

            $fullyFulfilledCount = 0;
            $zeroFulfilledCount = 0;

            foreach ($saleItems as $saleItem) {
                $inputQuantity = $fulfilledQuantities[$saleItem->id]
                    ?? $fulfilledQuantities[(string) $saleItem->id]
                    ?? null;

                if (
                    ! is_string($inputQuantity)
                    && ! is_int($inputQuantity)
                    && ! is_float($inputQuantity)
                ) {
                    throw ValidationException::withMessages([
                        'sale_item' => 'Each fulfilled quantity must be a valid non-negative number with up to four decimal places.',
                    ]);
                }

                $inputQuantity = trim((string) $inputQuantity);

                if (! preg_match('/^\d{1,11}(\.\d{1,4})?$/', $inputQuantity)) {
                    throw ValidationException::withMessages([
                        'sale_item' => 'Each fulfilled quantity must be a valid non-negative number with up to four decimal places.',
                    ]);
                }

                [$whole, $decimal] = array_pad(
                    explode('.', $inputQuantity, 2),
                    2,
                    ''
                );

                $fulfilledQuantity = $whole . '.'
                    . str_pad($decimal, 4, '0');

                $orderedQuantity = (string) $saleItem->quantity;

                if (
                    bccomp(
                        $fulfilledQuantity,
                        $orderedQuantity,
                        4
                    ) > 0
                ) {
                    throw ValidationException::withMessages([
                        'sale_item' => 'The fulfilled quantity cannot exceed the ordered quantity.',
                    ]);
                }

                /*
                * Convert selected sales UOM quantities into base selling UOM.
                */
                $conversionRatio = (string) $saleItem->uom_conversion;

                if (bccomp($conversionRatio, '0.0000', 4) <= 0) {
                    throw ValidationException::withMessages([
                        'sale_item' => 'The sales item has an invalid UOM conversion ratio.',
                    ]);
                }

                $requestedBaseQuantity = bcmul(
                    $orderedQuantity,
                    $conversionRatio,
                    4
                );

                $fulfilledBaseQuantity = bcmul(
                    $fulfilledQuantity,
                    $conversionRatio,
                    4
                );

                /*
                * Lock and inspect this sale item's reservations.
                */
                $reservations = InventoryReservation::query()
                    ->where('sale_id', $sale->id)
                    ->where('sale_item_id', $saleItem->id)
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                if (
                    $reservations->contains(
                        fn ($reservation) =>
                            $reservation->status
                            === InventoryReservation::STATUS_RECONCILIATION_REQUIRED
                    )
                ) {
                    throw ValidationException::withMessages([
                        'sale_item' => 'This sale item requires reservation reconciliation before confirmation.',
                    ]);
                }

                $activeReservations = $reservations->where(
                    'status',
                    InventoryReservation::STATUS_ACTIVE
                );

                $reservedBaseQuantity = '0.0000';

                foreach ($activeReservations as $reservation) {
                    $reservedBaseQuantity = bcadd(
                        $reservedBaseQuantity,
                        (string) $reservation->quantity,
                        4
                    );
                }

                if (
                    bccomp(
                        $fulfilledBaseQuantity,
                        $reservedBaseQuantity,
                        4
                    ) > 0
                ) {
                    throw ValidationException::withMessages([
                        'sale_item' => 'The fulfilled quantity exceeds this sale item’s active reservation.',
                    ]);
                }

                /*
                * Deduct only the actual fulfilled quantity.
                *
                * This method also protects reservations belonging to other sales.
                * It is called for zero fulfillment too, so the active PIC check
                * and reservation validation are still enforced.
                */
                $this->inventoryService->recordReservedSaleMovement(
                    saleId: $sale->id,
                    saleItemId: $saleItem->id,
                    itemId: $saleItem->item_id,
                    warehouseId: $sale->warehouse_id,
                    quantity: $fulfilledBaseQuantity,
                    referenceNumber: $sale->sales_number,
                    actor: $actor,
                    transactionDate: $sale->sales_date->toDateString(),
                    remarks: 'Sale confirmation',
                );

                /*
                * Store actual fulfilled quantity in the sales item's selected UOM.
                */
                $saleItem->update([
                    'fulfilled_quantity' => $fulfilledQuantity,
                ]);

                /*
                * Close this sale item's active reservation commitments.
                *
                * Positive fulfillment consumes the reservation.
                * Zero fulfillment releases it.
                */
                $reservationStatus = bccomp(
                    $fulfilledBaseQuantity,
                    '0.0000',
                    4
                ) > 0
                    ? InventoryReservation::STATUS_CONSUMED
                    : InventoryReservation::STATUS_RELEASED;

                foreach ($activeReservations as $reservation) {
                    $reservation->update([
                        'status' => $reservationStatus,
                        $reservationStatus === InventoryReservation::STATUS_CONSUMED
                            ? 'consumed_at'
                            : 'released_at' => now(),
                    ]);
                }

                /*
                * Record any unserved quantity in the base selling UOM.
                */
                $unservedBaseQuantity = bcsub(
                    $requestedBaseQuantity,
                    $fulfilledBaseQuantity,
                    4
                );

                if (bccomp($unservedBaseQuantity, '0.0000', 4) > 0) {
                    UnservedItem::query()->create([
                        'sale_id' => $sale->id,
                        'sale_item_id' => $saleItem->id,
                        'item_id' => $saleItem->item_id,
                        'warehouse_id' => $sale->warehouse_id,
                        'base_uom_id' => $saleItem->item->selling_uom_id
                            ?? Item::query()
                                ->whereKey($saleItem->item_id)
                                ->value('selling_uom_id'),
                        'requested_quantity' => $requestedBaseQuantity,
                        'served_quantity' => $fulfilledBaseQuantity,
                        'unserved_quantity' => $unservedBaseQuantity,
                        'reason_code' => 'stock_shortage',
                        'status' => UnservedItem::STATUS_OPEN,
                        'created_by' => $actor->id,
                    ]);
                }

                if (
                    bccomp(
                        $fulfilledQuantity,
                        $orderedQuantity,
                        4
                    ) === 0
                ) {
                    $fullyFulfilledCount++;
                }

                if (bccomp($fulfilledQuantity, '0.0000', 4) === 0) {
                    $zeroFulfilledCount++;
                }
            }

            /*
            * Determine the overall fulfillment status.
            */
            if ($fullyFulfilledCount === $saleItems->count()) {
                $fulfillmentStatus = 'fulfilled';
            } elseif ($zeroFulfilledCount === $saleItems->count()) {
                $fulfillmentStatus = 'unfulfilled';
            } else {
                $fulfillmentStatus = 'partially_fulfilled';
            }

            $sale->update([
                'status' => 'confirmed',
                'confirmed_by' => $actor->id,
                'confirmed_at' => now(),
                'fulfillment_status' => $fulfillmentStatus,
            ]);

            return $sale->fresh([
                'customer',
                'warehouse',
                'priceType',
                'items.item',
                'items.uom',
                'items.taxConfiguration',
                'inventoryReservations',
                'unservedItems',
            ]);
        }, 3);
    }

    /**
     * Void an individual item belonging to a draft sale.
     *
     * The sales item and its reservation history are preserved.
     */
    public function voidDraftSaleItem(
        int $saleId,
        int $saleItemId,
        User $actor,
        string $reason
    ): SaleItem {
        $reason = trim($reason);

        if ($reason === '' || mb_strlen($reason) > 255) {
            throw ValidationException::withMessages([
                'void_reason' =>
                    'A void reason is required and must not exceed 255 characters.',
            ]);
        }

        if (! $actor->exists) {
            throw ValidationException::withMessages([
                'actor' =>
                    'A valid authenticated user is required to void a sales item.',
            ]);
        }

        return DB::transaction(function () use (
            $saleId,
            $saleItemId,
            $actor,
            $reason
        ) {
            /*
             * Release reservations first.
             *
             * InventoryReservationService handles the warehouse-first
             * locking convention. Its transaction participates in
             * this outer transaction.
             */
            $this->inventoryReservationService
                ->releaseDraftSaleItemReservations(
                    $saleId,
                    $saleItemId
                );

            $sale = Sale::query()
                ->lockForUpdate()
                ->findOrFail($saleId);

            if ($sale->status !== 'draft') {
                throw ValidationException::withMessages([
                    'sale' =>
                        'Only draft sales can have individual items voided.',
                ]);
            }

            $saleItem = SaleItem::query()
                ->where('sale_id', $sale->id)
                ->lockForUpdate()
                ->findOrFail($saleItemId);

            if ($saleItem->voided_at !== null) {
                throw ValidationException::withMessages([
                    'sale_item' =>
                        'This sales item has already been voided.',
                ]);
            }

            $saleItem->update([
                'voided_at' => now(),
                'voided_by' => $actor->id,
                'void_reason' => $reason,
            ]);

            $this->recalculateDraftTotals($sale);

            return $saleItem->refresh();
        }, 3);
    }

    /**
     * Recalculate draft sale totals using active sales items only.
     */
    private function recalculateDraftTotals(Sale $sale): void
    {
        $items = SaleItem::query()
            ->where('sale_id', $sale->id)
            ->whereNull('voided_at')
            ->get([
                'taxable_amount',
                'discount_amount',
                'tax_amount',
                'line_total',
            ]);

        $subtotal = '0.00';
        $discountAmount = '0.00';
        $taxAmount = '0.00';
        $grandTotal = '0.00';

        foreach ($items as $item) {
            $grossAmount = bcadd(
                (string) $item->taxable_amount,
                (string) $item->discount_amount,
                2
            );

            $subtotal = bcadd($subtotal, $grossAmount, 2);

            $discountAmount = bcadd(
                $discountAmount,
                (string) $item->discount_amount,
                2
            );

            $taxAmount = bcadd(
                $taxAmount,
                (string) $item->tax_amount,
                2
            );

            $grandTotal = bcadd(
                $grandTotal,
                (string) $item->line_total,
                2
            );
        }

        $sale->update([
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'tax_amount' => $taxAmount,
            'grand_total' => $grandTotal,
        ]);
    }
}