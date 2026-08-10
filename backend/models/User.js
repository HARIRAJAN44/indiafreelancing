const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    role: {
        type: DataTypes.ENUM('freelancer', 'client', 'admin'),
        defaultValue: 'freelancer'
    },

    // Specific fields
    skills: {
        type: DataTypes.TEXT,
        get() {
            const rawValue = this.getDataValue('skills');
            if (!rawValue) return [];
            try {
                return typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
            } catch (e) {
                return rawValue.split(',').map(s => s.trim());
            }
        },
        set(val) {
            this.setDataValue('skills', JSON.stringify(val));
        }
    },
    hourlyRate: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    availability: {
        type: DataTypes.STRING
    },
    experienceYears: {
        type: DataTypes.INTEGER
    },
    location: {
        type: DataTypes.STRING
    },
    isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    otpCode: {
        type: DataTypes.STRING,
        allowNull: true
    },
    otpExpires: {
        type: DataTypes.DATE,
        allowNull: true
    }
});

module.exports = User;
