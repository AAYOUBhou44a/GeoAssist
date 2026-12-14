require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/database');

const PORT = process.env.PORT || 3003;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`GeoAssist API démarrée sur le port ${PORT}`);
    });
};

startServer();
