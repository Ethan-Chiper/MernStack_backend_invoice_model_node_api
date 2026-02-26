const Express = require('express');
const Router = Express.Router();
const ProductController = require('./product.controller');
const {isEmpty} = require('../../common/utils/helpers');
const {sendFailureMessage, sendSuccessData} = require('../../common/responders/apiResponder');
const {validationResult} = require('express-validator');
const ProductValidation = require('./product.validation');
const Authentication = require('../../common/middleware/authentication');

Router.use(Authentication());

/**
 * @route POST /api/products/create
 * @desc Create new product
 * @access Private
 * 
 * Postman Request:
 * POST http://localhost:5026/api/products/create
 * Headers:
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "name": "Organic Fertilizer",
 *     "description": "High-quality organic fertilizer for plants",
 *     "price": 499,
 *     "hsn_code": "310100",
 *     "tax_rate": 18,
 *     "unit": "kg",
 *     "stock_quantity": 100
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Product created successfully",
 *     "data": {
 *         "product_id": "prod_abc123",
 *         "name": "Organic Fertilizer",
 *         "description": "High-quality organic fertilizer for plants",
 *         "price": 499,
 *         "hsn_code": "310100",
 *         "tax_rate": 18,
 *         "unit": "kg",
 *         "stock_quantity": 100,
 *         "status": "active"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/create', ProductValidation.createProduct(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await ProductController.create(request?.body, request?.body?.loggedUser);
            if (!isEmpty(data) && error === false) {
                console.log("product");
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route GET /api/products/list
 * @desc Get products list
 * @access Private
 * 
 * Postman Request:
 * GET http://localhost:5000/api/products/list?page=1&limit=10&search=fertilizer&status=active
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * Query Parameters:
 * - page: 1 (default)
 * - limit: 10 (default)
 * - search: fertilizer (optional)
 * - status: active (default)
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Products fetched successfully",
 *     "data": {
 *         "products": [
 *             {
 *                 "product_id": "prod_abc123",
 *                 "name": "Organic Fertilizer",
 *                 "price": 499,
 *                 "hsn_code": "310100",
 *                 "tax_rate": 18,
 *                 "unit": "kg",
 *                 "status": "active",
 *                 "createdAt": "2024-01-15T10:30:00.000Z"
 *             }
 *         ],
 *         "pagination": {
 *             "page": 1,
 *             "limit": 10,
 *             "total": 1,
 *             "pages": 1
 *         }
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.get('/list', ProductValidation.listProducts(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await ProductController.list(request?.query);
            if (!isEmpty(data) && error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route GET /api/products/detail/:productId
 * @desc Get product details
 * @access Private
 * 
 * Postman Request:
 * GET http://localhost:5000/api/products/detail/prod_abc123
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * URL Parameters:
 * - productId: prod_abc123
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Product details fetched successfully",
 *     "data": {
 *         "product_id": "prod_abc123",
 *         "name": "Organic Fertilizer",
 *         "description": "High-quality organic fertilizer for plants",
 *         "price": 499,
 *         "hsn_code": "310100",
 *         "tax_rate": 18,
 *         "unit": "kg",
 *         "stock_quantity": 100,
 *         "status": "active",
 *         "createdAt": "2024-01-15T10:30:00.000Z"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.get('/detail/:productId', ProductValidation.productDetail(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await ProductController.detail(request?.params?.productId);
            if (!isEmpty(data) && error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route PUT /api/products/update
 * @desc Update product
 * @access Private
 * 
 * Postman Request:
 * PUT http://localhost:5000/api/products/update
 * Headers:
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "product_id": "prod_abc123",
 *     "name": "Organic Fertilizer Premium",
 *     "price": 599,
 *     "stock_quantity": 150
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Product updated successfully",
 *     "data": {
 *         "product_id": "prod_abc123",
 *         "name": "Organic Fertilizer Premium",
 *         "price": 599,
 *         "stock_quantity": 150
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.put('/update', ProductValidation.updateProduct(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await ProductController.update(request?.body);
            if (!isEmpty(data) && error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route PATCH /api/products/update-status
 * @desc Update product status
 * @access Private
 * 
 * Postman Request:
 * PATCH http://localhost:5000/api/products/update-status
 * Headers:
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "product_id": "prod_abc123",
 *     "status": "inactive"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Product status updated successfully",
 *     "data": {
 *         "product_id": "prod_abc123",
 *         "status": "inactive"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.patch('/update-status', ProductValidation.updateStatus(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await ProductController.updateStatus(request?.body);
            if (!isEmpty(data) && error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route DELETE /api/products/delete/:productId
 * @desc Delete product
 * @access Private
 * 
 * Postman Request:
 * DELETE http://localhost:5000/api/products/delete/prod_abc123
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * URL Parameters:
 * - productId: prod_abc123
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Product deleted successfully",
 *     "data": {"deleted": true},
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.delete('/delete/:productId', ProductValidation.productDetail(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await ProductController.delete(request?.params?.productId);
            if (error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

module.exports = Router;