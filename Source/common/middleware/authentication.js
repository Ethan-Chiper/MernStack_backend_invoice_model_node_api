const {isEmpty, getIdAndRole} = require('../utils/helpers');
const {sendFailureMessage} = require('../responders/apiResponder');
const AuthRepository = require('../../modules/auth/auth.repository');

const Authentication = () => {
    return async (request, response, next) => {
        try {

            const authHeader = request.headers['authorization'];
            if (isEmpty(authHeader)) {
                return sendFailureMessage(response, 'Authorization header is missing', 401);
            }

            const token = authHeader.split(' ')[1];
            if (isEmpty(token)) {
                return sendFailureMessage(response, 'Invalid authorization header', 401);
            }

            const consumerUsername = request.headers['x-consumer-username'];
            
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
                const allUsers = await AuthRepository.findAllUsers({}, { user_id: 1, email: 1 });
                console.log('All users in DB:', allUsers);
                
                return sendFailureMessage(response, 'Not a valid user!', 401);
            }

            // Attach user to request body for controllers
            if (isEmpty(request?.body?.loggedUser)) {
                request.body.loggedUser = {};
            }

            request.body.loggedUser = {
                id: user.user_id,
                name: user.name?.full || user.name,
                role: user.role,
                email: user.email
            };

            next();
        } catch (error) {
            console.error('Authentication error:', error);
            return sendFailureMessage(response, error.message, 500);
        }
    };
};

module.exports = Authentication;