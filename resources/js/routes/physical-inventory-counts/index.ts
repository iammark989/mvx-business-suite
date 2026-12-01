import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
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
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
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
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
downloadTemplate.get = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadTemplate.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
downloadTemplate.head = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadTemplate.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
    const downloadTemplateForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadTemplate.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template'
 */
        downloadTemplateForm.get = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadTemplate.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::downloadTemplate
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:16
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
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:39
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
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:39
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
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:39
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
importMethod.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:39
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
    const importMethodForm = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: importMethod.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\PhysicalInventoryCountController::importMethod
 * @see app/Http/Controllers/Admin/PhysicalInventoryCountController.php:39
 * @route '/admin/inventory/physical-inventory-counts/{physicalInventoryCount}/import'
 */
        importMethodForm.post = (args: { physicalInventoryCount: number | { id: number } } | [physicalInventoryCount: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: importMethod.url(args, options),
            method: 'post',
        })
    
    importMethod.form = importMethodForm
const physicalInventoryCounts = {
    downloadTemplate: Object.assign(downloadTemplate, downloadTemplate),
import: Object.assign(importMethod, importMethod),
}

export default physicalInventoryCounts