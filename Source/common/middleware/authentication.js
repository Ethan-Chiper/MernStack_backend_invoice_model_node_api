const {isEmpty, getIdAndRole} = require('../utils/helpers');
const {sendFailureMessage} = require('../responders/apiResponder');
const AuthRepository = require('../../modules/auth/auth.repository');

const Authentication = () => {
    return async (request, response, next) => {
        try {

            // FIX: Initialize request.body if it doesn't exist
            if (!request.body) {
                request.body = {};
            }

            const authHeader = request.headers['authorization'];
            if (isEmpty(authHeader)) {
                return sendFailureMessage(response, 'Authorization header is missing', 401);
            }

            const token = authHeader.split(' ')[1];
            if (isEmpty(token)) {
                return sendFailureMessage(response, 'Invalid authorization header', 401);
            }

            const consumerUsername = request?.headers['x-consumer-username'];
            // FIX: Check if consumerUsername exists
            if (isEmpty(consumerUsername)) {
                return sendFailureMessage(response, 'x-consumer-username header is missing', 401);
            }
            const [userRole, userId] = getIdAndRole(consumerUsername);
            
            if (isEmpty(userRole) || isEmpty(userId)) {
                return sendFailureMessage(response, 'Unauthorized Access! Invalid user credentials', 401);
            }

            // DEBUG: Check what's in the database
            console.log('Searching for user with ID:', userId);
            
            // Try to find user by multiple possible formats
            const user = await AuthRepository.findOneUser({
                $or: [
                    { user_id: consumerUsername }, // Full: "user_6xv9oeyj7u"
                    { user_id: consumerUsername.replace('user_', '') }, // Just "6xv9oeyj7u"
                    { email: consumerUsername }, // If email is used
                    { username: consumerUsername }
                ],
                status: 'active'
            });

            console.log('Found user:', user);

            if (isEmpty(user)) {
                // Additional debug: Check all users in DB
                try {
                    const allUsers = await AuthRepository.findAllUsers({}, { user_id: 1, email: 1, username: 1 });
                    console.log('All users in DB:', allUsers);
                } catch (dbError) {
                    console.log('Could not fetch all users:', dbError.message);
                }
                
                return sendFailureMessage(response, 'Not a valid user!', 401);
            }

            // FIX: Now safely set loggedUser since request.body is initialized
            request.body.loggedUser = {
                id: user.user_id || user._id,
                name: user.name?.full || user.name || user.email || 'User',
                role: user.role || userRole,
                email: user.email,
                userId: userId,
                consumerUsername: consumerUsername
            };

            console.log('Authentication successful for user:', request.body.loggedUser.email || request.body.loggedUser.id);
            
            next();
        } catch (error) {
            console.error('Authentication error details:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            
            // FIX: Send proper error response
            return sendFailureMessage(
                response, 
                process.env.NODE_ENV === 'development' ? error.message : 'Authentication failed', 
                500
            );
        }
    };
};

module.exports = Authentication;