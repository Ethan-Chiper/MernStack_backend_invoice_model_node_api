const ApiResponder = {
    sendSuccessData: (response, message, data, statusCode = 200) => {
        return response.status(statusCode).json({
            error: false,
            message: message,
            data: data,
            timestamp: new Date().toISOString()
        });
    },

    sendFailureMessage: (response, message, statusCode = 400) => {
        return response.status(statusCode).json({
            error: true,
            message: message,
            data: undefined,
            timestamp: new Date().toISOString()
        });
    },

    sendPaginatedData: (response, message, data, pagination) => {
        return response.status(200).json({
            error: false,
            message: message,
            data: data,
            pagination: pagination,
            timestamp: new Date().toISOString()
        });
    },

    sendValidationError: (response, errors) => {
        return response.status(422).json({
            error: true,
            message: 'Validation failed',
            errors: errors,
            timestamp: new Date().toISOString()
        });
    }
};

module.exports = ApiResponder;