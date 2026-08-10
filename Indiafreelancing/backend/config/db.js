const { Sequelize } = require('sequelize');

// Connect to XAMPP MySQL (Default: root, no password, port 3306)
// Ensure you have created a database named 'indiafreelancing' in phpMyAdmin
const sequelize = new Sequelize('indiafreelancing', 'root', '', {
    host: 'localhost',
    dialect: 'mysql',
    logging: false, // Set to console.log to see SQL queries
});

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('MySQL Connected (XAMPP)');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
};

module.exports = { sequelize, connectDB };
