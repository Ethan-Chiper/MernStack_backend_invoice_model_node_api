const AuthRepository = require('./auth.repository');
const {getNanoId, isEmpty} = require('../../common/utils/helpers');
const jwt = require('jsonwebtoken');
const TwilioService = require('../../common/services/twilio.service');
const bcrypt = require('bcryptjs'); // Add this at the top

const AuthService = {
    /**
     * Register new user
     * POST /api/auth/register
     * 
     * Postman Request Body:
     * {
     *     "name": "John Doe",
     *     "email": "john@example.com",
     *     "mobile": {
     *         "country_code": "+91",
     *         "national_number": "9876543210"
     *     },
     *     "password": "password123"
     * }
     */
    register: async (requestData) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }

            // Check if user exists
            const existingUser = await AuthRepository.findOneUser({
                $or: [
                    {email: requestData.email},
                    {'mobile.national_number': requestData.mobile?.national_number}
                ]
            });

            if (!isEmpty(existingUser)) {
                return {
                    error: true,
                    message: 'User already exists with this email or mobile',
                    data: undefined
                };
            }

            // Create user object
            const userObject = {
                user_id: 'user_' + getNanoId(),
                name: {
                    full: requestData.name
                },
                mobile: {
                    country_code: requestData.mobile?.country_code || '+91',
                    national_number: requestData.mobile?.national_number,
                    is_verified: false,
                    otp: ''
                },
                email: requestData.email,
                password: requestData.password,
                role: 'user',
                status: 'active'
            };

            const user = await AuthRepository.createUser(userObject);

            if (isEmpty(user)) {
                return {
                    error: true,
                    message: 'User registration failed',
                    data: undefined
                };
            }

            // Generate token
            const token = AuthService.generateToken(user);

            return {
                error: false,
                message: 'User registered successfully',
                data: {
                    user: AuthService.sanitizeUser(user),
                    token
                }
            };
        } catch (error) {
            console.log('error', error);
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Login user
     * POST /api/auth/login
     * 
     * Postman Request Body:
     * {
     *     "email": "john@example.com",
     *     "password": "password123"
     * }
     */
    login: async (requestData) => {
        try {
            if (isEmpty(requestData?.email) || isEmpty(requestData?.password)) {
                return {
                    error: true,
                    message: 'Email and password are required',
                    data: undefined
                };
            }

            // Find user with password
            const user = await AuthRepository.findUserWithPassword({email: requestData.email});
            
            if (isEmpty(user)) {
            return {
                error: true,
                message: 'Invalid credentials',
                data: undefined
            };
        }

        // 🔧 FIX: Use bcrypt directly instead of user.comparePassword
        const isMatch = await bcrypt.compare(requestData?.password, user?.password);
        
        if (!isMatch) {
            return {
                error: true,
                message: 'Invalid credentials',
                data: undefined
            };
        }

        // Check status
        if (user.status !== 'active') {
            return {
                error: true,
                message: 'Account is deactivated',
                data: undefined
            };
        }

        // Update last login
        await AuthRepository.updateUser(
            {user_id: user.user_id},
            {last_login: new Date()}
        );

        // Generate token
        const token = AuthService.generateToken(user);

        return {
            error: false,
            message: 'Login successful',
            data: {
                user: AuthService.sanitizeUser(user),
                token
            }
        };
    } catch (error) {
        return {
            error: true,
            message: error.message,
            data: undefined
        };
    }
    },

    /**
     * Send OTP
     * POST /api/auth/send-otp
     * 
     * Postman Request Body:
     * {
     *     "mobile": {
     *         "country_code": "+91",
     *         "national_number": "9876543210"
     *     }
     * }
     */
    sendOTP: async (requestData) => {
        try {
            const mobileNumber = requestData.mobile?.national_number;
            
            if (isEmpty(mobileNumber)) {
                return {
                    error: true,
                    message: 'Mobile number is required',
                    data: undefined
                };
            }

            const user = await AuthRepository.findOneUser({
                'mobile.national_number': mobileNumber
            });

            if (isEmpty(user)) {
                return {
                    error: true,
                    message: 'User not found',
                    data: undefined
                };
            }

            // Generate OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            
            await AuthRepository.updateUser(
                {user_id: user.user_id},
                {
                    otp_data: {
                        code: otp,
                        expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
                        attempts: 0
                    }
                }
            );

            // Send OTP via SMS
            const phoneNumber = `${requestData.mobile?.country_code || '+91'}${mobileNumber}`;
            await TwilioService.sendOTP(phoneNumber, otp);

            return {
                error: false,
                message: 'OTP sent successfully',
                data: {otp_sent: true}
            };
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    /**
     * Verify OTP
     * POST /api/auth/verify-otp
     * 
     * Postman Request Body:
     * {
     *     "mobile": {
     *         "country_code": "+91",
     *         "national_number": "9876543210"
     *     },
     *     "otp": "123456"
     * }
     */
    verifyOTP: async (requestData) => {
        try {
            const {mobile, otp} = requestData;
            
            if (isEmpty(mobile?.national_number) || isEmpty(otp)) {
                return {
                    error: true,
                    message: 'Mobile number and OTP are required',
                    data: undefined
                };
            }

            const user = await AuthRepository.findOneUser({
                'mobile.national_number': mobile.national_number
            });

            if (isEmpty(user)) {
                return {
                    error: true,
                    message: 'User not found',
                    data: undefined
                };
            }

            // Get user with OTP data
            const userWithOTP = await AuthRepository.findUserWithPassword({
                'mobile.national_number': mobile.national_number
            });

            if (!userWithOTP.otp_data || 
                userWithOTP.otp_data.code !== otp || 
                new Date() > userWithOTP.otp_data.expires_at) {
                return {
                    error: true,
                    message: 'Invalid or expired OTP',
                    data: undefined
                };
            }

            // Clear OTP and verify mobile
            await AuthRepository.updateUser(
                {user_id: user.user_id},
                {
                    'mobile.is_verified': true,
                    'mobile.otp': '',
                    otp_data: null
                }
            );

            // Generate token
            const token = AuthService.generateToken(userWithOTP);

            return {
                error: false,
                message: 'OTP verified successfully',
                data: {
                    user: AuthService.sanitizeUser(userWithOTP),
                    token
                }
            };
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    },

    generateToken: (user) => {
        return jwt.sign(
            {
                id: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN || '7d'}
        );
    },

    sanitizeUser: (user) => {
        const sanitized = {...user};
        delete sanitized.password;
        delete sanitized.otp_data;
        delete sanitized.__v;
        return sanitized;
    }
};

module.exports = AuthService;