const InvoiceRepository = require('./invoice.repository');
const CustomerRepository = require('../customers/customer.repository');
const ProductRepository = require('../products/product.repository');
const AuthRepository = require('../auth/auth.repository');
const TwilioService = require('../../common/services/twilio.service');
const {generateInvoiceNumber, isEmpty, getNanoId, formatPhoneNumber} = require('../../common/utils/helpers');

const InvoiceService = {
    /**
     * Create new invoice
     * POST /api/invoices/create
     * 
     * Postman Request Body:
     * {
     *     "customer_id": "cust_abc123",
     *     "items": [
     *         {
     *             "product_id": "prod_abc123",
     *             "quantity": 2,
     *             "price": 499
     *         },
     *         {
     *             "product_id": "prod_def456",
     *             "quantity": 1,
     *             "price": 299
     *         }
     *     ],
     *     "tax_rate": 18,
     *     "notes": "Thank you for your business!"
     * }
     */
    // createInvoice: async (requestData, userId) => {
    //     try {
    //         if (isEmpty(requestData)) {
    //             return {
    //                 error: true,
    //                 message: 'Request data is not found',
    //                 data: undefined
    //             };
    //         }

    //         // Validate customer
    //         const customer = await CustomerRepository.findOneCustomer(
    //             {customer_id: requestData.customer_id, status: 'active'}
    //         );
            
    //         if (isEmpty(customer)) {
    //             return {
    //                 error: true,
    //                 message: 'Customer not found or inactive',
    //                 data: undefined
    //             };
    //         }

    //         // Process items and calculate totals
    //         let subtotal = 0;
    //         const items = [];

    //         for (const item of requestData.items) {
    //             const product = await ProductRepository.findOneProduct(
    //                 {product_id: item.product_id, status: 'active'}
    //             );

    //             if (isEmpty(product)) {
    //                 return {
    //                     error: true,
    //                     message: `Product not found: ${item.product_id}`,
    //                     data: undefined
    //                 };
    //             }

    //             const itemTotal = item.quantity * item.price;
    //             subtotal += itemTotal;

    //             items.push({
    //                 product: product._id,
    //                 product_id: product.product_id,
    //                 product_name: product.name,
    //                 quantity: item.quantity,
    //                 price: item.price,
    //                 item_total: itemTotal
    //             });
    //         }

    //         const taxRate = requestData.tax_rate || 18;
    //         const taxAmount = (subtotal * taxRate) / 100;
    //         const total = subtotal + taxAmount;

    //         // Generate invoice number
    //         const invoiceNumber = await generateInvoiceNumber();
    //         const invoiceId = 'inv_' + getNanoId();

    //         // Create invoice object
    //         const invoiceObject = {
    //             invoice_id: invoiceId,
    //             invoice_number: invoiceNumber,
    //             customer: customer._id,
    //             customer_id: customer.customer_id,
    //             customer_details: {
    //                 name: customer.name.full,
    //                 phone: formatPhoneNumber(customer.mobile.country_code, customer.mobile.national_number),
    //                 email: customer.email
    //             },
    //             items: items,
    //             subtotal: subtotal,
    //             tax_rate: taxRate,
    //             tax_amount: taxAmount,
    //             total: total,
    //             status: 'completed',
    //             created_by: userId,
    //             created_by_id: userId,
    //             completed_at: new Date(),
    //             notes: requestData.notes || ''
    //         };

    //         const invoice = await InvoiceRepository.createInvoice(invoiceObject);
            
    //         if (isEmpty(invoice)) {
    //             return {
    //                 error: true,
    //                 message: 'Invoice data is not saved properly',
    //                 data: undefined
    //             };
    //         }

    //         // Send notification (don't wait for response)
    //         InvoiceService.sendInvoiceNotification(invoice, customer).catch(console.error);

    //         return {
    //             error: false,
    //             message: 'Invoice created successfully',
    //             data: invoice
    //         };
    //     } catch (error) {
    //         console.log('error', error);
    //         return {
    //             error: true,
    //             message: error.message,
    //             data: undefined
    //         };
    //     }
    // }
    createInvoice: async (requestData, userId) => {
    try {
        if (isEmpty(requestData)) {
            return {
                error: true,
                message: 'Request data is not found',
                data: undefined
            };
        }

        // 🔥 FIX: Get the actual user document to get ObjectId
        const user = await AuthRepository.findOneUser(
            { user_id: userId, status: 'active' }
        );

        if (isEmpty(user)) {
            return {
                error: true,
                message: 'User not found or inactive',
                data: undefined
            };
        }

        // Validate customer
        const customer = await CustomerRepository.findOneCustomer(
            {customer_id: requestData.customer_id, status: 'active'}
        );
        
        if (isEmpty(customer)) {
            return {
                error: true,
                message: 'Customer not found or inactive',
                data: undefined
            };
        }

        // Process items and calculate totals
        let subtotal = 0;
        const items = [];

        for (const item of requestData.items) {
            const product = await ProductRepository.findOneProduct(
                {product_id: item.product_id, status: 'active'}
            );

            if (isEmpty(product)) {
                return {
                    error: true,
                    message: `Product not found: ${item.product_id}`,
                    data: undefined
                };
            }

            const itemTotal = item.quantity * item.price;
            subtotal += itemTotal;

            items.push({
                product: product._id,
                product_id: product.product_id,
                product_name: product.name,
                quantity: item.quantity,
                price: item.price,
                item_total: itemTotal
            });
        }

        const taxRate = requestData.tax_rate || 18;
        const taxAmount = (subtotal * taxRate) / 100;
        const total = subtotal + taxAmount;

        // Generate invoice number
        const invoiceNumber = await generateInvoiceNumber();
        const invoiceId = 'inv_' + getNanoId();

        // Create invoice object - FIXED
        const invoiceObject = {
            invoice_id: invoiceId,
            invoice_number: invoiceNumber,
            customer: customer._id,                    // This is ObjectId
            customer_id: customer.customer_id,          // This is string "cust_xxx"
            customer_details: {
                name: customer.name.full,
                phone: formatPhoneNumber(customer.mobile.country_code, customer.mobile.national_number),
                email: customer.email
            },
            items: items,
            subtotal: subtotal,
            tax_rate: taxRate,
            tax_amount: taxAmount,
            total: total,
            status: 'completed',
            // ✅ FIX: Use the actual ObjectId from user document
            created_by: user._id,
            created_by_custom_id: userId,
            completed_at: new Date(),
            notes: requestData.notes || ''
        };

        const invoice = await InvoiceRepository.createInvoice(invoiceObject);
        
        if (isEmpty(invoice)) {
            return {
                error: true,
                message: 'Invoice data is not saved properly',
                data: undefined
            };
        }

        // Send notification (don't wait for response)
        InvoiceService.sendInvoiceNotification(invoice, customer).catch(console.error);

        return {
            error: false,
            message: 'Invoice created successfully',
            data: invoice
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
     * Get invoices list
     * GET /api/invoices/list?page=1&limit=10&status=completed&customer_id=cust_abc123&start_date=2024-01-01&end_date=2024-01-31
     */
    listInvoices: async (queryData) => {
        try {
            const page = parseInt(queryData.page) || 1;
            const limit = parseInt(queryData.limit) || 10;
            const skip = (page - 1) * limit;

            const filter = InvoiceService.buildFilter(queryData);
            
            const [invoices, total] = await Promise.all([
                InvoiceRepository.findInvoices(
                    filter,
                    null,
                    {sort: {createdAt: -1}, skip: skip, limit: limit}
                ),
                InvoiceRepository.countInvoices(filter)
            ]);

            return {
                error: false,
                message: 'Invoices fetched successfully',
                data: {
                    invoices,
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
     * Get invoice details
     * GET /api/invoices/detail/:invoiceId
     */
    detail: async (invoiceId) => {
        try {
            if (isEmpty(invoiceId)) {
                return {
                    error: true,
                    message: 'Invoice ID is required',
                    data: undefined
                };
            }

            const invoice = await InvoiceRepository.findOneInvoice(
                {invoice_id: invoiceId},
                null,
                true
            );

            if (isEmpty(invoice)) {
                return {
                    error: true,
                    message: 'Invoice not found',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Invoice details fetched successfully',
                data: invoice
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
     * Update invoice status
     * PATCH /api/invoices/update-status
     * 
     * Postman Request Body:
     * {
     *     "invoice_id": "inv_abc123",
     *     "status": "cancelled"
     * }
     */
    updateStatus: async (requestData) => {
        try {
            if (isEmpty(requestData?.invoice_id) || isEmpty(requestData?.status)) {
                return {
                    error: true,
                    message: 'Invoice ID and status are required',
                    data: undefined
                };
            }

            const updateData = {
                status: requestData.status
            };

            if (requestData.status === 'completed') {
                updateData.completed_at = new Date();
            }

            const invoice = await InvoiceRepository.updateInvoice(
                {invoice_id: requestData.invoice_id},
                updateData
            );

            if (isEmpty(invoice)) {
                return {
                    error: true,
                    message: 'Invoice not found or update failed',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Invoice status updated successfully',
                data: invoice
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
     * Send invoice reminder
     * POST /api/invoices/send-reminder/:invoiceId
     */
    sendInvoiceReminder: async (invoiceId) => {
        try {
            if (isEmpty(invoiceId)) {
                return {
                    error: true,
                    message: 'Invoice ID is required',
                    data: undefined
                };
            }

            const invoice = await InvoiceRepository.findOneInvoice(
                {invoice_id: invoiceId},
                null,
                true
            );

            if (isEmpty(invoice)) {
                return {
                    error: true,
                    message: 'Invoice not found',
                    data: undefined
                };
            }

            // Get customer details
            const customer = await CustomerRepository.findOneCustomer(
                {customer_id: invoice.customer_id}
            );

            if (isEmpty(customer)) {
                return {
                    error: true,
                    message: 'Customer not found',
                    data: undefined
                };
            }

            return await InvoiceService.sendInvoiceNotification(invoice, customer);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Send invoice notification via SMS
     */
    sendInvoiceNotification: async (invoice, customer) => {
        try {
            const message = InvoiceService.formatInvoiceMessage(invoice, customer);
            const phoneNumber = formatPhoneNumber(customer.mobile.country_code, customer.mobile.national_number);
            
            const result = await TwilioService.sendSMS(phoneNumber, message);
            
            return {
                error: false,
                message: 'Invoice notification sent successfully',
                data: {sent: true, sid: result.sid}
            };
        } catch (error) {
            console.error('Notification failed:', error);
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Format invoice message for SMS
     */
    formatInvoiceMessage: (invoice, customer) => {
        let message = `📋 *INVOICE #${invoice.invoice_number}*\n`;
        message += `👤 Customer: ${customer.name.full}\n`;
        message += `📱 Phone: ${formatPhoneNumber(customer.mobile.country_code, customer.mobile.national_number)}\n`;
        message += `━━━━━━━━━━━━━━━━\n`;
        message += `*ITEMS:*\n`;

        invoice.items.forEach(item => {
            message += `${item.product_name} × ${item.quantity} = ₹${item.item_total}\n`;
        });

        message += `━━━━━━━━━━━━━━━━\n`;
        message += `Subtotal: ₹${invoice.subtotal}\n`;
        message += `Tax (${invoice.tax_rate}%): ₹${invoice.tax_amount}\n`;
        message += `*TOTAL: ₹${invoice.total}*\n`;
        message += `━━━━━━━━━━━━━━━━\n`;
        message += `Status: ${invoice.status}\n`;
        message += `Date: ${new Date(invoice.createdAt).toLocaleDateString()}\n`;
        message += `━━━━━━━━━━━━━━━━\n`;
        message += `Thank you for your business!`;

        return message;
    },

    /**
     * Build filter for invoice queries
     */
    buildFilter: (query) => {
        const filter = {};

        if (query.status) {
            filter.status = query.status;
        }

        if (query.customer_id) {
            filter.customer_id = query.customer_id;
        }

        if (query.start_date && query.end_date) {
            filter.createdAt = {
                $gte: new Date(query.start_date),
                $lte: new Date(query.end_date)
            };
        }

        if (query.search) {
            filter.$or = [
                {invoice_number: {$regex: query.search, $options: 'i'}},
                {'customer_details.name': {$regex: query.search, $options: 'i'}}
            ];
        }

        return filter;
    }
};

module.exports = InvoiceService;