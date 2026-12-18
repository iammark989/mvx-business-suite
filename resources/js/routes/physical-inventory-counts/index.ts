import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
export const downloadTemplate = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadTemplate.url(args, options),
    method: 'get',
})

downloadTemplate.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
downloadTemplate.url = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { physicalInventoryCount: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { physicalInventoryCount: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    physicalInventoryCount: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        physicalInventoryCount: typeof args.physicalInventoryCount === 'object'
                ? args.physicalInventoryCount.id
                : args.physicalInventoryCount,
                }

    return downloadTemplate.definition.url
            .replace('{physicalInventoryCount}', parsedArgs.physicalInventoryCount.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
downloadTemplate.get = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadTemplate.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
downloadTemplate.head = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadTemplate.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
    const downloadTemplateForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadTemplate.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
        downloadTemplateForm.get = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadTemplate.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:235
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
        downloadTemplateForm.head = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadTemplate.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    downloadTemplate.form = downloadTemplateForm
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:258
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
export const importMethod = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(args, options),
    method: 'post',
})

importMethod.definition = {
    methods: ["post"],
    url: '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:258
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
importMethod.url = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { physicalInventoryCount: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { physicalInventoryCount: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    physicalInventoryCount: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        physicalInventoryCount: typeof args.physicalInventoryCount === 'object'
                ? args.physicalInventoryCount.id
                : args.physicalInventoryCount,
                }

    return importMethod.definition.url
            .replace('{physicalInventoryCount}', parsedArgs.physicalInventoryCount.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:258
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
importMethod.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:258
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
    const importMethodForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: importMethod.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:258
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
        importMethodForm.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: importMethod.url(args, options),
            method: 'post',
        })
    
    importMethod.form = importMethodForm
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/physical-inventory-counts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::index
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:20
 * @route '/admin/inventory/physical-inventory-counts'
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
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::cancel
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:218
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel'
 */
export const cancel = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::cancel
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:218
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel'
 */
cancel.url = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { physicalInventoryCount: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { physicalInventoryCount: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    physicalInventoryCount: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        physicalInventoryCount: typeof args.physicalInventoryCount === 'object'
                ? args.physicalInventoryCount.id
                : args.physicalInventoryCount,
                }

    return cancel.definition.url
            .replace('{physicalInventoryCount}', parsedArgs.physicalInventoryCount.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::cancel
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:218
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel'
 */
cancel.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::cancel
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:218
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel'
 */
    const cancelForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: cancel.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::cancel
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:218
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel'
 */
        cancelForm.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: cancel.url(args, options),
            method: 'post',
        })
    
    cancel.form = cancelForm
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/physical-inventory-counts/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::create
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:91
 * @route '/admin/inventory/physical-inventory-counts/create'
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
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::store
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:106
 * @route '/admin/inventory/physical-inventory-counts'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/inventory/physical-inventory-counts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::store
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:106
 * @route '/admin/inventory/physical-inventory-counts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::store
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:106
 * @route '/admin/inventory/physical-inventory-counts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::store
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:106
 * @route '/admin/inventory/physical-inventory-counts'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::store
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:106
 * @route '/admin/inventory/physical-inventory-counts'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
export const show = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
show.url = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { physicalInventoryCount: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { physicalInventoryCount: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    physicalInventoryCount: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        physicalInventoryCount: typeof args.physicalInventoryCount === 'object'
                ? args.physicalInventoryCount.id
                : args.physicalInventoryCount,
                }

    return show.definition.url
            .replace('{physicalInventoryCount}', parsedArgs.physicalInventoryCount.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
show.get = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
show.head = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
    const showForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
        showForm.get = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::show
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:126
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}'
 */
        showForm.head = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::start
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:185
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/start'
 */
export const start = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

start.definition = {
    methods: ["post"],
    url: '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/start',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::start
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:185
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/start'
 */
start.url = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { physicalInventoryCount: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { physicalInventoryCount: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    physicalInventoryCount: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        physicalInventoryCount: typeof args.physicalInventoryCount === 'object'
                ? args.physicalInventoryCount.id
                : args.physicalInventoryCount,
                }

    return start.definition.url
            .replace('{physicalInventoryCount}', parsedArgs.physicalInventoryCount.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::start
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:185
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/start'
 */
start.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::start
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:185
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/start'
 */
    const startForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: start.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::start
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:185
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/start'
 */
        startForm.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: start.url(args, options),
            method: 'post',
        })
    
    start.form = startForm
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::post
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:202
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/post'
 */
export const post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

post.definition = {
    methods: ["post"],
    url: '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/post',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::post
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:202
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/post'
 */
post.url = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { physicalInventoryCount: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { physicalInventoryCount: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    physicalInventoryCount: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        physicalInventoryCount: typeof args.physicalInventoryCount === 'object'
                ? args.physicalInventoryCount.id
                : args.physicalInventoryCount,
                }

    return post.definition.url
            .replace('{physicalInventoryCount}', parsedArgs.physicalInventoryCount.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::post
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:202
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/post'
 */
post.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: post.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::post
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:202
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/post'
 */
    const postForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: post.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::post
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:202
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/post'
 */
        postForm.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: post.url(args, options),
            method: 'post',
        })
    
    post.form = postForm
const physicalInventoryCounts = {
    downloadTemplate: Object.assign(downloadTemplate, downloadTemplate),
import: Object.assign(importMethod, importMethod),
index: Object.assign(index, index),
cancel: Object.assign(cancel, cancel),
create: Object.assign(create, create),
store: Object.assign(store, store),
show: Object.assign(show, show),
start: Object.assign(start, start),
post: Object.assign(post, post),
}

export default physicalInventoryCounts