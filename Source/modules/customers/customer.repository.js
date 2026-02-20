const CustomerModel = require('./customer.model');
const {isEmpty} = require('../../common/utils/helpers');

const CustomerRepository = {
    findOneCustomer: async (condition, projection = null, isLean = true) => {
        if (isEmpty(projection)) {
            projection = {
                customer_id: 1,
                'name.full': 1,
                mobile: 1,
                email: 1,
                address: 1,
                gst_number: 1,
                status: 1
            };
        }
        return await CustomerModel.findOne(condition, projection).lean(isLean);
    },

    findCustomers: async (condition, projection = null, options = {}, isLean = true) => {
        if (isEmpty(projection)) {
            projection = {
                customer_id: 1,
                'name.full': 1,
                mobile: 1,
                email: 1,
                status: 1,
                createdAt: 1
            };
        }
        return await CustomerModel.find(condition, projection, options).lean(isLean);
    },

    createCustomer: async (data) => {
        return await CustomerModel.create(data);
    },

    updateCustomer: async (condition, updateData, options = {new: true}) => {
        return await CustomerModel.findOneAndUpdate(condition, updateData, options).lean();
    },

    countCustomers: async (condition = {}) => {
        return await CustomerModel.countDocuments(condition);
    }
};

module.exports = CustomerRepository;