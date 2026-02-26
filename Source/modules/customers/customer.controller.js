const CustomerService = require('./customer.service');
const {isEmpty} = require('../../common/utils/helpers');
const CustomerRepository= require('./customer.repository');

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
    },
    /**
 * Delete customer by ID
 * @param {string} customerId - Customer ID to delete (custom ID format)
 * @returns {Promise<Object>} - Result of delete operation
 */
delete: async (customerId) => {
    try {
        if (!customerId) {
            return {
                error: true,
                message: 'Customer ID is required',
                data: null
            };
        }

        console.log(`CustomerController.delete called with ID: ${customerId}`);

        // Check if customer exists using the new findCustomerById method
        const existingCustomer = await CustomerRepository.findCustomerById(customerId);
        
        if (!existingCustomer) {
            console.log(`Customer not found with ID: ${customerId}`);
            return {
                error: true,
                message: 'Customer not found',
                data: null
            };
        }

        console.log(`Found customer: ${existingCustomer.name?.full || 'Unknown'}`);

        // Delete the customer using the fixed deleteCustomer method
        const deletedCustomer = await CustomerRepository.deleteCustomer(customerId);
        
        if (deletedCustomer) {
            console.log(`Customer deleted successfully: ${customerId}`);
            return {
                error: false,
                message: 'Customer deleted successfully',
                data: { 
                    deleted: true, 
                    customerId,
                    status: deletedCustomer.status 
                }
            };
        } else {
            return {
                error: true,
                message: 'Failed to delete customer',
                data: null
            };
        }
    } catch (error) {
        console.error('Error in CustomerController.delete:', error);
        return {
            error: true,
            message: error.message || 'Internal server error',
            data: null
        };
    }
}
};

module.exports = CustomerController;