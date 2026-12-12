import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InventoryStockController::update
 * @see app/Http/Controllers/Admin/InventoryStockController.php:133
 * @route '/admin/inventory/stocks/{item}/{warehouse}/reorder-level'
 */
export const update = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/inventory/stocks/{item}/{warehouse}/reorder-level',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::update
 * @see app/Http/Controllers/Admin/InventoryStockController.php:133
 * @route '/admin/inventory/stocks/{item}/{warehouse}/reorder-level'
 */
update.url = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace('{warehouse}', parsedArgs.warehouse.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InventoryStockController::update
 * @see app/Http/Controllers/Admin/InventoryStockController.php:133
 * @route '/admin/inventory/stocks/{item}/{warehouse}/reorder-level'
 */
update.patch = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Admin\InventoryStockController::update
 * @see app/Http/Controllers/Admin/InventoryStockController.php:133
 * @route '/admin/inventory/stocks/{item}/{warehouse}/reorder-level'
 */
    const updateForm = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\InventoryStockController::update
 * @see app/Http/Controllers/Admin/InventoryStockController.php:133
 * @route '/admin/inventory/stocks/{item}/{warehouse}/reorder-level'
 */
        updateForm.patch = (args: { item: number | { id: number }, warehouse: number | { id: number } } | [item: number | { id: number }, warehouse: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const reorderLevel = {
    update: Object.assign(update, update),
}

export default reorderLevel