const {check} = require('express-validator');

const AuthValidation = {
    register: () => {
        return [
            check('name', 'Name is required').notEmpty().trim(),
            check('email', 'Valid email is required').isEmail().normalizeEmail(),
            check('mobile.national_number', 'Mobile number is required').notEmpty().isMobilePhone('en-IN'),
            check('password', 'Password must be at least 6 characters').isLength({min: 6})
        ];
    },

    login: () => {
        return [
            check('email', 'Email is required').notEmpty().isEmail(),
            check('password', 'Password is required').notEmpty()
        ];
    },

    sendOTP: () => {
        return [
            check('mobile.national_number', 'Mobile number is required').notEmpty().isMobilePhone('en-IN')
        ];
    },

    verifyOTP: () => {
        return [
            check('mobile.national_number', 'Mobile number is required').notEmpty().isMobilePhone('en-IN'),
            check('otp', 'OTP must be 6 digits').isLength({min: 6, max: 6}).isNumeric()
        ];
    }
};

module.exports = AuthValidation;