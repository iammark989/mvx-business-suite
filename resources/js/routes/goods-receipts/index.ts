import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import purchaseOrders from './purchase-orders'
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
 * @route '/admin/goods-receipts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
 * @route '/admin/goods-receipts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
 * @route '/admin/goods-receipts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
 * @route '/admin/goods-receipts'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
 * @route '/admin/goods-receipts'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::index
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:23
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
 * @route '/admin/goods-receipts/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
 * @route '/admin/goods-receipts/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
 * @route '/admin/goods-receipts/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
 * @route '/admin/goods-receipts/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
 * @route '/admin/goods-receipts/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::create
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:76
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:83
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:83
 * @route '/admin/goods-receipts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:83
 * @route '/admin/goods-receipts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:83
 * @route '/admin/goods-receipts'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::store
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:83
 * @route '/admin/goods-receipts'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
purchaseOrderItems.get = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: purchaseOrderItems.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
purchaseOrderItems.head = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: purchaseOrderItems.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
    const purchaseOrderItemsForm = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: purchaseOrderItems.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
 * @route '/admin/goods-receipts/purchase-orders/{purchaseOrder}/items'
 */
        purchaseOrderItemsForm.get = (args: { purchaseOrder: number | { id: number } } | [purchaseOrder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: purchaseOrderItems.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::purchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:493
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
* @see \App\Http\Controllers\Admin\GoodsReceiptController::update
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:204
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
export const update = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/goods-receipts/{goodsReceipt}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::update
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:204
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
update.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::update
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:204
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
update.put = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::update
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:204
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
    const updateForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::update
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:204
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
        updateForm.put = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\GoodsReceiptController::submit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:361
 * @route '/admin/goods-receipts/{goodsReceipt}/submit'
 */
export const submit = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/admin/goods-receipts/{goodsReceipt}/submit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::submit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:361
 * @route '/admin/goods-receipts/{goodsReceipt}/submit'
 */
submit.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return submit.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::submit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:361
 * @route '/admin/goods-receipts/{goodsReceipt}/submit'
 */
submit.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::submit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:361
 * @route '/admin/goods-receipts/{goodsReceipt}/submit'
 */
    const submitForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::submit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:361
 * @route '/admin/goods-receipts/{goodsReceipt}/submit'
 */
        submitForm.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submit.url(args, options),
            method: 'post',
        })
    
    submit.form = submitForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::returnMethod
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:444
 * @route '/admin/goods-receipts/{goodsReceipt}/return'
 */
export const returnMethod = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: returnMethod.url(args, options),
    method: 'post',
})

returnMethod.definition = {
    methods: ["post"],
    url: '/admin/goods-receipts/{goodsReceipt}/return',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::returnMethod
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:444
 * @route '/admin/goods-receipts/{goodsReceipt}/return'
 */
returnMethod.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return returnMethod.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::returnMethod
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:444
 * @route '/admin/goods-receipts/{goodsReceipt}/return'
 */
returnMethod.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: returnMethod.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::returnMethod
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:444
 * @route '/admin/goods-receipts/{goodsReceipt}/return'
 */
    const returnMethodForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: returnMethod.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::returnMethod
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:444
 * @route '/admin/goods-receipts/{goodsReceipt}/return'
 */
        returnMethodForm.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: returnMethod.url(args, options),
            method: 'post',
        })
    
    returnMethod.form = returnMethodForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:583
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:583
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:583
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
cancel.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:583
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
    const cancelForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: cancel.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::cancel
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:583
 * @route '/admin/goods-receipts/{goodsReceipt}/cancel'
 */
        cancelForm.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: cancel.url(args, options),
            method: 'post',
        })
    
    cancel.form = cancelForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:661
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:661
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:661
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
post.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:661
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
    const postForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: post.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::post
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:661
 * @route '/admin/goods-receipts/{goodsReceipt}/post'
 */
        postForm.post = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: post.url(args, options),
            method: 'post',
        })
    
    post.form = postForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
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
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
show.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
show.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
    const showForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
 * @route '/admin/goods-receipts/{goodsReceipt}'
 */
        showForm.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::show
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:563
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
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
export const edit = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts/{goodsReceipt}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
edit.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return edit.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
edit.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
edit.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
    const editForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
        editForm.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::edit
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:340
 * @route '/admin/goods-receipts/{goodsReceipt}/edit'
 */
        editForm.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
export const editPurchaseOrderItems = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editPurchaseOrderItems.url(args, options),
    method: 'get',
})

editPurchaseOrderItems.definition = {
    methods: ["get","head"],
    url: '/admin/goods-receipts/{goodsReceipt}/purchase-order-items',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
editPurchaseOrderItems.url = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return editPurchaseOrderItems.definition.url
            .replace('{goodsReceipt}', parsedArgs.goodsReceipt.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
editPurchaseOrderItems.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editPurchaseOrderItems.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
editPurchaseOrderItems.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: editPurchaseOrderItems.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
    const editPurchaseOrderItemsForm = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: editPurchaseOrderItems.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
        editPurchaseOrderItemsForm.get = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: editPurchaseOrderItems.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\GoodsReceiptController::editPurchaseOrderItems
 * @see app/Http/Controllers/Admin/GoodsReceiptController.php:803
 * @route '/admin/goods-receipts/{goodsReceipt}/purchase-order-items'
 */
        editPurchaseOrderItemsForm.head = (args: { goodsReceipt: number | { id: number } } | [goodsReceipt: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: editPurchaseOrderItems.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    editPurchaseOrderItems.form = editPurchaseOrderItemsForm
const goodsReceipts = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
purchaseOrders: Object.assign(purchaseOrders, purchaseOrders),
purchaseOrderItems: Object.assign(purchaseOrderItems, purchaseOrderItems),
update: Object.assign(update, update),
submit: Object.assign(submit, submit),
return: Object.assign(returnMethod, returnMethod),
cancel: Object.assign(cancel, cancel),
post: Object.assign(post, post),
show: Object.assign(show, show),
edit: Object.assign(edit, edit),
editPurchaseOrderItems: Object.assign(editPurchaseOrderItems, editPurchaseOrderItems),
}

export default goodsReceipts