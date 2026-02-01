const client = require('prom-client');

// Create a Registry
const register = new client.Registry();

// Add default metrics (CPU, Memory, Event Loop)
client.collectDefaultMetrics({ register });

// Define custom metrics
const httpRequestDurationMicroseconds = new client.Histogram({
    name: 'http_request_duration_ms',
    help: 'Duration of HTTP requests in ms',
    labelNames: ['method', 'route', 'code'],
    buckets: [50, 100, 200, 500, 1000, 3000, 5000] // Buckets for response time
});

const vtonJobCounter = new client.Counter({
    name: 'vton_jobs_total',
    help: 'Total number of VTON jobs triggered',
    labelNames: ['status', 'model']
});

// Register custom metrics
register.registerMetric(httpRequestDurationMicroseconds);
register.registerMetric(vtonJobCounter);

module.exports = {
    register,
    httpRequestDurationMicroseconds,
    vtonJobCounter
};
