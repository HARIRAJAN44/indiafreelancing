const User = require('../models/User');
const Job = require('../models/Job');
const { checkProfileSafety } = require('../utils/trustSafety');

exports.getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.count();
        const totalJobs = await Job.count();

        // Find flagged users
        const users = await User.findAll({ where: { role: 'freelancer' } });

        const flaggedUsers = users.filter(user => {
            const userData = user.toJSON();
            const flags = checkProfileSafety(userData);
            return flags.length > 0;
        }).map(u => {
            const userData = u.toJSON();
            return { id: userData.id, name: userData.name, flags: checkProfileSafety(userData) };
        });

        res.json({
            totalUsers,
            totalJobs,
            flaggedUsers
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
