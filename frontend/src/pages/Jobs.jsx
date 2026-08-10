import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import JobCard from '../components/JobCard';

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, full-time, part-time, contract

    useEffect(() => {
        fetchJobs();
    }, []);

    useEffect(() => {
        filterJobs();
    }, [searchTerm, filterType, jobs]);

    const fetchJobs = async () => {
        try {
            const res = await api.get('/jobs');
            setJobs(res.data);
            setFilteredJobs(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filterJobs = () => {
        let results = jobs;

        // Search Filter
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            results = results.filter(job => {
                const skills = Array.isArray(job.requiredSkills) ? job.requiredSkills : (typeof job.requiredSkills === 'string' ? job.requiredSkills.split(',') : []);
                return job.title.toLowerCase().includes(lowerTerm) ||
                    job.description.toLowerCase().includes(lowerTerm) ||
                    skills.some(skill => skill.toLowerCase().includes(lowerTerm));
            });
        }

        // Type Filter (Mock logic as job type isn't fully in DB yet, assuming description or title might have it or just ignore for now)
        // For now, let's filter by budget range as a proxy for "type" just to show functionality, or add a proper field later.
        // Actually, let's filter by location presence
        if (filterType !== 'all') {
            // Placeholder logic
        }

        setFilteredJobs(results);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
                        Browse Jobs
                    </h1>
                    <p className="mt-5 max-w-xl mx-auto text-xl text-gray-500">
                        Find the perfect project that matches your skills and passion.
                    </p>
                </div>

                {/* Filters */}
                <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-center">
                    <input
                        type="text"
                        placeholder="Search by title, skill, or keyword..."
                        className="input-field max-w-md"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {/* Add more filters here if needed */}
                </div>

                {/* Job Grid */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    </div>
                ) : filteredJobs.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        No jobs found matching your criteria.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredJobs.map(job => (
                            <JobCard key={job.id} job={job} isFreelancer={true} /> // Reusing isFreelancer logic for Apply button
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Jobs;
