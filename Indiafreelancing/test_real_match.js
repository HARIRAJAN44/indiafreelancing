const { sequelize } = require('./backend/config/db');
const User = require('./backend/models/User');
const Job = require('./backend/models/Job');
const { calculateMatchScore } = require('./backend/utils/aiMatcher');

async function testMatch() {
    try {
        await sequelize.authenticate();
        console.log("DB Connected.");

        const job = await Job.findOne();
        if (!job) {
            console.log("No jobs in DB to test with.");
            process.exit(0);
        }

        console.log("Testing with Job:", job.id);

        const freelancers = await User.findAll({ where: { role: 'freelancer' } });
        console.log(`Found ${freelancers.length} freelancers.`);

        const jobData = job.toJSON();

        const matches = freelancers.map(freelancer => {
            const freelancerData = freelancer.toJSON();
            const score = calculateMatchScore(jobData, freelancerData);
            return { ...freelancerData, matchScore: score };
        });

        matches.sort((a, b) => b.matchScore - a.matchScore);
        console.log("Top matches:", matches.slice(0, 2).map(m => ({ name: m.name, score: m.matchScore })));

        process.exit(0);
    } catch (err) {
        console.error("DEBUG CRASH:", err);
        process.exit(1);
    }
}

testMatch();
