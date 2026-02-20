const mongoose = require('mongoose');
const timestamps = require('mongoose-timestamp');

const invoiceItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    product_name: {type: String, required: true},
    product_id: {type: String, required: true},
    quantity: {type: Number, required: true, min: 1},
    price: {type: Number, required: true, min: 0},
    item_total: {type: Number, required: true}
});

const invoiceSchema = new mongoose.Schema({
    invoice_id: {type: String, required: true, unique: true},
    invoice_number: { type: String, required: true },
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    customer_id: {type: String, required: true},
    customer_details: {
        name: String,
        phone: String,
        email: String
    },
    items: [invoiceItemSchema],
    subtotal: {type: Number, required: true, min: 0},
    tax_rate: {type: Number, default: 18, min: 0},
    tax_amount: {type: Number, required: true},
    total: {type: Number, required: true, min: 0},
    status: {
        type: String,
        enum: ['draft', 'pending', 'completed', 'cancelled'],
        default: 'pending'
    },
    created_by: { 
        type: String,
        required: true,
        ref: 'User'
    },
    created_by_custom_id: {type: String, required: true},
    completed_at: Date,
    notes: {type: String, default: ''}
});

invoiceSchema.plugin(timestamps);
module.exports = mongoose.model('Invoice', invoiceSchema);