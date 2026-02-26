const ProductService = require('./product.service');
const {isEmpty} = require('../../common/utils/helpers');

const ProductController = {
    create: async (requestData, loggedUser) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await ProductService.createProduct(requestData, loggedUser?.id);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    list: async (queryData, productId ) => {
        try {
            return await ProductService.listProducts(queryData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    detail: async (productId) => {
        try {
            if (isEmpty(productId)) {
                return {
                    error: true,
                    message: 'Product ID is required',
                    data: undefined
                };
            }
            return await ProductService.detail(productId);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    update: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await ProductService.updateProduct(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    updateStatus: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await ProductService.updateStatus(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    delete: async (productId) => {
        try {
            if (isEmpty(productId)) {
                return {
                    error: true,
                    message: 'Product ID is required',
                    data: undefined
                };
            }
            return await ProductService.deleteProduct(productId);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    }
};

module.exports = ProductController;