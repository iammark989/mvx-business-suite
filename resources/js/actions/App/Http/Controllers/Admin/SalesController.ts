import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/sales',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SalesController::index
 * @see app/Http/Controllers/Admin/SalesController.php:19
 * @route '/admin/sales'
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
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
export const searchCustomers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchCustomers.url(options),
    method: 'get',
})

searchCustomers.definition = {
    methods: ["get","head"],
    url: '/admin/sales/customers/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
searchCustomers.url = (options?: RouteQueryOptions) => {
    return searchCustomers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
searchCustomers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchCustomers.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
searchCustomers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: searchCustomers.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
    const searchCustomersForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: searchCustomers.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
        searchCustomersForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchCustomers.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SalesController::searchCustomers
 * @see app/Http/Controllers/Admin/SalesController.php:98
 * @route '/admin/sales/customers/search'
 */
        searchCustomersForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchCustomers.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    searchCustomers.form = searchCustomersForm
/**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/sales/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SalesController::create
 * @see app/Http/Controllers/Admin/SalesController.php:258
 * @route '/admin/sales/create'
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
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
 */
export const searchItems = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchItems.url(options),
    method: 'get',
})

searchItems.definition = {
    methods: ["get","head"],
    url: '/admin/sales/items/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
 */
searchItems.url = (options?: RouteQueryOptions) => {
    return searchItems.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
 */
searchItems.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchItems.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
 */
searchItems.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: searchItems.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
 */
    const searchItemsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: searchItems.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
 */
        searchItemsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchItems.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SalesController::searchItems
 * @see app/Http/Controllers/Admin/SalesController.php:135
 * @route '/admin/sales/items/search'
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
/**
* @see \App\Http\Controllers\Admin\SalesController::store
 * @see app/Http/Controllers/Admin/SalesController.php:314
 * @route '/admin/sales'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/sales',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::store
 * @see app/Http/Controllers/Admin/SalesController.php:314
 * @route '/admin/sales'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::store
 * @see app/Http/Controllers/Admin/SalesController.php:314
 * @route '/admin/sales'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::store
 * @see app/Http/Controllers/Admin/SalesController.php:314
 * @route '/admin/sales'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::store
 * @see app/Http/Controllers/Admin/SalesController.php:314
 * @route '/admin/sales'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
export const show = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/sales/{sale}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
show.url = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { sale: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { sale: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    sale: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        sale: typeof args.sale === 'object'
                ? args.sale.id
                : args.sale,
                }

    return show.definition.url
            .replace('{sale}', parsedArgs.sale.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
show.get = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
show.head = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
    const showForm = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
        showForm.get = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SalesController::show
 * @see app/Http/Controllers/Admin/SalesController.php:75
 * @route '/admin/sales/{sale}'
 */
        showForm.head = (args: { sale: number | { id: number } } | [sale: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
export const edit = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/sales/{sale}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
edit.url = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { sale: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    sale: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        sale: args.sale,
                }

    return edit.definition.url
            .replace('{sale}', parsedArgs.sale.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
edit.get = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
edit.head = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
    const editForm = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
        editForm.get = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SalesController::edit
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}/edit'
 */
        editForm.head = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\SalesController::update
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}'
 */
export const update = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/sales/{sale}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\SalesController::update
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}'
 */
update.url = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { sale: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    sale: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        sale: args.sale,
                }

    return update.definition.url
            .replace('{sale}', parsedArgs.sale.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SalesController::update
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}'
 */
update.put = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\SalesController::update
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}'
 */
    const updateForm = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SalesController::update
 * @see app/Http/Controllers/Admin/SalesController.php:0
 * @route '/admin/sales/{sale}'
 */
        updateForm.put = (args: { sale: string | number } | [sale: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const SalesController = { index, searchCustomers, create, searchItems, store, show, edit, update }

export default SalesController