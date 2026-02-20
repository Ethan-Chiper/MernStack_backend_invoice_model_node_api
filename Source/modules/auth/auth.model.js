const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const timestamps = require('mongoose-timestamp');

const userSchema = new mongoose.Schema({
    user_id: {type: String, required: true, unique: true},
    name: {
        full: {type: String, required: true}
    },
    mobile: {
        country_code: {type: String, default: '+91'},
        national_number: {type: String, required: true},
        is_verified: {type: Boolean, default: false},
        otp: {type: String, default: ''}
    },
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    role: {type: String, enum: ['admin', 'user'], default: 'user'},
    status: {type: String, default: 'active'},
    last_login: Date,
    otp_data: {
        code: String,
        expires_at: Date,
        attempts: {type: Number, default: 0}
    }
});

userSchema.plugin(timestamps);

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);