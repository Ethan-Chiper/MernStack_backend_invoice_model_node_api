const Express = require('express');
const Router = Express.Router();
const AuthController = require('./auth.controller');
const {isEmpty} = require('../../common/utils/helpers');
const {sendFailureMessage, sendSuccessData} = require('../../common/responders/apiResponder');
const {validationResult} = require('express-validator');
const AuthValidation = require('./auth.validation');

/**
 * @route POST /api/auth/register
 * @desc Register new user
 * @access Public
 * 
 * Postman Request:
 * POST http://localhost:5000/api/auth/register
 * Headers: Content-Type: application/json
 * Body (raw JSON):
 * {
 *     "name": "John Doe",
 *     "email": "john@example.com",
 *     "mobile": {
 *         "country_code": "+91",
 *         "national_number": "9876543210"
 *     },
 *     "password": "password123"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "User registered successfully",
 *     "data": {
 *         "user": {
 *             "user_id": "user_abc123",
 *             "name": {"full": "John Doe"},
 *             "email": "john@example.com",
 *             "mobile": {
 *                 "country_code": "+91",
 *                 "national_number": "9876543210",
 *                 "is_verified": false
 *             },
 *             "role": "user",
 *             "status": "active"
 *         },
 *         "token": "eyJhbGciOiJIUzI1NiIs..."
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/register', AuthValidation.register(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            console.log('request?.body', request?.body)
            const {error, message, data} = await AuthController.register(request?.body);
            if (!isEmpty(data) && error === false) {
                console.log("register",data)
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route POST /api/auth/login
 * @desc Login user
 * @access Public
 * 
 * Postman Request:
 * POST http://localhost:5000/api/auth/login
 * Headers: Content-Type: application/json
 * Body (raw JSON):
 * {
 *     "email": "john@example.com",
 *     "password": "password123"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "Login successful",
 *     "data": {
 *         "user": {
 *             "user_id": "user_abc123",
 *             "name": {"full": "John Doe"},
 *             "email": "john@example.com",
 *             "role": "user"
 *         },
 *         "token": "eyJhbGciOiJIUzI1NiIs..."
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/login', AuthValidation.login(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await AuthController.login(request?.body);
            if (!isEmpty(data) && error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route POST /api/auth/send-otp
 * @desc Send OTP to mobile
 * @access Public
 * 
 * Postman Request:
 * POST http://localhost:5000/api/auth/send-otp
 * Headers: Content-Type: application/json
 * Body (raw JSON):
 * {
 *     "mobile": {
 *         "country_code": "+91",
 *         "national_number": "9876543210"
 *     }
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "OTP sent successfully",
 *     "data": {"otp_sent": true},
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/send-otp', AuthValidation.sendOTP(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await AuthController.sendOTP(request?.body);
            if (error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

/**
 * @route POST /api/auth/verify-otp
 * @desc Verify OTP
 * @access Public
 * 
 * Postman Request:
 * POST http://localhost:5000/api/auth/verify-otp
 * Headers: Content-Type: application/json
 * Body (raw JSON):
 * {
 *     "mobile": {
 *         "country_code": "+91",
 *         "national_number": "9876543210"
 *     },
 *     "otp": "123456"
 * }
 * 
 * Postman Response:
 * {
 *     "error": false,
 *     "message": "OTP verified successfully",
 *     "data": {
 *         "user": {
 *             "user_id": "user_abc123",
 *             "name": {"full": "John Doe"},
 *             "email": "john@example.com",
 *             "mobile": {
 *                 "country_code": "+91",
 *                 "national_number": "9876543210",
 *                 "is_verified": true
 *             }
 *         },
 *         "token": "eyJhbGciOiJIUzI1NiIs..."
 *     },
 *     "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
Router.post('/verify-otp', AuthValidation.verifyOTP(), async (request, response) => {
    try {
        const hasErrors = validationResult(request);
        if (hasErrors.isEmpty()) {
            const {error, message, data} = await AuthController.verifyOTP(request?.body);
            if (!isEmpty(data) && error === false) {
                return sendSuccessData(response, message, data);
            }
            return sendFailureMessage(response, message, 400);
        } else {
            return sendFailureMessage(response, hasErrors?.errors[0]?.msg, 422);
        }
    } catch (error) {
        return sendFailureMessage(response, error.message, 500);
    }
});

module.exports = Router;