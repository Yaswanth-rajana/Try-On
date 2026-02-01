const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Try-On API',
            version: '1.0.0',
            description: 'API Documentation for Virtual Try-On Service',
            contact: {
                name: 'API Support',
                email: 'support@example.com',
            },
        },
        servers: [
            {
                url: 'http://localhost:5001',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                // We can define schema refs here or in JSDoc
            },
        },
    },
    apis: ['./routes/*.js', './types/*.js'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

module.exports = specs;
