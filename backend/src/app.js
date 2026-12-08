const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Route de test
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'GeoAssist API fonctionne correctement'
    });
});

module.exports = app;