const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('🔍 Current directory:', __dirname);
console.log('🔍 MONGODB_URI:', process.env.MONGODB_URI);
console.log('🔍 PORT:', process.env.PORT);

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const {sendFailureMessage} = require('./common/responders/apiResponder');
const DataBaseConnection = require('./config/database');

const PORT = process.env.PORT || 5026;
const App = express();

// Middleware
App.use(helmet());
App.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3027',
    credentials: true
}));
App.use(express.json());
App.use(express.urlencoded({extended: true}));

// Routes
App.use('/api/auth', require('./modules/auth/auth.routes'));
App.use('/api/invoices', require('./modules/invoices/invoice.routes'));
App.use('/api/customers', require('./modules/customers/customer.routes'));
App.use('/api/products', require('./modules/products/product.routes'));

// Health check
App.get('/health', (req, res) => {
    res.status(200).json({
        error: false,
        message: 'Server is running',
        data: {
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV || 'development',
            version: '1.0.0'
        }
    });
});

// 404 handler
App.use('/*path', (req, res) => {
    return sendFailureMessage(res, `Route ${req.originalUrl} not found`, 404);
});

// Error handler
App.use((err, req, res, next) => {
    console.error('Error:', err);
    return sendFailureMessage(res, err.message || 'Internal server error', 500);
});

// Start server function
const startServer = async () => {
    try {
        // First connect to database
        await DataBaseConnection.connectDB();
        
        // Then start the server
        App.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Start everything
startServer();

module.exports = App;