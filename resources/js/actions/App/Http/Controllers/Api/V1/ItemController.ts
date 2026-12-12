import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
 */
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/api/v1/items/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
 */
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
 */
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
 */
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
 */
    const searchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: search.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
 */
        searchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: search.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\ItemController::search
 * @see app/Http/Controllers/Api/V1/ItemController.php:18
 * @route '/api/v1/items/search'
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
/**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
export const show = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/items/{item}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
show.url = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: args.item,
                }

    return show.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
show.get = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
show.head = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
    const showForm = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
        showForm.get = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\ItemController::show
 * @see app/Http/Controllers/Api/V1/ItemController.php:123
 * @route '/api/v1/items/{item}'
 */
        showForm.head = (args: { item: string | number } | [item: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
export const showByBarcode = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showByBarcode.url(args, options),
    method: 'get',
})

showByBarcode.definition = {
    methods: ["get","head"],
    url: '/api/v1/items/barcode/{barcode}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
showByBarcode.url = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { barcode: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    barcode: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        barcode: args.barcode,
                }

    return showByBarcode.definition.url
            .replace('{barcode}', parsedArgs.barcode.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
showByBarcode.get = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showByBarcode.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
showByBarcode.head = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showByBarcode.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
    const showByBarcodeForm = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showByBarcode.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
        showByBarcodeForm.get = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showByBarcode.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\ItemController::showByBarcode
 * @see app/Http/Controllers/Api/V1/ItemController.php:265
 * @route '/api/v1/items/barcode/{barcode}'
 */
        showByBarcodeForm.head = (args: { barcode: string | number } | [barcode: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showByBarcode.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showByBarcode.form = showByBarcodeForm
const ItemController = { search, show, showByBarcode }

export default ItemController