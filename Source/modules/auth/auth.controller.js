const AuthService = require('./auth.service');
const {isEmpty} = require('../../common/utils/helpers');

const AuthController = {
    register: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                console.log('requestData', requestData);
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await AuthService.register(requestData);
        } catch (error) {
            console.log(1,error.message)
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    login: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await AuthService.login(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    sendOTP: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await AuthService.sendOTP(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    verifyOTP: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }
            return await AuthService.verifyOTP(requestData);
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    }
};

module.exports = AuthController;