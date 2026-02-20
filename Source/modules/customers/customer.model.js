const mongoose = require('mongoose');
const timestamps = require('mongoose-timestamp');

const customerSchema = new mongoose.Schema({
    customer_id: {type: String, required: true, unique: true},
    name: {
        full: {type: String, required: true}
    },
    mobile: {
        country_code: {type: String, default: '+91'},
        national_number: {type: String, required: true},
        is_verified: {type: Boolean, default: false}
    },
    email: {type: String, required: true},
    address: {
        line_1: {type: String, default: ''},
        line_2: {type: String, default: ''},
        city: {type: String, default: ''},
        state: {type: String, default: ''},
        zipcode: {type: String, default: ''},
        country: {type: String, default: 'India'}
    },
    gst_number: {type: String, default: ''},
    status: {type: String, default: 'active'}
});

customerSchema.plugin(timestamps);
module.exports = mongoose.model('Customer', customerSchema);