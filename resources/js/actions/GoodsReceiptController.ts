import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../wayfinder'
/**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
export const editPurchaseOrderItems = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editPurchaseOrderItems.url(args, options),
    method: 'get',
})

editPurchaseOrderItems.definition = {
    methods: ["get","head"],
    url: '/api/v1/{goodsReceipt}/purchase-order-items',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
editPurchaseOrderItems.url = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { goodsReceipt: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    goodsReceipt: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        goodsReceipt: args.goodsReceipt,
                }

    return editPurchaseOrderItems.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
editPurchaseOrderItems.get = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editPurchaseOrderItems.url(args, options),
    method: 'get',
})
/**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
editPurchaseOrderItems.head = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: editPurchaseOrderItems.url(args, options),
    method: 'head',
})

    /**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
    const editPurchaseOrderItemsForm = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: editPurchaseOrderItems.url(args, options),
        method: 'get',
    })

            /**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
        editPurchaseOrderItemsForm.get = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: editPurchaseOrderItems.url(args, options),
            method: 'get',
        })
            /**
* @see \GoodsReceiptController::editPurchaseOrderItems
 * @see [unknown]:0
 * @route '/api/v1/{goodsReceipt}/purchase-order-items'
 */
        editPurchaseOrderItemsForm.head = (args: { goodsReceipt: string | number } | [goodsReceipt: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: editPurchaseOrderItems.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    editPurchaseOrderItems.form = editPurchaseOrderItemsForm
const GoodsReceiptController = { editPurchaseOrderItems }

export default GoodsReceiptController