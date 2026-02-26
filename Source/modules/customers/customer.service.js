const CustomerRepository = require('./customer.repository');
const {getNanoId, isEmpty} = require('../../common/utils/helpers');

const CustomerService = {
    /**
     * Create new customer
     * POST /api/customers/create
     * 
     * Postman Request Body:
     * {
     *     "name": "Arun Kumar",
     *     "mobile": {
     *         "country_code": "+91",
     *         "national_number": "9876543210"
     *     },
     *     "email": "arun@example.com",
     *     "address": {
     *         "line_1": "123 Main Street",
     *         "line_2": "Apt 4B",
     *         "city": "Mumbai",
     *         "state": "Maharashtra",
     *         "zipcode": "400001",
     *         "country": "India"
     *     },
     *     "gst_number": "27AAPFU0939F1ZV"
     * }
     */
    createCustomer: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }

            // Check if customer exists
            const existingCustomer = await CustomerRepository.findOneCustomer({
                $or: [
                    {email: requestData.email},
                    {'mobile.national_number': requestData.mobile?.national_number}
                ]
            });

            if (!isEmpty(existingCustomer)) {
                return {
                    error: true,
                    message: 'Customer already exists with this email or mobile',
                    data: undefined
                };
            }

            // Create customer object
            const customerObject = {
                customer_id: 'cust_' + getNanoId(),
                name: {
                    full: requestData.name
                },
                mobile: {
                    country_code: requestData.mobile?.country_code || '+91',
                    national_number: requestData.mobile?.national_number,
                    is_verified: false
                },
                email: requestData.email,
                address: {
                    line_1: requestData.address?.line_1 || '',
                    line_2: requestData.address?.line_2 || '',
                    city: requestData.address?.city || '',
                    state: requestData.address?.state || '',
                    zipcode: requestData.address?.zipcode || '',
                    country: requestData.address?.country || 'India'
                },
                gst_number: requestData.gst_number || '',
                status: 'active'
            };

            const customer = await CustomerRepository.createCustomer(customerObject);

            if (isEmpty(customer)) {
                return {
                    error: true,
                    message: 'Customer data is not saved properly',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Customer created successfully',
                data: customer
            };
        } catch (error) {
            console.log('error', error);
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Get customers list
     * GET /api/customers/list?page=1&limit=10&search=arun
     */
    listCustomers: async (queryData) => {
        try {
            const page = parseInt(queryData.page) || 1;
            const limit = parseInt(queryData.limit) || 10;
            const skip = (page - 1) * limit;

            const filter = {};
            
            if (queryData.search) {
                filter.$or = [
                    {'name.full': {$regex: queryData.search, $options: 'i'}},
                    {email: {$regex: queryData.search, $options: 'i'}},
                    {'mobile.national_number': {$regex: queryData.search, $options: 'i'}}
                ];
            }

            if (queryData.status) {
                filter.status = queryData.status;
            }

            const [customers, total] = await Promise.all([
                CustomerRepository.findCustomers(
                    filter,
                    null,
                    {sort: {createdAt: -1}, skip, limit}
                ),
                CustomerRepository.countCustomers(filter)
            ]);

            return {
                error: false,
                message: 'Customers fetched successfully',
                data: {
                    customers,
                    pagination: {
                        page,
                        limit,
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            };
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Get customer details
     * GET /api/customers/detail/:customerId
     */
    detail: async (customerId) => {
        try {
            if (isEmpty(customerId)) {
                return {
                    error: true,
                    message: 'Customer ID is required',
                    data: undefined
                };
            }

            const customer = await CustomerRepository.findOneCustomer(
                {customer_id: customerId},
                null,
                true
            );

            if (isEmpty(customer)) {
                return {
                    error: true,
                    message: 'Customer not found',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Customer details fetched successfully',
                data: customer
            };
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Update customer
     * PUT /api/customers/update
     * 
     * Postman Request Body:
     * {
     *     "customer_id": "cust_abc123",
     *     "name": "Arun Kumar Updated",
     *     "address": {
     *         "line_1": "456 New Street",
     *         "city": "Delhi"
     *     }
     * }
     */
    updateCustomer: async (requestData) => {
        try {
            if (isEmpty(requestData?.customer_id)) {
                return {
                    error: true,
                    message: 'Customer ID is required',
                    data: undefined
                };
            }

            const updateData = {};
            
            if (requestData.name) {
                updateData['name.full'] = requestData.name;
            }
            
            if (requestData.email) {
                updateData.email = requestData.email;
            }
            
            if (requestData.address) {
                updateData.address = {
                    line_1: requestData.address.line_1 || '',
                    line_2: requestData.address.line_2 || '',
                    city: requestData.address.city || '',
                    state: requestData.address.state || '',
                    zipcode: requestData.address.zipcode || '',
                    country: requestData.address.country || 'India'
                };
            }
            
            if (requestData.gst_number) {
                updateData.gst_number = requestData.gst_number;
            }

            const customer = await CustomerRepository.updateCustomer(
                {customer_id: requestData.customer_id},
                updateData
            );

            if (isEmpty(customer)) {
                return {
                    error: true,
                    message: 'Customer update failed',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Customer updated successfully',
                data: customer
            };
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },
    deleteCustomer:async (customerId) => {
        try {
            const result = await CustomerRepository.deleteCustomer(
                customerId,
                { status: 'deleted' },
                { new: true }
            );
            
            // // For permanent delete:
            // const result = await CustomerModel.findByIdAndDelete(customerId);
            
            return result;
        } catch (error) {
            console.error('Error in CustomerRepository.delete:', error);
            throw error;
        }
    }
};

module.exports = CustomerService;