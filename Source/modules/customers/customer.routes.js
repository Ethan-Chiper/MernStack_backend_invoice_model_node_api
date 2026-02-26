const Express = require('express');
const Router = Express.Router();
const CustomerController = require('./customer.controller');
const {isEmpty} = require('../../common/utils/helpers');
const {sendFailureMessage, sendSuccessData} = require('../../common/responders/apiResponder');
const {validationResult} = require('express-validator');
const CustomerValidation = require('./customer.validation');
const Authentication = require('../../common/middleware/authentication');

Router.use(Authentication());

/**
 * @route POST /api/customers/create
 * @desc Create new customer
 * @access Private
 * 
 * Postman Request:
 * POST http://localhost:5000/api/customers/create
 * Headers: 
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "name": "Arun Kumar",
 *     "mobile": {
 *         "country_code": "+91",
 *         "national_number": "9876543210"
 *     },
 *     "email": "arun@example.com",
 *     "address": {
 *         "line_1": "123 Main Street",
 *         "line_2": "Apt 4B",
 *         "city": "Mumbai",
 *         "state": "Maharashtra",
 *         "zipcode": "400001",
 *         "country": "India"
 *     },
 *     "gst_number": "27AAPFU0939F1ZV"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Customer created successfully",
 *     "data": {
 *         "customer_id": "cust_abc123",
 *         "name": {"full": "Arun Kumar"},
 *         "email": "arun@example.com",
 *         "mobile": {
 *             "country_code": "+91",
 *             "national_number": "9876543210",
 *             "is_verified": false
 *         },
 *         "address": {
 *             "line_1": "123 Main Street",
 *             "line_2": "Apt 4B",
 *             "city": "Mumbai",
 *             "state": "Maharashtra",
 *             "zipcode": "400001",
 *             "country": "India"
 *         },
 *         "gst_number": "27AAPFU0939F1ZV",
 *         "status": "active"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/create', CustomerValidation.createCustomer(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await CustomerController.create(request?.body);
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
 * @route GET /api/customers/list
 * @desc Get customers list
 * @access Private
 * 
 * Postman Request:
 * GET http://localhost:5000/api/customers/list?page=1&limit=10&search=arun&status=active
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * Query Parameters:
 * - page: 1 (default)
 * - limit: 10 (default)
 * - search: arun (optional)
 * - status: active (optional)
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Customers fetched successfully",
 *     "data": {
 *         "customers": [
 *             {
 *                 "customer_id": "cust_abc123",
 *                 "name": {"full": "Arun Kumar"},
 *                 "email": "arun@example.com",
 *                 "mobile": {
 *                     "country_code": "+91",
 *                     "national_number": "9876543210"
 *                 },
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
Router.get('/list', CustomerValidation.listCustomers(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await CustomerController.list(request?.query);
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
 * @route GET /api/customers/detail/:customerId
 * @desc Get customer details
 * @access Private
 * 
 * Postman Request:
 * GET http://localhost:5000/api/customers/detail/cust_abc123
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * URL Parameters:
 * - customerId: cust_abc123
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Customer details fetched successfully",
 *     "data": {
 *         "customer_id": "cust_abc123",
 *         "name": {"full": "Arun Kumar"},
 *         "mobile": {
 *             "country_code": "+91",
 *             "national_number": "9876543210",
 *             "is_verified": false
 *         },
 *         "email": "arun@example.com",
 *         "address": {
 *             "line_1": "123 Main Street",
 *             "line_2": "Apt 4B",
 *             "city": "Mumbai",
 *             "state": "Maharashtra",
 *             "zipcode": "400001",
 *             "country": "India"
 *         },
 *         "gst_number": "27AAPFU0939F1ZV",
 *         "status": "active",
 *         "createdAt": "2024-01-15T10:30:00.000Z"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.get('/detail/:customerId', CustomerValidation.customerDetail(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await CustomerController.detail(request?.params?.customerId);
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
 * @route PUT /api/customers/update
 * @desc Update customer
 * @access Private
 * 
 * Postman Request:
 * PUT http://localhost:5000/api/customers/update
 * Headers:
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "customer_id": "cust_abc123",
 *     "name": "Arun Kumar Updated",
 *     "address": {
 *         "line_1": "456 New Street",
 *         "city": "Delhi"
 *     }
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Customer updated successfully",
 *     "data": {
 *         "customer_id": "cust_abc123",
 *         "name": {"full": "Arun Kumar Updated"},
 *         "email": "arun@example.com",
 *         "address": {
 *             "line_1": "456 New Street",
 *             "line_2": "Apt 4B",
 *             "city": "Delhi",
 *             "state": "Maharashtra",
 *             "zipcode": "400001",
 *             "country": "India"
 *         }
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.put('/update', CustomerValidation.updateCustomer(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await CustomerController.update(request?.body);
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
 * @route DELETE /api/customers/delete/:customerId
 * @desc Delete customer
 * @access Private
 * 
 * Postman Request:
 * DELETE http://localhost:5000/api/customers/delete/cust_abc123
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * URL Parameters:
 * - customerId: cust_abc123
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Customer deleted successfully",
 *     "data": { "deleted": true },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 * 
 * Error Response:
 * {
 *     "error": true,
 *     "message": "Customer not found",
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.delete('/delete/:customerId', CustomerValidation.customerDetail(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await CustomerController.delete(request?.params?.customerId);
            if (error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        console.error('Error in delete customer route:', error);
        return sendFailureMessage(response, error.message, 500);
    }
});

module.exports = Router;