import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/admin/purchase-orders/items/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
    const searchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: search.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
        searchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: search.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::search
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:721
 * @route '/admin/purchase-orders/items/search'
 */
        searchForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: search.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    search.form = searchForm
const items = {
    search: Object.assign(search, search),
}

export default items