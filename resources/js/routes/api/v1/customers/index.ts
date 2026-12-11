import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/customers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\CustomerController::index
 * @see app/Http/Controllers/Api/V1/CustomerController.php:16
 * @route '/api/v1/customers'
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
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
export const show = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/customers/{customer}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
show.url = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { customer: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    customer: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        customer: typeof args.customer === 'object'
                ? args.customer.id
                : args.customer,
                }

    return show.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
show.get = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
show.head = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
    const showForm = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
        showForm.get = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\CustomerController::show
 * @see app/Http/Controllers/Api/V1/CustomerController.php:73
 * @route '/api/v1/customers/{customer}'
 */
        showForm.head = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
export const credit = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: credit.url(args, options),
    method: 'get',
})

credit.definition = {
    methods: ["get","head"],
    url: '/api/v1/customers/{customer}/credit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
credit.url = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { customer: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    customer: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        customer: typeof args.customer === 'object'
                ? args.customer.id
                : args.customer,
                }

    return credit.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
credit.get = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: credit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
credit.head = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: credit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
    const creditForm = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: credit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
        creditForm.get = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: credit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\CustomerController::credit
 * @see app/Http/Controllers/Api/V1/CustomerController.php:111
 * @route '/api/v1/customers/{customer}/credit'
 */
        creditForm.head = (args: { customer: number | { id: number } } | [customer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: credit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    credit.form = creditForm
const customers = {
    index: Object.assign(index, index),
show: Object.assign(show, show),
credit: Object.assign(credit, credit),
}

export default customers