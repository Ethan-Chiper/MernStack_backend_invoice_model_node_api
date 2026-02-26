const {check} = require('express-validator');

const CustomerValidation = {
    createCustomer: () => {
        return [
            check('name', 'Name is required').notEmpty().trim(),
            check('email', 'Valid email is required').isEmail().normalizeEmail(),
            check('mobile.national_number', 'Mobile number is required').notEmpty().isMobilePhone('en-IN'),
            check('gst_number', 'Invalid GST number').optional().matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
        ];
    },

    listCustomers: () => {
        return [
            check('page', 'Page must be a positive integer').optional().isInt({min: 1}),
            check('limit', 'Limit must be between 1 and 100').optional().isInt({min: 1, max: 100}),
            check('status', 'Invalid status').optional().isIn(['active', 'inactive'])
        ];
    },

    customerDetail: () => {
        return [
            check('customerId', 'Customer ID is required').notEmpty().trim()
        ];
    },

    updateCustomer: () => {
        return [
            check('customer_id', 'Customer ID is required').notEmpty().trim(),
            check('email', 'Valid email is required').optional().isEmail(),
            check('gst_number', 'Invalid GST number').optional().matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
        ];
    },
    /**
 * Validate customer ID for delete operation
 */
deleteCustomer: () => {
    return [
        param('customerId')
            .notEmpty().withMessage('Customer ID is required')
            .isString().withMessage('Customer ID must be a string')
            .matches(/^cust_/).withMessage('Invalid customer ID format')
    ];
}
};

module.exports = CustomerValidation;