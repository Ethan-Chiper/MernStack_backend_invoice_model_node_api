const CustomerService = require('./customer.service');
const {isEmpty} = require('../../common/utils/helpers');

const CustomerController = {
    create: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await CustomerService.createCustomer(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    list: async (queryData) => {
        try {
            return await CustomerService.listCustomers(queryData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    detail: async (customerId) => {
        try {
            if (isEmpty(customerId)) {
                return {
                    error: true,
                    message: 'Customer ID is required',
                    data: undefined
                };
            }
            return await CustomerService.detail(customerId);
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
            return await CustomerService.updateCustomer(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    }
};

module.exports = CustomerController;