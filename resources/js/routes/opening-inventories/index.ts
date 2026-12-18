import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/opening-inventories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::index
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:19
 * @route '/admin/inventory/opening-inventories'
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
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/opening-inventories/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::create
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:77
 * @route '/admin/inventory/opening-inventories/create'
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
* @see \App\Http\Controllers\Admin\OpeningInventoryController::store
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:91
 * @route '/admin/inventory/opening-inventories'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/inventory/opening-inventories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::store
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:91
 * @route '/admin/inventory/opening-inventories'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::store
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:91
 * @route '/admin/inventory/opening-inventories'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::store
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:91
 * @route '/admin/inventory/opening-inventories'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::store
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:91
 * @route '/admin/inventory/opening-inventories'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
export const show = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/opening-inventories/{openingInventory}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
show.url = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { openingInventory: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { openingInventory: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    openingInventory: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        openingInventory: typeof args.openingInventory === 'object'
                ? args.openingInventory.id
                : args.openingInventory,
                }

    return show.definition.url
            .replace('{openingInventory}', parsedArgs.openingInventory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
show.get = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
show.head = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
    const showForm = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
        showForm.get = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::show
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:107
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
        showForm.head = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
export const edit = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/opening-inventories/{openingInventory}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
edit.url = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { openingInventory: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { openingInventory: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    openingInventory: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        openingInventory: typeof args.openingInventory === 'object'
                ? args.openingInventory.id
                : args.openingInventory,
                }

    return edit.definition.url
            .replace('{openingInventory}', parsedArgs.openingInventory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
edit.get = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
edit.head = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
    const editForm = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
        editForm.get = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::edit
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:124
 * @route '/admin/inventory/opening-inventories/{openingInventory}/edit'
 */
        editForm.head = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\OpeningInventoryController::update
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:152
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
export const update = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/inventory/opening-inventories/{openingInventory}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::update
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:152
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
update.url = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { openingInventory: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { openingInventory: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    openingInventory: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        openingInventory: typeof args.openingInventory === 'object'
                ? args.openingInventory.id
                : args.openingInventory,
                }

    return update.definition.url
            .replace('{openingInventory}', parsedArgs.openingInventory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::update
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:152
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
update.put = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::update
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:152
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
    const updateForm = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::update
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:152
 * @route '/admin/inventory/opening-inventories/{openingInventory}'
 */
        updateForm.put = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\OpeningInventoryController::post
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:169
 * @route '/admin/inventory/opening-inventories/{openingInventory}/post'
 */
export const post = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

post.definition = {
    methods: ["post"],
    url: '/admin/inventory/opening-inventories/{openingInventory}/post',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::post
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:169
 * @route '/admin/inventory/opening-inventories/{openingInventory}/post'
 */
post.url = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { openingInventory: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { openingInventory: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    openingInventory: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        openingInventory: typeof args.openingInventory === 'object'
                ? args.openingInventory.id
                : args.openingInventory,
                }

    return post.definition.url
            .replace('{openingInventory}', parsedArgs.openingInventory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::post
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:169
 * @route '/admin/inventory/opening-inventories/{openingInventory}/post'
 */
post.post = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::post
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:169
 * @route '/admin/inventory/opening-inventories/{openingInventory}/post'
 */
    const postForm = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: post.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::post
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:169
 * @route '/admin/inventory/opening-inventories/{openingInventory}/post'
 */
        postForm.post = (args: { openingInventory: number | { id: number } } | [openingInventory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: post.url(args, options),
            method: 'post',
        })
    
    post.form = postForm
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
export const importMethod = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importMethod.url(options),
    method: 'get',
})

importMethod.definition = {
    methods: ["get","head"],
    url: '/admin/admin/inventory/opening-inventories/import',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
importMethod.url = (options?: RouteQueryOptions) => {
    return importMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
importMethod.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importMethod.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
importMethod.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importMethod.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
    const importMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importMethod.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
        importMethodForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importMethod.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importMethod
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:246
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
        importMethodForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importMethod.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    importMethod.form = importMethodForm
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
export const importTemplate = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})

importTemplate.definition = {
    methods: ["get","head"],
    url: '/admin/admin/inventory/opening-inventories/import-template',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
importTemplate.url = (options?: RouteQueryOptions) => {
    return importTemplate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
importTemplate.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
importTemplate.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importTemplate.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
    const importTemplateForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importTemplate.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
        importTemplateForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importTemplate.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::importTemplate
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:255
 * @route '/admin/admin/inventory/opening-inventories/import-template'
 */
        importTemplateForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importTemplate.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    importTemplate.form = importTemplateForm
/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::uploadImport
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:200
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
export const uploadImport = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadImport.url(options),
    method: 'post',
})

uploadImport.definition = {
    methods: ["post"],
    url: '/admin/admin/inventory/opening-inventories/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::uploadImport
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:200
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
uploadImport.url = (options?: RouteQueryOptions) => {
    return uploadImport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::uploadImport
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:200
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
uploadImport.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadImport.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::uploadImport
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:200
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
    const uploadImportForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: uploadImport.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\OpeningInventoryController::uploadImport
 * @see app/Http/Controllers/Admin/OpeningInventoryController.php:200
 * @route '/admin/admin/inventory/opening-inventories/import'
 */
        uploadImportForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: uploadImport.url(options),
            method: 'post',
        })
    
    uploadImport.form = uploadImportForm
const openingInventories = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
show: Object.assign(show, show),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
post: Object.assign(post, post),
import: Object.assign(importMethod, importMethod),
importTemplate: Object.assign(importTemplate, importTemplate),
uploadImport: Object.assign(uploadImport, uploadImport),
}

export default openingInventories