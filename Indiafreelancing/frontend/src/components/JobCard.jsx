import React, { useState } from 'react';
import api from '../utils/api';

const JobCard = ({ job, isFreelancer, onApplySuccess }) => {
    const [applying, setApplying] = useState(false);

    const handleApply = async () => {
        try {
            setApplying(true);
            await api.post('/applications', { jobId: job.id });
            alert('Application submitted successfully!');
            if (onApplySuccess) onApplySuccess(job.id);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.msg || 'Failed to apply for job');
        } finally {
            setApplying(false);
        }
    };

    // Helper to determine match color
    const getMatchColor = (score) => {
        if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    return (
        <div className="card hover:border-indigo-200 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                        {job.title}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                        Posted by {job.employer?.name || 'Unknown'}
                    </p>
                </div>
                {isFreelancer && job.matchScore !== undefined && (
                    <div className={`flex flex-col items-end`}>
                        <div className={`px-3 py-1 rounded-full text-sm font-bold border ${getMatchColor(job.matchScore)}`}>
                            {job.matchScore}% Match
                        </div>
                    </div>
                )}
            </div>

            <div className="mb-4">
                <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed">
                    {job.description}
                </p>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
                {(Array.isArray(job.requiredSkills) ? job.requiredSkills : (typeof job.requiredSkills === 'string' ? job.requiredSkills.split(',') : []))
                    .filter(s => String(s).trim().length > 0)
                    .map((skill, index) => (
                        <span key={index} className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-100">
                            {String(skill).trim()}
                        </span>
                    ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Budget</span>
                    <span className="font-bold text-slate-900">₹{job.budget?.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Location</span>
                    <span className="font-medium text-slate-700">{job.location || 'Remote'}</span>
                </div>
            </div>

            {isFreelancer ? (
                <button
                    className={`w-full mt-5 btn-primary ${applying ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={handleApply}
                    disabled={applying}
                >
                    {applying ? 'Applying...' : 'Apply Now'}
                </button>
            ) : (
                <div className="mt-4 flex justify-between items-center">
                    <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {job.status}
                    </span>
                    <button className="text-indigo-600 text-sm font-semibold hover:text-indigo-800 transition-colors">
                        View Details →
                    </button>
                </div>
            )}
        </div>
    );
};

export default JobCard;
