const {check} = require('express-validator');

const InvoiceValidation = {
    createInvoice: () => {
        return [
            check('customer_id', 'Customer ID is required').notEmpty().trim(),
            check('items', 'At least one item is required').isArray({min: 1}),
            check('items.*.product_id', 'Product ID is required for each item').notEmpty().trim(),
            check('items.*.quantity', 'Quantity must be at least 1').isInt({min: 1}),
            check('items.*.price', 'Price must be a positive number').isFloat({min: 0}),
            check('tax_rate', 'Tax rate must be between 0 and 100').optional().isFloat({min: 0, max: 100}),
            check('notes', 'Notes cannot exceed 500 characters').optional().isLength({max: 500})
        ];
    },

    listInvoices: () => {
        return [
            check('page', 'Page must be a positive integer').optional().isInt({min: 1}),
            check('limit', 'Limit must be between 1 and 100').optional().isInt({min: 1, max: 100}),
            check('status', 'Invalid status').optional().isIn(['draft', 'pending', 'completed', 'cancelled']),
            check('start_date', 'Invalid start date').optional().isISO8601(),
            check('end_date', 'Invalid end date').optional().isISO8601()
        ];
    },

    updateStatus: () => {
        return [
            check('invoice_id', 'Invoice ID is required').notEmpty().trim(),
            check('status', 'Status is required').notEmpty().isIn(['draft', 'pending', 'completed', 'cancelled'])
        ];
    },

    invoiceDetail: () => {
        return [
            check('invoiceId', 'Invoice ID is required').notEmpty().trim()
        ];
    }
};

module.exports = InvoiceValidation;