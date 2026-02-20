const {customAlphabet} = require('nanoid');
const InvoiceRepository = require('../../modules/invoices/invoice.repository');

const nanoid = customAlphabet('1234567890abcdefghijklmnopqrstuvwxyz', 10);

const Helpers = {
    isEmpty: (value) => {
        return value === undefined || value === null || value === '' || 
               (Array.isArray(value) && value.length === 0) ||
               (typeof value === 'object' && Object.keys(value).length === 0);
    },

    getNanoId: () => {
        return nanoid();
    },
    
    getIdAndRole : (consumerUsername) => {
    try {
        if (!consumerUsername) return [null, null];
        
        // Format: "user_6xv9oeyj7u" or "role_userid"
        const parts = consumerUsername.split('_');
        
        if (parts.length < 2) return [null, null];
        
        const role = parts[0]; // 'user'
        const userId = consumerUsername; // Keep FULL username as userId
        // OR if you store without prefix:
        // const userId = parts[1]; // '6xv9oeyj7u'
        
        return [role, userId];
    } catch (error) {
        console.error('Error parsing consumer username:', error);
        return [null, null];
    }
},
// utils/helpers.js or wherever getIdAndRole is defined
    generateInvoiceNumber: async () => {
        const date = new Date();
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        
        const count = await InvoiceRepository.countInvoices();
        const sequence = (count + 1).toString().padStart(5, '0');
        
        return `INV-${year}${month}-${sequence}`;
    },

    formatPhoneNumber: (countryCode, nationalNumber) => {
        const cleaned = (countryCode + nationalNumber).replace(/\D/g, '');
        return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
    },

    getPagination: (page, limit, total) => {
        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        
        return {
            page,
            limit,
            skip: (page - 1) * limit,
            total,
            pages: Math.ceil(total / limit)
        };
    },

    calculateTotals: (items, taxRate = 18) => {
        const subtotal = items.reduce((sum, item) => {
            return sum + (item.quantity * item.price);
        }, 0);

        const taxAmount = (subtotal * taxRate) / 100;
        const total = subtotal + taxAmount;

        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            taxAmount: parseFloat(taxAmount.toFixed(2)),
            total: parseFloat(total.toFixed(2))
        };
    }
};

module.exports = Helpers;