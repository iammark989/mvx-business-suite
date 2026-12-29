import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/unserved-items',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\UnservedItemController::index
 * @see app/Http/Controllers/Admin/UnservedItemController.php:19
 * @route '/admin/unserved-items'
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
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
export const show = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/{unservedItem}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
show.url = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { unservedItem: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { unservedItem: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    unservedItem: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        unservedItem: typeof args.unservedItem === 'object'
                ? args.unservedItem.id
                : args.unservedItem,
                }

    return show.definition.url
            .replace('{unservedItem}', parsedArgs.unservedItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
show.get = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
show.head = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
    const showForm = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
        showForm.get = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\UnservedItemController::show
 * @see app/Http/Controllers/Admin/UnservedItemController.php:102
 * @route '/admin/{unservedItem}'
 */
        showForm.head = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\UnservedItemController::fulfill
 * @see app/Http/Controllers/Admin/UnservedItemController.php:128
 * @route '/admin/{unservedItem}/fulfill'
 */
export const fulfill = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: fulfill.url(args, options),
    method: 'post',
})

fulfill.definition = {
    methods: ["post"],
    url: '/admin/{unservedItem}/fulfill',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\UnservedItemController::fulfill
 * @see app/Http/Controllers/Admin/UnservedItemController.php:128
 * @route '/admin/{unservedItem}/fulfill'
 */
fulfill.url = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { unservedItem: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { unservedItem: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    unservedItem: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        unservedItem: typeof args.unservedItem === 'object'
                ? args.unservedItem.id
                : args.unservedItem,
                }

    return fulfill.definition.url
            .replace('{unservedItem}', parsedArgs.unservedItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\UnservedItemController::fulfill
 * @see app/Http/Controllers/Admin/UnservedItemController.php:128
 * @route '/admin/{unservedItem}/fulfill'
 */
fulfill.post = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: fulfill.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\UnservedItemController::fulfill
 * @see app/Http/Controllers/Admin/UnservedItemController.php:128
 * @route '/admin/{unservedItem}/fulfill'
 */
    const fulfillForm = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: fulfill.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\UnservedItemController::fulfill
 * @see app/Http/Controllers/Admin/UnservedItemController.php:128
 * @route '/admin/{unservedItem}/fulfill'
 */
        fulfillForm.post = (args: { unservedItem: number | { id: number } } | [unservedItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: fulfill.url(args, options),
            method: 'post',
        })
    
    fulfill.form = fulfillForm
const UnservedItemController = { index, show, fulfill }

export default UnservedItemController