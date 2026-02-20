const {check} = require('express-validator');

const ProductValidation = {
    createProduct: () => {
        return [
            check('name', 'Product name is required').notEmpty().trim(),
            check('price', 'Price must be a positive number').isFloat({min: 0}),
            check('hsn_code', 'HSN code is required').optional().notEmpty(),
            check('tax_rate', 'Tax rate must be between 0 and 100').optional().isFloat({min: 0, max: 100}),
            check('unit', 'Unit is required').optional().notEmpty(),
            check('stock_quantity', 'Stock quantity must be a positive integer').optional().isInt({min: 0})
        ];
    },

    listProducts: () => {
        return [
            check('page', 'Page must be a positive integer').optional().isInt({min: 1}),
            check('limit', 'Limit must be between 1 and 100').optional().isInt({min: 1, max: 100}),
            check('status', 'Invalid status').optional().isIn(['active', 'inactive', 'all'])
        ];
    },

    productDetail: () => {
        return [
            check('productId', 'Product ID is required').notEmpty().trim()
        ];
    },

    updateProduct: () => {
        return [
            check('product_id', 'Product ID is required').notEmpty().trim(),
            check('price', 'Price must be a positive number').optional().isFloat({min: 0}),
            check('tax_rate', 'Tax rate must be between 0 and 100').optional().isFloat({min: 0, max: 100})
        ];
    },

    updateStatus: () => {
        return [
            check('product_id', 'Product ID is required').notEmpty().trim(),
            check('status', 'Status must be active or inactive').isIn(['active', 'inactive'])
        ];
    }
};

module.exports = ProductValidation;