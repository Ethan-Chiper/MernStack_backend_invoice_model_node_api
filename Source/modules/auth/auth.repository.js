const UserModel = require('./auth.model');
const {isEmpty} = require('../../common/utils/helpers');

const AuthRepository = {
    findOneUser: async (criteria, projection = {}) => {
        try {
            return await UserModel.findOne(criteria).select(projection);
        } catch (error) {
            console.error('Error finding user:', error);
            throw error;
        }
    },
    
    findAllUsers: async (criteria = {}, projection = {}) => {
        try {
            return await UserModel.find(criteria).select(projection).lean();
        } catch (error) {
            console.error('Error finding users:', error);
            throw error;
        }
    },

    findUserWithPassword: async (condition) => {
        return await UserModel.findOne(condition).select('+password').lean();
    },

    createUser: async (data) => {
        return await UserModel.create(data);
    },

    updateUser: async (condition, updateData, options = {new: true}) => {
        return await UserModel.findOneAndUpdate(condition, updateData, options).lean();
    }
};

module.exports = AuthRepository;