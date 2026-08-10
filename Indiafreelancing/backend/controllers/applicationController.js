const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

// Apply to a Job
exports.applyToJob = async (req, res) => {
    try {
        const { jobId, proposal, bidAmount } = req.body;
        const freelancerId = req.user.id;

        // Check if already applied
        const existingApplication = await Application.findOne({
            where: { jobId, freelancerId }
        });

        if (existingApplication) {
            return res.status(400).json({ msg: 'You have already applied for this job' });
        }

        const application = await Application.create({
            jobId,
            freelancerId,
            proposal,
            bidAmount
        });

        res.status(201).json(application);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get My Applications (for Freelancer)
exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.findAll({
            where: { freelancerId: req.user.id },
            include: [
                {
                    model: Job,
                    as: 'job',
                    include: [
                        {
                            model: User,
                            as: 'employer',
                            attributes: ['name', 'email']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(applications);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Applications for My Posted Jobs (for Employer)
exports.getEmployerApplications = async (req, res) => {
    try {
        const applications = await Application.findAll({
            include: [
                {
                    model: Job,
                    as: 'job',
                    where: { employerId: req.user.id }
                },
                {
                    model: User,
                    as: 'freelancer',
                    attributes: ['id', 'name', 'email', 'skills', 'hourlyRate']
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(applications);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Update Application Status (Accept/Reject)
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body; // 'accepted' or 'rejected'
        const application = await Application.findByPk(req.params.id, {
            include: [{ model: Job, as: 'job' }]
        });

        if (!application) {
            return res.status(404).json({ msg: 'Application not found' });
        }

        // Check if user is the employer of the job
        if (application.job.employerId !== req.user.id) {
            return res.status(401).json({ msg: 'Unauthorized' });
        }

        application.status = status;
        await application.save();

        // Trigger Notification (We'll implement this properly later)
        // For now, let's just log it or assume a Notification model exists
        try {
            const Notification = require('../models/Notification');
            await Notification.create({
                userId: application.freelancerId,
                title: 'Application Update',
                message: `Your application for "${application.job.title}" has been ${status}.`,
                type: 'application_update',
                link: `/dashboard`
            });
        } catch (notifErr) {
            console.error('Failed to create notification:', notifErr.message);
        }

        res.json(application);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
