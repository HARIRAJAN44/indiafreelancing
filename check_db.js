const { sequelize } = require('./backend/config/db');

async function checkSchema() {
    try {
        const [users] = await sequelize.query("DESCRIBE Users");
        console.log("USERS FIELDS:", users.map(u => u.Field).join(', '));

        const [jobs] = await sequelize.query("DESCRIBE Jobs");
        console.log("JOBS FIELDS:", jobs.map(j => j.Field).join(', '));

        process.exit(0);
    } catch (err) {
        console.error("SCHEMA ERROR:", err);
        process.exit(1);
    }
}

checkSchema();
