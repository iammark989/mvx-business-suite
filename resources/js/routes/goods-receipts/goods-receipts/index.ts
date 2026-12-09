import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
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
const goodsReceipts = {
    post: Object.assign(post, post),
}

export default goodsReceipts