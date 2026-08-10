import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import JobCard from '../components/JobCard';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    // Helper to safely treat skills as an array
    const safeSkillArray = (skills) => {
        if (Array.isArray(skills)) return skills;
        if (typeof skills === 'string') {
            try {
                const parsed = JSON.parse(skills);
                if (Array.isArray(parsed)) return parsed;
            } catch (e) { }
            return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
        }
        return [];
    };

    const [loading, setLoading] = useState(true);

    // Freelancer State
    const [recommendedJobs, setRecommendedJobs] = useState([]);
    const [appliedJobs, setAppliedJobs] = useState([]);

    // Client State
    const [postedJobs, setPostedJobs] = useState([]);
    const [receivedApplications, setReceivedApplications] = useState([]);
    const [newJob, setNewJob] = useState({
        title: '', description: '', budget: '', requiredSkills: '', location: ''
    });

    // AI Match Modal State
    const [showMatchModal, setShowMatchModal] = useState(false);
    const [selectedJobForMatch, setSelectedJobForMatch] = useState(null);
    const [topMatches, setTopMatches] = useState([]);
    const [loadingMatches, setLoadingMatches] = useState(false);

    useEffect(() => {
        if (user) {
            if (user.role === 'freelancer') {
                fetchFreelancerData();
                fetchAppliedJobs();
            } else {
                fetchClientData();
                fetchReceivedApplications();
            }
        }
    }, [user]);

    const fetchFreelancerData = async () => {
        try {
            const res = await api.get('/jobs/recommendations');
            setRecommendedJobs(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAppliedJobs = async () => {
        try {
            const res = await api.get('/applications/my');
            setAppliedJobs(res.data);
        } catch (err) {
            console.error("Fetch Applications Error:", err);
        }
    };

    const fetchReceivedApplications = async () => {
        try {
            const res = await api.get('/applications/employer');
            setReceivedApplications(res.data);
        } catch (err) {
            console.error("Fetch Received Apps Error:", err);
        }
    };

    const fetchClientData = async () => {
        try {
            const res = await api.get('/jobs');
            console.log("All Jobs:", res.data);
            console.log("Current User ID:", user.id);

            const myJobs = res.data.filter(job =>
                (job.employer && String(job.employer.id) === String(user.id)) ||
                (String(job.employerId) === String(user.id)) ||
                (job.userId && String(job.userId) === String(user.id)) // Added fallback for some potential schemas
            );
            console.log("Filtered My Jobs:", myJobs);
            setPostedJobs(myJobs);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePostJob = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...newJob,
                requiredSkills: newJob.requiredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
            };
            await api.post('/jobs', payload);
            alert('🎉 Job Posted Successfully!');
            fetchClientData(); // Refresh list
            setNewJob({ title: '', description: '', budget: '', requiredSkills: '', location: '' });
            // Optional: Scroll to list
            document.getElementById('my-jobs-list')?.scrollIntoView({ behavior: 'smooth' });
        } catch (err) {
            console.error("Post Job Error:", err);
            alert(`❌ Failed to post job: ${err.response?.data?.msg || err.message}`);
        }
    };

    const handleViewMatches = async (job) => {
        try {
            console.log("Viewing matches for job:", job);
            const jobId = job.id || job._id; // Cover both UUID and Mongo ID just in case
            if (!jobId) {
                alert("Job ID is missing!");
                return;
            }
            setSelectedJobForMatch(job);
            setShowMatchModal(true);
            setLoadingMatches(true);
            setTopMatches([]);

            const url = `/jobs/${jobId}/matches`;
            console.log("Calling API:", url);
            const res = await api.get(url);
            setTopMatches(res.data);
        } catch (err) {
            console.error("Match Error:", err);
            const errorMsg = err.response?.data?.msg || err.message || 'Could not fetch matches';
            alert(`Error: ${errorMsg}`);
            setShowMatchModal(false);
        } finally {
            setLoadingMatches(false);
        }
    };

    const handleAcceptApplication = async (appId, status) => {
        try {
            await api.put(`/applications/${appId}/status`, { status });
            alert(`Application ${status}!`);
            fetchReceivedApplications();
        } catch (err) {
            alert('Failed to update application status');
        }
    };

    const handlePay = async (jobId, freelancerId, amount) => {
        try {
            const res = await api.post('/payments/create-session', { jobId, freelancerId, amount });
            window.location.href = res.data.url;
        } catch (err) {
            alert('Failed to initiate payment');
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                    Dashboard
                    <span className="block text-sm font-medium text-slate-500 mt-1">
                        Welcome back, {user.name} ({user.role})
                    </span>
                </h1>
                {user.role === 'client' && (
                    <button onClick={() => document.getElementById('post-job-form').scrollIntoView({ behavior: 'smooth' })} className="btn-primary md:hidden">
                        Post Job
                    </button>
                )}
            </div>

            {user.role === 'freelancer' ? (
                <div className="space-y-12">
                    {/* Recommended Jobs */}
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <h2 className="text-xl font-bold text-slate-800">Recommended Jobs for You</h2>
                            <span className="badge bg-indigo-100 text-indigo-700">AI Powered</span>
                        </div>

                        {recommendedJobs.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                <p className="text-slate-500">No jobs found matching your profile yet.</p>
                                <p className="text-sm text-slate-400 mt-2">Try updating your skills in your profile.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {recommendedJobs.map(job => (
                                    <JobCard key={job.id} job={job} isFreelancer={true} onApplySuccess={fetchAppliedJobs} />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Applied Jobs */}
                    <div>
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <span className="p-2 bg-blue-100 text-blue-600 rounded-lg">📨</span>
                            Your Applications
                        </h2>
                        {appliedJobs.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                <p className="text-slate-500">You haven't applied to any jobs yet.</p>
                                <button onClick={() => window.location.href = '/jobs'} className="text-indigo-600 font-semibold mt-2 hover:underline">
                                    Browse Jobs →
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {appliedJobs.map(app => (
                                    <div key={app.id} className="relative group">
                                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                                        <div className="relative bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-bold text-slate-800 line-clamp-1">{app.job?.title}</h3>
                                                <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
                                                    {app.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 mb-4 italic">
                                                Employer: {app.job?.employer?.name || 'Unknown'}
                                            </p>
                                            <div className="flex justify-between items-center text-sm text-slate-600">
                                                <span>Budget: ₹{app.job?.budget?.toLocaleString()}</span>
                                                <span className="text-xs text-slate-400">Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Post Job Form */}
                    <div id="post-job-form" className="lg:col-span-1 h-fit">
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-50 sticky top-4">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <span className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">🚀</span>
                                Post a New Job
                            </h2>
                            <form onSubmit={handlePostJob} className="space-y-4">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700">Job Title</label>
                                    <input
                                        type="text" placeholder="e.g. React Native Developer"
                                        className="input-field mt-1"
                                        value={newJob.title}
                                        onChange={e => setNewJob({ ...newJob, title: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-semibold text-slate-700">Description</label>
                                    <textarea
                                        placeholder="Describe the project details..."
                                        className="input-field mt-1 min-h-[100px]"
                                        value={newJob.description}
                                        onChange={e => setNewJob({ ...newJob, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-semibold text-slate-700">Required Skills</label>
                                    <input
                                        type="text" placeholder="React, Node.js (comma separated)"
                                        className="input-field mt-1"
                                        value={newJob.requiredSkills}
                                        onChange={e => setNewJob({ ...newJob, requiredSkills: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">Budget (₹)</label>
                                        <input
                                            type="number" placeholder="50000"
                                            className="input-field mt-1"
                                            value={newJob.budget}
                                            onChange={e => setNewJob({ ...newJob, budget: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">Location</label>
                                        <input
                                            type="text" placeholder="Remote"
                                            className="input-field mt-1"
                                            value={newJob.location}
                                            onChange={e => setNewJob({ ...newJob, location: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <button className="w-full btn-primary mt-4">
                                    Post Job Now
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* My Jobs List */}
                    <div id="my-jobs-list" className="lg:col-span-2 space-y-8">
                        <div>
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="p-2 bg-green-100 text-green-600 rounded-lg">📋</span>
                                Your Posted Jobs
                            </h2>

                            {postedJobs.length === 0 ? (
                                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                    <p className="text-slate-500">You haven't posted any jobs yet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4">
                                    {postedJobs.map(job => (
                                        <div key={job.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-indigo-200 transition-all">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="font-bold text-slate-800">{job.title}</h3>
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                        {job.status}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-500 line-clamp-1 mb-2">{job.description}</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {safeSkillArray(job.requiredSkills).slice(0, 3).map((s, i) => (
                                                        <span key={i} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded">
                                                            {s}
                                                        </span>
                                                    ))}
                                                    {safeSkillArray(job.requiredSkills).length > 3 && (
                                                        <span className="text-[10px] text-slate-400">+{safeSkillArray(job.requiredSkills).length - 3} more</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-right mr-2 hidden md:block">
                                                    <div className="text-xs text-slate-400 font-semibold uppercase">Budget</div>
                                                    <div className="font-bold text-slate-900">₹{job.budget?.toLocaleString()}</div>
                                                </div>
                                                <button
                                                    onClick={() => handleViewMatches(job)}
                                                    className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-xl text-xs hover:bg-indigo-700 transition-all flex items-center gap-2 whitespace-nowrap shadow-md shadow-indigo-100"
                                                >
                                                    <span className="text-sm">✨</span> Find Matches
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {/* Received Applications */}
                        <div className="lg:col-span-3 mt-8">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="p-2 bg-purple-100 text-purple-600 rounded-lg">Inbox</span>
                                Applications Received
                            </h2>
                            {receivedApplications.length === 0 ? (
                                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                    <p className="text-slate-500">No applications received yet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {receivedApplications.map(app => (
                                        <div key={app.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="font-bold text-slate-800">{app.job?.title}</h3>
                                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${app.status === 'accepted' ? 'bg-green-100 text-green-700' : app.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {app.status}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-xl">
                                                <div className="h-10 w-10 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold">
                                                    {app.freelancer?.name?.[0]}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900 text-sm">{app.freelancer?.name}</div>
                                                    <div className="text-xs text-slate-500">{app.freelancer?.hourlyRate ? `₹${app.freelancer.hourlyRate}/hr` : 'Rate not set'}</div>
                                                </div>
                                            </div>

                                            <p className="text-sm text-slate-600 mb-4 line-clamp-3">"{app.proposal || 'No proposal provided.'}"</p>

                                            <div className="mt-auto space-y-2">
                                                {app.status === 'pending' && (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <button
                                                            onClick={() => handleAcceptApplication(app.id, 'accepted')}
                                                            className="btn-primary text-xs py-2"
                                                        >
                                                            Accept
                                                        </button>
                                                        <button
                                                            onClick={() => handleAcceptApplication(app.id, 'rejected')}
                                                            className="bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold py-2 px-4 rounded-xl text-xs transition-all"
                                                        >
                                                            Decline
                                                        </button>
                                                    </div>
                                                )}
                                                {app.status === 'accepted' && (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <button
                                                            onClick={() => window.location.href = `/messages/${app.freelancerId}`}
                                                            className="btn-secondary text-xs py-2"
                                                        >
                                                            Message
                                                        </button>
                                                        <button
                                                            onClick={() => handlePay(app.jobId, app.freelancerId, app.job?.budget)}
                                                            className="bg-green-600 text-white hover:bg-green-700 font-bold py-2 px-4 rounded-xl text-xs transition-all"
                                                        >
                                                            Pay Now
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* AI Match Modal */}
            {showMatchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                        {/* Modal Header */}
                        <div className="bg-indigo-600 p-6 text-white relative">
                            <button
                                onClick={() => setShowMatchModal(false)}
                                className="absolute top-6 right-6 text-indigo-100 hover:text-white transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="p-2 bg-white/20 rounded-lg backdrop-blur-md">✨</span>
                                <h2 className="text-2xl font-bold">AI Best Matches</h2>
                            </div>
                            <p className="text-indigo-100 text-sm">
                                Top candidates found for: <span className="font-bold text-white">"{selectedJobForMatch?.title}"</span>
                            </p>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 max-h-[70vh] overflow-y-auto">
                            {loadingMatches ? (
                                <div className="py-20 flex flex-col items-center justify-center space-y-4">
                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                                    <p className="text-slate-500 font-medium animate-pulse">Analyzing profiles and calculating scores...</p>
                                </div>
                            ) : topMatches.length === 0 ? (
                                <div className="py-12 text-center">
                                    <div className="mb-4 text-4xl">🔍</div>
                                    <h3 className="text-lg font-bold text-slate-800 mb-1">No matches found matching criteria.</h3>
                                    <p className="text-slate-500">The AI didn't find anyone currently meeting the skill and budget requirements.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {topMatches.map((freelancer, index) => (
                                        <div key={freelancer.id} className="group relative flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:bg-slate-50 transition-all duration-300">
                                            <div className="flex items-center gap-4 mb-4 md:mb-0">
                                                <div className="h-14 w-14 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-lg">
                                                    {freelancer.name?.[0]}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{freelancer.name}</h4>
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${freelancer.matchScore >= 80 ? 'bg-green-100 text-green-700' :
                                                            freelancer.matchScore >= 50 ? 'bg-yellow-100 text-yellow-700' :
                                                                'bg-red-100 text-red-700'
                                                            }`}>
                                                            {freelancer.matchScore}% Match
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 mt-0.5">{freelancer.location || 'Remote'} • ₹{freelancer.hourlyRate || '---'}/hr</p>
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        {safeSkillArray(freelancer.skills).slice(0, 4).map((skill, i) => (
                                                            <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 text-slate-600 rounded-md text-[9px] font-medium">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => window.location.href = `/messages/${freelancer.id}`}
                                                className="btn-primary text-xs py-2.5 px-6 shadow-sm group-hover:shadow-indigo-100 transition-all"
                                            >
                                                Direct Message
                                            </button>
                                        </div>
                                    ))}
                                    <div className="pt-4 text-center">
                                        <p className="text-xs text-slate-400 italic">Scores are calculated based on skills, rate compatibility, and history.</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                            <button
                                onClick={() => setShowMatchModal(false)}
                                className="px-6 py-2.5 font-bold text-slate-600 hover:text-slate-800 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
