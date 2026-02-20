const InvoiceService = require('./invoice.service');
const {isEmpty} = require('../../common/utils/helpers');

const InvoiceController = {
    create: async (requestData, loggedUser) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await InvoiceService.createInvoice(requestData, loggedUser?.id);
        } catch (error) {
            console.log('error', error);
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    list: async (queryData) => {
        try {
            return await InvoiceService.listInvoices(queryData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    detail: async (invoiceId) => {
        try {
            if (isEmpty(invoiceId)) {
                return {
                    error: true,
                    message: 'Invoice ID is required',
                    data: undefined
                };
            }
            return await InvoiceService.detail(invoiceId);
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
            return await InvoiceService.updateStatus(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    sendReminder: async (invoiceId) => {
        try {
            if (isEmpty(invoiceId)) {
                return {
                    error: true,
                    message: 'Invoice ID is required',
                    data: undefined
                };
            }
            return await InvoiceService.sendInvoiceReminder(invoiceId);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    }
};

module.exports = InvoiceController;