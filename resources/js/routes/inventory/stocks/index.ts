import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import reorderLevel from './reorder-level'
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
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
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
 * @route '/admin/inventory/stocks'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
 * @route '/admin/inventory/stocks'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
 * @route '/admin/inventory/stocks'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
 * @route '/admin/inventory/stocks'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
 * @route '/admin/inventory/stocks'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::index
 * @see app/Http/Controllers/Admin/InventoryStockController.php:17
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
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
export const show = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/stocks/{item}/{warehouse}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
show.url = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                    warehouse: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                                warehouse: typeof args.warehouse === 'object'
                ? args.warehouse.id
                : args.warehouse,
                }

    return show.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace('{warehouse}', parsedArgs.warehouse.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
show.get = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
show.head = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
    const showForm = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
        showForm.get = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::show
 * @see app/Http/Controllers/Admin/InventoryStockController.php:97
 * @route '/admin/inventory/stocks/{item}/{warehouse}'
 */
        showForm.head = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
const stocks = {
    index: Object.assign(index, index),
show: Object.assign(show, show),
reorderLevel: Object.assign(reorderLevel, reorderLevel),
}

export default stocks