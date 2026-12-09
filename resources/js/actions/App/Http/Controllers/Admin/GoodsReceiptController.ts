import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:22
 * @route '/admin/goods-receipts'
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
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:65
 * @route '/admin/goods-receipts/create'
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
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:72
 * @route '/admin/goods-receipts'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/goods-receipts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:72
 * @route '/admin/goods-receipts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:72
 * @route '/admin/goods-receipts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:72
 * @route '/admin/goods-receipts'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:72
 * @route '/admin/goods-receipts'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
export const purchaseOrderItems = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: purchaseOrderItems.url(args, options),
    method: 'get',
})

purchaseOrderItems.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
purchaseOrderItems.url = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return purchaseOrderItems.definition.url
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
purchaseOrderItems.get = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: purchaseOrderItems.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
purchaseOrderItems.head = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: purchaseOrderItems.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
    const purchaseOrderItemsForm = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: purchaseOrderItems.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
        purchaseOrderItemsForm.get = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: purchaseOrderItems.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:195
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
        purchaseOrderItemsForm.head = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: purchaseOrderItems.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    purchaseOrderItems.form = purchaseOrderItemsForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
export const show = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts/{goodsReceipt}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
show.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { goodsReceipt: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { goodsReceipt: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    goodsReceipt: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        goodsReceipt: typeof args.goodsReceipt === 'object'
                ? args.goodsReceipt.id
                : args.goodsReceipt,
                }

    return show.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
show.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
show.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
    const showForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
        showForm.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:265
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
        showForm.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
export const searchPurchaseOrders = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchPurchaseOrders.url(options),
    method: 'get',
})

searchPurchaseOrders.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts/purchase-orders/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
searchPurchaseOrders.url = (options?: RouteQueryOptions) => {
    return searchPurchaseOrders.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
searchPurchaseOrders.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchPurchaseOrders.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
searchPurchaseOrders.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: searchPurchaseOrders.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
    const searchPurchaseOrdersForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: searchPurchaseOrders.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
        searchPurchaseOrdersForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchPurchaseOrders.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::searchPurchaseOrders
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:311
 * @route '/admin/goods-receipts/purchase-orders/search'
 */
        searchPurchaseOrdersForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchPurchaseOrders.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    searchPurchaseOrders.form = searchPurchaseOrdersForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:360
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
export const post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

post.definition = {
    methods: ["post"],
    url: '/admin/goods-receipts/{goodsReceipt}/post',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:360
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
post.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { goodsReceipt: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { goodsReceipt: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    goodsReceipt: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        goodsReceipt: typeof args.goodsReceipt === 'object'
                ? args.goodsReceipt.id
                : args.goodsReceipt,
                }

    return post.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:360
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
post.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:360
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
    const postForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: post.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:360
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
        postForm.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: post.url(args, options),
            method: 'post',
        })
    
    post.form = postForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:283
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
export const cancel = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/admin/goods-receipts/{goodsReceipt}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:283
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
cancel.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { goodsReceipt: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { goodsReceipt: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    goodsReceipt: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        goodsReceipt: typeof args.goodsReceipt === 'object'
                ? args.goodsReceipt.id
                : args.goodsReceipt,
                }

    return cancel.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:283
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
cancel.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:283
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
    const cancelForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: cancel.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:283
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
        cancelForm.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: cancel.url(args, options),
            method: 'post',
        })
    
    cancel.form = cancelForm
const GoodsReceiptController = { index, create, store, purchaseOrderItems, show, searchPurchaseOrders, post, cancel }

export default GoodsReceiptController