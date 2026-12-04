import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/brands',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\BrandController::index
 * @see app/Http/Controllers/Admin/BrandController.php:16
 * @route '/admin/brands'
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
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/brands/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\BrandController::create
 * @see app/Http/Controllers/Admin/BrandController.php:41
 * @route '/admin/brands/create'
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
* @see \App\Http\Controllers\Admin\BrandController::store
 * @see app/Http/Controllers/Admin/BrandController.php:46
 * @route '/admin/brands'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/brands',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::store
 * @see app/Http/Controllers/Admin/BrandController.php:46
 * @route '/admin/brands'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::store
 * @see app/Http/Controllers/Admin/BrandController.php:46
 * @route '/admin/brands'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::store
 * @see app/Http/Controllers/Admin/BrandController.php:46
 * @route '/admin/brands'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::store
 * @see app/Http/Controllers/Admin/BrandController.php:46
 * @route '/admin/brands'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
export const edit = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/brands/{brand}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
edit.url = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { brand: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { brand: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    brand: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        brand: typeof args.brand === 'object'
                ? args.brand.id
                : args.brand,
                }

    return edit.definition.url
            .replace('{brand}', parsedArgs.brand.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
edit.get = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
edit.head = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
    const editForm = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
        editForm.get = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\BrandController::edit
 * @see app/Http/Controllers/Admin/BrandController.php:63
 * @route '/admin/brands/{brand}/edit'
 */
        editForm.head = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\BrandController::update
 * @see app/Http/Controllers/Admin/BrandController.php:70
 * @route '/admin/brands/{brand}'
 */
export const update = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/brands/{brand}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::update
 * @see app/Http/Controllers/Admin/BrandController.php:70
 * @route '/admin/brands/{brand}'
 */
update.url = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { brand: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { brand: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    brand: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        brand: typeof args.brand === 'object'
                ? args.brand.id
                : args.brand,
                }

    return update.definition.url
            .replace('{brand}', parsedArgs.brand.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::update
 * @see app/Http/Controllers/Admin/BrandController.php:70
 * @route '/admin/brands/{brand}'
 */
update.put = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::update
 * @see app/Http/Controllers/Admin/BrandController.php:70
 * @route '/admin/brands/{brand}'
 */
    const updateForm = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::update
 * @see app/Http/Controllers/Admin/BrandController.php:70
 * @route '/admin/brands/{brand}'
 */
        updateForm.put = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\BrandController::updateStatus
 * @see app/Http/Controllers/Admin/BrandController.php:89
 * @route '/admin/brands/{brand}/status'
 */
export const updateStatus = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateStatus.url(args, options),
    method: 'patch',
})

updateStatus.definition = {
    methods: ["patch"],
    url: '/admin/brands/{brand}/status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::updateStatus
 * @see app/Http/Controllers/Admin/BrandController.php:89
 * @route '/admin/brands/{brand}/status'
 */
updateStatus.url = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { brand: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { brand: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    brand: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        brand: typeof args.brand === 'object'
                ? args.brand.id
                : args.brand,
                }

    return updateStatus.definition.url
            .replace('{brand}', parsedArgs.brand.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::updateStatus
 * @see app/Http/Controllers/Admin/BrandController.php:89
 * @route '/admin/brands/{brand}/status'
 */
updateStatus.patch = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateStatus.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::updateStatus
 * @see app/Http/Controllers/Admin/BrandController.php:89
 * @route '/admin/brands/{brand}/status'
 */
    const updateStatusForm = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateStatus.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::updateStatus
 * @see app/Http/Controllers/Admin/BrandController.php:89
 * @route '/admin/brands/{brand}/status'
 */
        updateStatusForm.patch = (args: { brand: number | { id: number } } | [brand: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateStatus.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateStatus.form = updateStatusForm
/**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
 */
export const importTemplate = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})

importTemplate.definition = {
    methods: ["get","head"],
    url: '/admin/brands/import-template',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
 */
importTemplate.url = (options?: RouteQueryOptions) => {
    return importTemplate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
 */
importTemplate.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
 */
importTemplate.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importTemplate.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
 */
    const importTemplateForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importTemplate.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
 */
        importTemplateForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importTemplate.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\BrandController::importTemplate
 * @see app/Http/Controllers/Admin/BrandController.php:112
 * @route '/admin/brands/import-template'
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
* @see \App\Http\Controllers\Admin\BrandController::importMethod
 * @see app/Http/Controllers/Admin/BrandController.php:122
 * @route '/admin/brands/import'
 */
export const importMethod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

importMethod.definition = {
    methods: ["post"],
    url: '/admin/brands/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::importMethod
 * @see app/Http/Controllers/Admin/BrandController.php:122
 * @route '/admin/brands/import'
 */
importMethod.url = (options?: RouteQueryOptions) => {
    return importMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::importMethod
 * @see app/Http/Controllers/Admin/BrandController.php:122
 * @route '/admin/brands/import'
 */
importMethod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::importMethod
 * @see app/Http/Controllers/Admin/BrandController.php:122
 * @route '/admin/brands/import'
 */
    const importMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: importMethod.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::importMethod
 * @see app/Http/Controllers/Admin/BrandController.php:122
 * @route '/admin/brands/import'
 */
        importMethodForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: importMethod.url(options),
            method: 'post',
        })
    
    importMethod.form = importMethodForm
/**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
export const importPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importPage.url(options),
    method: 'get',
})

importPage.definition = {
    methods: ["get","head"],
    url: '/admin/brands/import',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
importPage.url = (options?: RouteQueryOptions) => {
    return importPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
importPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
importPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importPage.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
    const importPageForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importPage.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
        importPageForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importPage.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\BrandController::importPage
 * @see app/Http/Controllers/Admin/BrandController.php:105
 * @route '/admin/brands/import'
 */
        importPageForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importPage.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    importPage.form = importPageForm
const brands = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
updateStatus: Object.assign(updateStatus, updateStatus),
importTemplate: Object.assign(importTemplate, importTemplate),
import: Object.assign(importMethod, importMethod),
importPage: Object.assign(importPage, importPage),
}

export default brands