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
    },
    // FIXED: Delete customer using customer_id field instead of _id
    deleteCustomer: async (customerId) => {
        try {
            console.log(`Attempting to delete customer with customer_id: ${customerId}`);
            
            // IMPORTANT: Use findOneAndUpdate with customer_id field, NOT findByIdAndUpdate
            const result = await CustomerModel.findOneAndUpdate(
                { customer_id: customerId },  // Search by custom ID field
                { status: 'deleted' },         // Set status to deleted
                { new: true }                   // Return updated document
            ).lean();
            
            console.log(`Delete result for ${customerId}:`, result ? 'Success' : 'Customer not found');
            return result;
            
            // // For permanent delete (uncomment if needed):
            // const result = await CustomerModel.findOneAndDelete({ customer_id: customerId });
            
        } catch (error) {
            console.error('Error in CustomerRepository.deleteCustomer:', error);
            throw error;
        }
    },

    // Add this helper method to find by customer_id
    findCustomerById: async (customerId) => {
        try {
            return await CustomerModel.findOne({ customer_id: customerId }).lean();
        } catch (error) {
            console.error('Error in CustomerRepository.findCustomerById:', error);
            throw error;
        }
    },

    // Add this method for permanent deletion if needed
    permanentDeleteCustomer: async (customerId) => {
        try {
            console.log(`Attempting to permanently delete customer with customer_id: ${customerId}`);
            
            const result = await CustomerModel.findOneAndDelete({ 
                customer_id: customerId 
            }).lean();
            
            console.log(`Permanent delete result for ${customerId}:`, result ? 'Success' : 'Customer not found');
            return result;
        } catch (error) {
            console.error('Error in CustomerRepository.permanentDeleteCustomer:', error);
            throw error;
        }
    },

    // Add this method to restore a deleted customer
    restoreCustomer: async (customerId) => {
        try {
            return await CustomerModel.findOneAndUpdate(
                { customer_id: customerId },
                { status: 'active' },
                { new: true }
            ).lean();
        } catch (error) {
            console.error('Error in CustomerRepository.restoreCustomer:', error);
            throw error;
        }
    }
};

module.exports = CustomerRepository;