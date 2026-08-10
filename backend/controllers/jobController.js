const Job = require('../models/Job');
const User = require('../models/User');
const { calculateMatchScore } = require('../utils/aiMatcher');

// Post a Job
exports.createJob = async (req, res) => {
    try {
        const { title, description, requiredSkills, budget, location } = req.body;

        let skillsArray = [];
        if (typeof requiredSkills === 'string') {
            skillsArray = requiredSkills.split(',').map(s => s.trim());
        } else if (Array.isArray(requiredSkills)) {
            skillsArray = requiredSkills;
        }

        const newJob = await Job.create({
            employerId: req.user.id,
            title,
            description,
            requiredSkills: skillsArray,
            budget: parseFloat(budget),
            location
        });

        res.json(newJob);
    } catch (err) {
        console.error("Job Creation Error:", err);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// Get All Jobs
exports.getJobs = async (req, res) => {
    try {
        // Include employer details
        const jobs = await Job.findAll({
            include: [{
                model: User,
                as: 'employer',
                attributes: ['name', 'email']
            }],
            order: [['createdAt', 'DESC']]
        });
        res.json(jobs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Top Freelancers for a Job (AI Matching)
exports.getJobMatches = async (req, res) => {
    try {
        const jobId = req.params.id;
        console.log("Fetching matches for Job ID:", jobId);

        const job = await Job.findByPk(jobId);
        if (!job) {
            return res.status(404).json({ msg: 'Job not found' });
        }

        const freelancers = await User.findAll({ where: { role: 'freelancer' } });
        const jobData = typeof job.toJSON === 'function' ? job.toJSON() : job;

        const matches = freelancers.map(f => {
            try {
                const fData = typeof f.toJSON === 'function' ? f.toJSON() : f;
                const score = calculateMatchScore(jobData, fData);
                return {
                    id: fData.id,
                    name: fData.name,
                    skills: fData.skills,
                    hourlyRate: fData.hourlyRate,
                    location: fData.location,
                    matchScore: score
                };
            } catch (innerErr) {
                console.error("Single Match Error:", innerErr);
                return null;
            }
        }).filter(m => m !== null);

        matches.sort((a, b) => b.matchScore - a.matchScore);
        res.json(matches.slice(0, 5));

    } catch (err) {
        console.error("Match Calculation Error:", err);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// Get Top Jobs for a Freelancer (AI Matching)
exports.getFreelancerMatches = async (req, res) => {
    try {
        const freelancer = await User.findByPk(req.user.id);
        if (!freelancer) return res.status(404).json({ msg: 'User not found' });

        const jobs = await Job.findAll({
            where: { status: 'open' },
            include: [{
                model: User,
                as: 'employer',
                attributes: ['name', 'email']
            }]
        });

        const freelancerData = freelancer.toJSON();

        const matches = jobs.map(job => {
            const jobData = job.toJSON();
            const score = calculateMatchScore(jobData, freelancerData);
            return { ...jobData, matchScore: score };
        });

        matches.sort((a, b) => b.matchScore - a.matchScore);
        res.json(matches.slice(0, 5));

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
