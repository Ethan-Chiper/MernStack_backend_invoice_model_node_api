const ProductRepository = require('./product.repository');
const {getNanoId, isEmpty} = require('../../common/utils/helpers');

const ProductService = {
    /**
     * Create new product
     * POST /api/products/create
     * 
     * Postman Request Body:
     * {
     *     "name": "Organic Fertilizer",
     *     "description": "High-quality organic fertilizer for plants",
     *     "price": 499,
     *     "hsn_code": "310100",
     *     "tax_rate": 18,
     *     "unit": "kg",
     *     "stock_quantity": 100
     * }
     */
    createProduct: async (requestData, userId) => {
        try {
            if (isEmpty(requestData)) {
                return {
                    error: true,
                    message: 'Request data is not found',
                    data: undefined
                };
            }

            // Create product object
            const productObject = {
                product_id: 'prod_' + getNanoId(),
                name: requestData.name,
                description: requestData.description || '',
                price: requestData.price,
                hsn_code: requestData.hsn_code || '',
                tax_rate: requestData.tax_rate || 18,
                unit: requestData.unit || 'piece',
                stock_quantity: requestData.stock_quantity || 0,
                status: 'active',
                created_by: userId
            };

            const product = await ProductRepository.createProduct(productObject);

            if (isEmpty(product)) {
                return {
                    error: true,
                    message: 'Product data is not saved properly',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Product created successfully',
                data: product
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
     * Get products list
     * GET /api/products/list?page=1&limit=10&search=fertilizer&status=active
     */
    listProducts: async (queryData) => {
        try {
            const page = parseInt(queryData?.page) || 1;
            const limit = parseInt(queryData?.limit) || 10;
            const skip = (page - 1) * limit;

            const filter = {};

            if (queryData?.productId) {
				filter['product_id'] =queryData?.productId;
			}

            if (queryData?.search) {
                filter.$or = [
                    {name: {$regex: queryData?.search, $options: 'i'}},
                    {description: {$regex: queryData?.search, $options: 'i'}},
                    {hsn_code: {$regex: queryData?.search, $options: 'i'}}
                ];
            }

            if (queryData?.status && queryData?.status !== 'all') {
                filter.status = queryData?.status;
            }

            const [products, total] = await Promise.all([
                ProductRepository.findProducts(
                    filter,
                    null,
                    {sort: {createdAt: -1}, skip, limit}
                ),
                ProductRepository.countProducts(filter)
            ]);

            return {
                error: false,
                message: 'Products fetched successfully',
                data: {
                    products,
                    pagination: {
                        page,
                        limit,
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            };
        } catch (error) {
            return {
                error: true,
                message: error?.message,
                data: undefined
            };
        }
    },

    /**
     * Get product details
     * GET /api/products/detail/:productId
     */
    detail: async (productId) => {
        try {
            if (isEmpty(productId)) {
                return {
                    error: true,
                    message: 'Product ID is required',
                    data: undefined
                };
            }

            const product = await ProductRepository.findOneProduct(
                {product_id: productId},
                null,
                true
            );

            if (isEmpty(product)) {
                return {
                    error: true,
                    message: 'Product not found',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Product details fetched successfully',
                data: product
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
     * Update product
     * PUT /api/products/update
     * 
     * Postman Request Body:
     * {
     *     "product_id": "prod_abc123",
     *     "name": "Organic Fertilizer Premium",
     *     "price": 599,
     *     "stock_quantity": 150
     * }
     */
    updateProduct: async (requestData) => {
        try {
            if (isEmpty(requestData?.product_id)) {
                return {
                    error: true,
                    message: 'Product ID is required',
                    data: undefined
                };
            }

            const updateData = {};
            const allowedFields = ['name', 'description', 'price', 'hsn_code', 'tax_rate', 'unit', 'stock_quantity', 'status'];
            
            allowedFields.forEach(field => {
                if (requestData[field] !== undefined) {
                    updateData[field] = requestData[field];
                }
            });

            const product = await ProductRepository.updateProduct(
                {product_id: requestData.product_id},
                updateData
            );

            if (isEmpty(product)) {
                return {
                    error: true,
                    message: 'Product update failed',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Product updated successfully',
                data: product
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
     * Update product status
     * PATCH /api/products/update-status
     * 
     * Postman Request Body:
     * {
     *     "product_id": "prod_abc123",
     *     "status": "inactive"
     * }
     */
    updateStatus: async (requestData) => {
        try {
            if (isEmpty(requestData?.product_id) || isEmpty(requestData?.status)) {
                return {
                    error: true,
                    message: 'Product ID and status are required',
                    data: undefined
                };
            }

            const product = await ProductRepository.updateProduct(
                {product_id: requestData.product_id},
                {status: requestData.status}
            );

            if (isEmpty(product)) {
                return {
                    error: true,
                    message: 'Product status update failed',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Product status updated successfully',
                data: product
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
     * Delete product
     * DELETE /api/products/delete/:productId
     */
    deleteProduct: async (productId) => {
        try {
            if (isEmpty(productId)) {
                return {
                    error: true,
                    message: 'Product ID is required',
                    data: undefined
                };
            }

            const result = await ProductRepository.deleteProduct({product_id: productId});

            if (result.deletedCount === 0) {
                return {
                    error: true,
                    message: 'Product not found',
                    data: undefined
                };
            }

            return {
                error: false,
                message: 'Product deleted successfully',
                data: {deleted: true}
            };
        } catch (error) {
            return {
                error: true,
                message: error.message,
                data: undefined
            };
        }
    }
};

module.exports = ProductService;