import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="min-h-screen flex flex-col">
            {/* Hero Section */}
            <div className="flex-grow flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-900 text-white p-6 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight text-white">
                        Find Your Next <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-purple-200">Big Opportunity</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-indigo-100 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
                        India's smartest freelancing platform powered by AI.
                        We match your skills with the perfect projects in seconds.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/register" className="bg-white text-indigo-900 px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-50 transition-all shadow-xl transform hover:-translate-y-1">
                            Get Started
                        </Link>
                        <Link to="/jobs" className="bg-indigo-700/50 backdrop-blur-sm border border-indigo-400/30 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-700/70 transition-all shadow-lg">
                            Browse Jobs
                        </Link>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="bg-white py-20 px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
                    <div className="p-8 rounded-2xl bg-indigo-50 border border-indigo-100 hover:shadow-xl transition-all duration-300 group">
                        <div className="bg-white w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-6 shadow-sm group-hover:scale-110 transition-transform">
                            🤖
                        </div>
                        <h3 className="text-2xl font-bold mb-3 text-slate-800">AI Matching</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Our smart algorithm scores jobs based on your skills, rate, and availability to find your perfect match.
                        </p>
                    </div>
                    <div className="p-8 rounded-2xl bg-purple-50 border border-purple-100 hover:shadow-xl transition-all duration-300 group">
                        <div className="bg-white w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-6 shadow-sm group-hover:scale-110 transition-transform">
                            🇮🇳
                        </div>
                        <h3 className="text-2xl font-bold mb-3 text-slate-800">Local Payments</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Seamless integration with UPI, Netbanking, and popular Indian payment gateways ensuring fast payouts.
                        </p>
                    </div>
                    <div className="p-8 rounded-2xl bg-teal-50 border border-teal-100 hover:shadow-xl transition-all duration-300 group">
                        <div className="bg-white w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-6 shadow-sm group-hover:scale-110 transition-transform">
                            ✅
                        </div>
                        <h3 className="text-2xl font-bold mb-3 text-slate-800">Verified Profiles</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Trust & Safety checks to ensure genuine clients and high-quality freelancers for every project.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
