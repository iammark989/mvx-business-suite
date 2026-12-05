import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/purchase-orders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::index
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:20
 * @route '/admin/purchase-orders'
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
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/purchase-orders/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::create
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:36
 * @route '/admin/purchase-orders/create'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::store
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:55
 * @route '/admin/purchase-orders'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/purchase-orders',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::store
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:55
 * @route '/admin/purchase-orders'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::store
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:55
 * @route '/admin/purchase-orders'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::store
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:55
 * @route '/admin/purchase-orders'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::store
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:55
 * @route '/admin/purchase-orders'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
export const show = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/purchase-orders/{purchaseOrder}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
show.url = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { purchaseOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { purchaseOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    purchaseOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        purchaseOrder: typeof args.purchaseOrder === 'object'
                ? args.purchaseOrder.id
                : args.purchaseOrder,
                }

    return show.definition.url
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
show.get = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
show.head = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
    const showForm = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
        showForm.get = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::show
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:185
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
        showForm.head = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\PurchaseOrderController::update
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:192
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
export const update = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/purchase-orders/{purchaseOrder}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::update
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:192
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
update.url = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { purchaseOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { purchaseOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    purchaseOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        purchaseOrder: typeof args.purchaseOrder === 'object'
                ? args.purchaseOrder.id
                : args.purchaseOrder,
                }

    return update.definition.url
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::update
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:192
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
update.put = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::update
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:192
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
    const updateForm = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::update
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:192
 * @route '/admin/purchase-orders/{purchaseOrder}'
 */
        updateForm.put = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::submit
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:199
 * @route '/admin/purchase-orders/{purchaseOrder}/submit'
 */
export const submit = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/admin/purchase-orders/{purchaseOrder}/submit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::submit
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:199
 * @route '/admin/purchase-orders/{purchaseOrder}/submit'
 */
submit.url = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { purchaseOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { purchaseOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    purchaseOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        purchaseOrder: typeof args.purchaseOrder === 'object'
                ? args.purchaseOrder.id
                : args.purchaseOrder,
                }

    return submit.definition.url
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::submit
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:199
 * @route '/admin/purchase-orders/{purchaseOrder}/submit'
 */
submit.post = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::submit
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:199
 * @route '/admin/purchase-orders/{purchaseOrder}/submit'
 */
    const submitForm = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::submit
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:199
 * @route '/admin/purchase-orders/{purchaseOrder}/submit'
 */
        submitForm.post = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submit.url(args, options),
            method: 'post',
        })
    
    submit.form = submitForm
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
export const searchItems = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchItems.url(options),
    method: 'get',
})

searchItems.definition = {
    methods: ["get","head"],
    url: '/admin/purchase-orders/items/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
searchItems.url = (options?: RouteQueryOptions) => {
    return searchItems.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
searchItems.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchItems.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
searchItems.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: searchItems.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
    const searchItemsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: searchItems.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
        searchItemsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchItems.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PurchaseOrderController::searchItems
 * @see app/Http/Controllers/Admin/PurchaseOrderController.php:206
 * @route '/admin/purchase-orders/items/search'
 */
        searchItemsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchItems.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    searchItems.form = searchItemsForm
const PurchaseOrderController = { index, create, store, show, update, submit, searchItems }

export default PurchaseOrderController