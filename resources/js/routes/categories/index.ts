import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\CategoryController::index
 * @see app/Http/Controllers/Admin/CategoryController.php:21
 * @route '/admin/categories'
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
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/categories/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\CategoryController::create
 * @see app/Http/Controllers/Admin/CategoryController.php:68
 * @route '/admin/categories/create'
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
* @see \App\Http\Controllers\Admin\CategoryController::store
 * @see app/Http/Controllers/Admin/CategoryController.php:86
 * @route '/admin/categories'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/categories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::store
 * @see app/Http/Controllers/Admin/CategoryController.php:86
 * @route '/admin/categories'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::store
 * @see app/Http/Controllers/Admin/CategoryController.php:86
 * @route '/admin/categories'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::store
 * @see app/Http/Controllers/Admin/CategoryController.php:86
 * @route '/admin/categories'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::store
 * @see app/Http/Controllers/Admin/CategoryController.php:86
 * @route '/admin/categories'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
export const edit = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/categories/{category}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
edit.url = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        category: typeof args.category === 'object'
                ? args.category.id
                : args.category,
                }

    return edit.definition.url
            .replace('{category}', parsedArgs.category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
edit.get = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
edit.head = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
    const editForm = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
        editForm.get = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\CategoryController::edit
 * @see app/Http/Controllers/Admin/CategoryController.php:124
 * @route '/admin/categories/{category}/edit'
 */
        editForm.head = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\CategoryController::update
 * @see app/Http/Controllers/Admin/CategoryController.php:152
 * @route '/admin/categories/{category}'
 */
export const update = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/categories/{category}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::update
 * @see app/Http/Controllers/Admin/CategoryController.php:152
 * @route '/admin/categories/{category}'
 */
update.url = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        category: typeof args.category === 'object'
                ? args.category.id
                : args.category,
                }

    return update.definition.url
            .replace('{category}', parsedArgs.category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::update
 * @see app/Http/Controllers/Admin/CategoryController.php:152
 * @route '/admin/categories/{category}'
 */
update.put = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::update
 * @see app/Http/Controllers/Admin/CategoryController.php:152
 * @route '/admin/categories/{category}'
 */
    const updateForm = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::update
 * @see app/Http/Controllers/Admin/CategoryController.php:152
 * @route '/admin/categories/{category}'
 */
        updateForm.put = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\CategoryController::updateStatus
 * @see app/Http/Controllers/Admin/CategoryController.php:193
 * @route '/admin/categories/{category}/status'
 */
export const updateStatus = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateStatus.url(args, options),
    method: 'patch',
})

updateStatus.definition = {
    methods: ["patch"],
    url: '/admin/categories/{category}/status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::updateStatus
 * @see app/Http/Controllers/Admin/CategoryController.php:193
 * @route '/admin/categories/{category}/status'
 */
updateStatus.url = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        category: typeof args.category === 'object'
                ? args.category.id
                : args.category,
                }

    return updateStatus.definition.url
            .replace('{category}', parsedArgs.category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::updateStatus
 * @see app/Http/Controllers/Admin/CategoryController.php:193
 * @route '/admin/categories/{category}/status'
 */
updateStatus.patch = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateStatus.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::updateStatus
 * @see app/Http/Controllers/Admin/CategoryController.php:193
 * @route '/admin/categories/{category}/status'
 */
    const updateStatusForm = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateStatus.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::updateStatus
 * @see app/Http/Controllers/Admin/CategoryController.php:193
 * @route '/admin/categories/{category}/status'
 */
        updateStatusForm.patch = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
 */
export const importTemplate = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})

importTemplate.definition = {
    methods: ["get","head"],
    url: '/admin/categories/import-template',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
 */
importTemplate.url = (options?: RouteQueryOptions) => {
    return importTemplate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
 */
importTemplate.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
 */
importTemplate.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importTemplate.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
 */
    const importTemplateForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importTemplate.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
 */
        importTemplateForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importTemplate.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\CategoryController::importTemplate
 * @see app/Http/Controllers/Admin/CategoryController.php:238
 * @route '/admin/categories/import-template'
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
* @see \App\Http\Controllers\Admin\CategoryController::importMethod
 * @see app/Http/Controllers/Admin/CategoryController.php:251
 * @route '/admin/categories/import'
 */
export const importMethod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

importMethod.definition = {
    methods: ["post"],
    url: '/admin/categories/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::importMethod
 * @see app/Http/Controllers/Admin/CategoryController.php:251
 * @route '/admin/categories/import'
 */
importMethod.url = (options?: RouteQueryOptions) => {
    return importMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::importMethod
 * @see app/Http/Controllers/Admin/CategoryController.php:251
 * @route '/admin/categories/import'
 */
importMethod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::importMethod
 * @see app/Http/Controllers/Admin/CategoryController.php:251
 * @route '/admin/categories/import'
 */
    const importMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: importMethod.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::importMethod
 * @see app/Http/Controllers/Admin/CategoryController.php:251
 * @route '/admin/categories/import'
 */
        importMethodForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: importMethod.url(options),
            method: 'post',
        })
    
    importMethod.form = importMethodForm
/**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
 */
export const importPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importPage.url(options),
    method: 'get',
})

importPage.definition = {
    methods: ["get","head"],
    url: '/admin/categories/import',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
 */
importPage.url = (options?: RouteQueryOptions) => {
    return importPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
 */
importPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
 */
importPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importPage.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
 */
    const importPageForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importPage.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
 */
        importPageForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importPage.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\CategoryController::importPage
 * @see app/Http/Controllers/Admin/CategoryController.php:228
 * @route '/admin/categories/import'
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
const categories = {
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

export default categories