const mongoose = require('mongoose');
const timestamps = require('mongoose-timestamp');

const productSchema = new mongoose.Schema({
    product_id: {type: String, required: true, unique: true},
    name: {type: String, required: true},
    description: {type: String, default: ''},
    price: {type: Number, required: true},
    hsn_code: {type: String, default: ''},
    tax_rate: {type: Number, default: 18},
    unit: {type: String, default: 'piece'},
    stock_quantity: {type: Number, default: 0},
    status: {type: String, default: 'active'},
    created_by: {type: String, default: ''}
});

productSchema.plugin(timestamps);
module.exports = mongoose.model('Product', productSchema);