const Express = require('express');
const Router = Express.Router();
const InvoiceController = require('./invoice.controller');
const {isEmpty} = require('../../common/utils/helpers');
const {sendFailureMessage, sendSuccessData} = require('../../common/responders/apiResponder');
const {validationResult} = require('express-validator');
const InvoiceValidation = require('./invoice.validation');
const Authentication = require('../../common/middleware/authentication');

Router.use(Authentication());

/**
 * @route POST /api/invoices/create
 * @desc Create new invoice
 * @access Private
 * 
 * Postman Request:
 * POST http://localhost:5026/api/invoices/create
 * Headers:
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "customer_id": "cust_abc123",
 *     "items": [
 *         {
 *             "product_id": "prod_abc123",
 *             "quantity": 2,
 *             "price": 499
 *         },
 *         {
 *             "product_id": "prod_def456",
 *             "quantity": 1,
 *             "price": 299
 *         }
 *     ],
 *     "tax_rate": 18,
 *     "notes": "Thank you for your business!"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Invoice created successfully",
 *     "data": {
 *         "invoice_id": "inv_abc123",
 *         "invoice_number": "INV-2401-00001",
 *         "customer_details": {
 *             "name": "Arun Kumar",
 *             "phone": "+919876543210",
 *             "email": "arun@example.com"
 *         },
 *         "items": [
 *             {
 *                 "product_name": "Organic Fertilizer",
 *                 "quantity": 2,
 *                 "price": 499,
 *                 "item_total": 998
 *             },
 *             {
 *                 "product_name": "Seeds Pack",
 *                 "quantity": 1,
 *                 "price": 299,
 *                 "item_total": 299
 *             }
 *         ],
 *         "subtotal": 1297,
 *         "tax_rate": 18,
 *         "tax_amount": 233.46,
 *         "total": 1530.46,
 *         "status": "completed",
 *         "notes": "Thank you for your business!",
 *         "createdAt": "2024-01-15T10:30:00.000Z"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/create', InvoiceValidation.createInvoice(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await InvoiceController.create(request?.body, request?.body?.loggedUser);
            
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
 * @route GET /api/invoices/list
 * @desc Get invoices list
 * @access Private
 * 
 * Postman Request:
 * GET http://localhost:5000/api/invoices/list?page=1&limit=10&status=completed&customer_id=cust_abc123&start_date=2024-01-01&end_date=2024-01-31
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * Query Parameters:
 * - page: 1 (default)
 * - limit: 10 (default)
 * - status: completed (optional - draft, pending, completed, cancelled)
 * - customer_id: cust_abc123 (optional)
 * - search: INV-2401 (optional - search by invoice number or customer name)
 * - start_date: 2024-01-01 (optional)
 * - end_date: 2024-01-31 (optional)
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Invoices fetched successfully",
 *     "data": {
 *         "invoices": [
 *             {
 *                 "invoice_id": "inv_abc123",
 *                 "invoice_number": "INV-2401-00001",
 *                 "customer_details": {
 *                     "name": "Arun Kumar"
 *                 },
 *                 "total": 1530.46,
 *                 "status": "completed",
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
Router.get('/list', InvoiceValidation.listInvoices(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await InvoiceController.list(request?.query);
            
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
 * @route GET /api/invoices/detail/:invoiceId
 * @desc Get invoice details
 * @access Private
 * 
 * Postman Request:
 * GET http://localhost:5000/api/invoices/detail/inv_abc123
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * URL Parameters:
 * - invoiceId: inv_abc123
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Invoice details fetched successfully",
 *     "data": {
 *         "invoice_id": "inv_abc123",
 *         "invoice_number": "INV-2401-00001",
 *         "customer_details": {
 *             "name": "Arun Kumar",
 *             "phone": "+919876543210",
 *             "email": "arun@example.com"
 *         },
 *         "items": [
 *             {
 *                 "product_name": "Organic Fertilizer",
 *                 "quantity": 2,
 *                 "price": 499,
 *                 "item_total": 998
 *             },
 *             {
 *                 "product_name": "Seeds Pack",
 *                 "quantity": 1,
 *                 "price": 299,
 *                 "item_total": 299
 *             }
 *         ],
 *         "subtotal": 1297,
 *         "tax_rate": 18,
 *         "tax_amount": 233.46,
 *         "total": 1530.46,
 *         "status": "completed",
 *         "notes": "Thank you for your business!",
 *         "createdAt": "2024-01-15T10:30:00.000Z",
 *         "completed_at": "2024-01-15T10:30:00.000Z"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.get('/detail/:invoiceId', InvoiceValidation.invoiceDetail(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await InvoiceController.detail(request?.params?.invoiceId);
            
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
 * @route PATCH /api/invoices/update-status
 * @desc Update invoice status
 * @access Private
 * 
 * Postman Request:
 * PATCH http://localhost:5000/api/invoices/update-status
 * Headers:
 *   Content-Type: application/json
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * Body (raw JSON):
 * {
 *     "invoice_id": "inv_abc123",
 *     "status": "cancelled"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Invoice status updated successfully",
 *     "data": {
 *         "invoice_id": "inv_abc123",
 *         "status": "cancelled"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.patch('/update-status', InvoiceValidation.updateStatus(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await InvoiceController.updateStatus(request?.body);
            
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
 * @route POST /api/invoices/send-reminder/:invoiceId
 * @desc Send invoice reminder via SMS
 * @access Private
 * 
 * Postman Request:
 * POST http://localhost:5000/api/invoices/send-reminder/inv_abc123
 * Headers:
 *   Authorization: Bearer <token>
 *   x-consumer-username: user_user_abc123
 * 
 * URL Parameters:
 * - invoiceId: inv_abc123
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Invoice notification sent successfully",
 *     "data": {
 *         "sent": true,
 *         "sid": "SMabc123def456"
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/send-reminder/:invoiceId', InvoiceValidation.invoiceDetail(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await InvoiceController.sendReminder(request?.params?.invoiceId);
            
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

module.exports = Router;