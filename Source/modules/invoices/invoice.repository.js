const InvoiceModel = require('./invoice.model');
const {isEmpty} = require('../../common/utils/helpers');

const InvoiceRepository = {
    findOneInvoice: async (condition, projection = null, isLean = true) => {
        if (isEmpty(projection)) {
            projection = {
                invoice_id: 1,
                invoice_number: 1,
                customer_details: 1,
                items: 1,
                subtotal: 1,
                tax_rate: 1,
                tax_amount: 1,
                total: 1,
                status: 1,
                notes: 1,
                createdAt: 1
            };
        }
        return await InvoiceModel.findOne(condition, projection).populate('customer', 'name.full email mobile').lean(isLean);
    },

    findInvoices: async (condition, projection = null, options = {}, isLean = true) => {
        if (isEmpty(projection)) {
            projection = {
                invoice_id: 1,
                invoice_number: 1,
                'customer_details.name': 1,
                total: 1,
                status: 1,
                createdAt: 1
            };
        }
        return await InvoiceModel.find(condition, projection, options).lean(isLean);
    },

    createInvoice: async (data) => {
        return await InvoiceModel.create(data);
    },

    updateInvoice: async (condition, updateData, options = {new: true}) => {
        return await InvoiceModel.findOneAndUpdate(condition, updateData, options).lean();
    },

    countInvoices: async (condition = {}) => {
        return await InvoiceModel.countDocuments(condition);
    },

    aggregateInvoices: async (pipeline) => {
        return await InvoiceModel.aggregate(pipeline);
    }
};

module.exports = InvoiceRepository;