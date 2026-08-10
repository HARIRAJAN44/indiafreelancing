import React from 'react';
import { Link } from 'react-router-dom';

const Terms = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Terms and Conditions</h1>
                    <p className="text-gray-600">Last updated: February 10, 2026</p>
                </div>

                <div className="space-y-8 text-gray-700 leading-relaxed">
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">1. Acceptance of Terms</h2>
                        <p>
                            By accessing and using IndiaFreelancing, you agree to be bound by these Terms and Conditions.
                            If you do not agree with any part of these terms, you must not use our platform.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">2. User Account and Verification</h2>
                        <p>
                            To use our services, you must register for an account and verify your email address via OTP.
                            You are responsible for maintaining the confidentiality of your account credentials and for
                            all activities that occur under your account.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">3. Freelancer and Client Obligations</h2>
                        <ul className="list-disc pl-6 space-y-2">
                            <li><b>Freelancers:</b> Agree to provide accurate skill profiles and deliver work as per agreed timelines and quality standards.</li>
                            <li><b>Clients:</b> Agree to provide clear job descriptions and make timely payments for successfully completed milestones.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">4. AI Matching and Data Privacy</h2>
                        <p>
                            Our platform uses AI algorithms to match freelancers with relevant jobs. By using the platform,
                            you consent to the processing of your profile data for this purpose. We prioritize your data
                            privacy and do not sell your personal information to third parties.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">5. Payments and Fees</h2>
                        <p>
                            Payments are processed through our secure payment gateway. IndiaFreelancing may charge a
                            nominal service fee on transactions, which will be clearly displayed before any payment is made.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">6. Prohibited Activities</h2>
                        <p>
                            Users are prohibited from using the platform for any illegal activities, harassment,
                            intellectual property infringement, or attempting to bypass the platform's payment system.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">7. Limitation of Liability</h2>
                        <p>
                            IndiaFreelancing is a marketplace connecting independent parties. We are not responsible
                            for the quality of work or conduct of users, though we provide tools for dispute resolution.
                        </p>
                    </section>
                </div>

                <div className="mt-12 pt-8 border-t border-gray-100 text-center">
                    <Link to="/register" className="btn-primary inline-flex">
                        Back to Registration
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Terms;
