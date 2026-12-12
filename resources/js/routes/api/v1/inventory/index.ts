import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
 */
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/api/v1/inventory/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
 */
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
 */
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
 */
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
 */
    const searchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: search.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
 */
        searchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: search.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\InventoryController::search
 * @see app/Http/Controllers/Api/V1/InventoryController.php:17
 * @route '/api/v1/inventory/search'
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
const inventory = {
    search: Object.assign(search, search),
}

export default inventory