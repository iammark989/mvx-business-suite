import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/stocks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:14
 * @route '/admin/inventory/stocks'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
const InventoryStockController = { index }

export default InventoryStockController