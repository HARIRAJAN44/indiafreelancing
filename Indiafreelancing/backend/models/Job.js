const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User'); // Import for association inside server.js or index.js, but here for reference

const Job = sequelize.define('Job', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    employerId: {
        type: DataTypes.UUID,
        allowNull: false
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    requiredSkills: {
        type: DataTypes.TEXT,
        get() {
            const rawValue = this.getDataValue('requiredSkills');
            if (!rawValue) return [];
            try {
                return typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
            } catch (e) {
                return rawValue.split(',').map(s => s.trim());
            }
        },
        set(val) {
            this.setDataValue('requiredSkills', JSON.stringify(val));
        }
    },
    budget: {
        type: DataTypes.FLOAT
    },
    location: {
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.ENUM('open', 'closed'),
        defaultValue: 'open'
    }
});

module.exports = Job;
