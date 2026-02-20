const ProductModel = require('./product.model');
const {isEmpty} = require('../../common/utils/helpers');

const ProductRepository = {
    findOneProduct: async (condition, projection = null, isLean = true) => {
        if (isEmpty(projection)) {
            projection = {
                product_id: 1,
                name: 1,
                price: 1,
                description: 1,
                hsn_code: 1,
                tax_rate: 1,
                unit: 1,
                status: 1
            };
        }
        return await ProductModel.findOne(condition, projection).lean(isLean);
    },

    findProducts: async (condition, projection = null, options = {}, isLean = true) => {
        if (isEmpty(projection)) {
            projection = {
                product_id: 1,
                name: 1,
                price: 1,
                hsn_code: 1,
                tax_rate: 1,
                unit: 1,
                status: 1,
                createdAt: 1
            };
        }
        return await ProductModel.find(condition, projection, options).lean(isLean);
    },

    createProduct: async (data) => {
        return await ProductModel.create(data);
    },

    updateProduct: async (condition, updateData, options = {new: true}) => {
        return await ProductModel.findOneAndUpdate(condition, updateData, options).lean();
    },

    deleteProduct: async (condition) => {
        return await ProductModel.deleteOne(condition);
    },

    countProducts: async (condition = {}) => {
        return await ProductModel.countDocuments(condition);
    }
};

module.exports = ProductRepository;