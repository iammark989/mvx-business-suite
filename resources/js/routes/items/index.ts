import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/items',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\ItemController::index
 * @see app/Http/Controllers/Admin/ItemController.php:25
 * @route '/admin/items'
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
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/items/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\ItemController::create
 * @see app/Http/Controllers/Admin/ItemController.php:70
 * @route '/admin/items/create'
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
* @see \App\Http\Controllers\Admin\ItemController::store
 * @see app/Http/Controllers/Admin/ItemController.php:102
 * @route '/admin/items'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/items',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::store
 * @see app/Http/Controllers/Admin/ItemController.php:102
 * @route '/admin/items'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::store
 * @see app/Http/Controllers/Admin/ItemController.php:102
 * @route '/admin/items'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::store
 * @see app/Http/Controllers/Admin/ItemController.php:102
 * @route '/admin/items'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::store
 * @see app/Http/Controllers/Admin/ItemController.php:102
 * @route '/admin/items'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
export const edit = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/items/{item}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
edit.url = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { item: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                }

    return edit.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
edit.get = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
edit.head = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
    const editForm = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
        editForm.get = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\ItemController::edit
 * @see app/Http/Controllers/Admin/ItemController.php:250
 * @route '/admin/items/{item}/edit'
 */
        editForm.head = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\ItemController::update
 * @see app/Http/Controllers/Admin/ItemController.php:320
 * @route '/admin/items/{item}'
 */
export const update = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/items/{item}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::update
 * @see app/Http/Controllers/Admin/ItemController.php:320
 * @route '/admin/items/{item}'
 */
update.url = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { item: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                }

    return update.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::update
 * @see app/Http/Controllers/Admin/ItemController.php:320
 * @route '/admin/items/{item}'
 */
update.put = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::update
 * @see app/Http/Controllers/Admin/ItemController.php:320
 * @route '/admin/items/{item}'
 */
    const updateForm = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::update
 * @see app/Http/Controllers/Admin/ItemController.php:320
 * @route '/admin/items/{item}'
 */
        updateForm.put = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\ItemController::updateStatus
 * @see app/Http/Controllers/Admin/ItemController.php:539
 * @route '/admin/items/{item}/status'
 */
export const updateStatus = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateStatus.url(args, options),
    method: 'patch',
})

updateStatus.definition = {
    methods: ["patch"],
    url: '/admin/items/{item}/status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::updateStatus
 * @see app/Http/Controllers/Admin/ItemController.php:539
 * @route '/admin/items/{item}/status'
 */
updateStatus.url = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { item: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                }

    return updateStatus.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::updateStatus
 * @see app/Http/Controllers/Admin/ItemController.php:539
 * @route '/admin/items/{item}/status'
 */
updateStatus.patch = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateStatus.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::updateStatus
 * @see app/Http/Controllers/Admin/ItemController.php:539
 * @route '/admin/items/{item}/status'
 */
    const updateStatusForm = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateStatus.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::updateStatus
 * @see app/Http/Controllers/Admin/ItemController.php:539
 * @route '/admin/items/{item}/status'
 */
        updateStatusForm.patch = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
 */
export const importTemplate = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})

importTemplate.definition = {
    methods: ["get","head"],
    url: '/admin/items/import-template',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
 */
importTemplate.url = (options?: RouteQueryOptions) => {
    return importTemplate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
 */
importTemplate.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importTemplate.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
 */
importTemplate.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importTemplate.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
 */
    const importTemplateForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importTemplate.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
 */
        importTemplateForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importTemplate.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\ItemController::importTemplate
 * @see app/Http/Controllers/Admin/ItemController.php:557
 * @route '/admin/items/import-template'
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
* @see \App\Http\Controllers\Admin\ItemController::importMethod
 * @see app/Http/Controllers/Admin/ItemController.php:567
 * @route '/admin/items/import'
 */
export const importMethod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

importMethod.definition = {
    methods: ["post"],
    url: '/admin/items/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::importMethod
 * @see app/Http/Controllers/Admin/ItemController.php:567
 * @route '/admin/items/import'
 */
importMethod.url = (options?: RouteQueryOptions) => {
    return importMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::importMethod
 * @see app/Http/Controllers/Admin/ItemController.php:567
 * @route '/admin/items/import'
 */
importMethod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::importMethod
 * @see app/Http/Controllers/Admin/ItemController.php:567
 * @route '/admin/items/import'
 */
    const importMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: importMethod.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::importMethod
 * @see app/Http/Controllers/Admin/ItemController.php:567
 * @route '/admin/items/import'
 */
        importMethodForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: importMethod.url(options),
            method: 'post',
        })
    
    importMethod.form = importMethodForm
/**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
 */
export const importPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importPage.url(options),
    method: 'get',
})

importPage.definition = {
    methods: ["get","head"],
    url: '/admin/items/import',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
 */
importPage.url = (options?: RouteQueryOptions) => {
    return importPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
 */
importPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: importPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
 */
importPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: importPage.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
 */
    const importPageForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: importPage.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
 */
        importPageForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: importPage.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\ItemController::importPage
 * @see app/Http/Controllers/Admin/ItemController.php:584
 * @route '/admin/items/import'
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
const items = {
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

export default items