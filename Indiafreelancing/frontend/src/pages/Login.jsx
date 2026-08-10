import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const { login, verifyOTP, resendOTP } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const res = await login(formData.email, formData.password);
            navigate('/dashboard');
        } catch (err) {
            if (err.response?.data?.unverified) {
                setShowOTP(true);
                setError('Please verify your email to continue.');
            } else {
                setError(err.response?.data?.msg || 'Invalid email or password');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await verifyOTP(formData.email, otp);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.msg || 'Invalid OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = async () => {
        try {
            await resendOTP(formData.email);
            alert('OTP resent to your email.');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to resend OTP');
        }
    };

    if (showOTP) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg border border-gray-100">
                    <div className="text-center">
                        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                            Verify Your Email
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            We've sent a code to {formData.email}
                        </p>
                    </div>
                    {error && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm text-center">{error}</div>}

                    <form className="mt-8 space-y-6" onSubmit={handleVerifyOTP}>
                        <input
                            type="text"
                            placeholder="6-digit OTP"
                            className="input-field"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            maxLength="6"
                            required
                        />
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-md transition-all disabled:bg-indigo-400"
                        >
                            {isLoading ? 'Verifying...' : 'Verify OTP'}
                        </button>
                        <div className="flex flex-col space-y-2 text-center">
                            <button
                                type="button"
                                onClick={handleResendOTP}
                                className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
                            >
                                Resend OTP
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowOTP(false)}
                                className="text-sm text-gray-500 hover:text-gray-700"
                            >
                                Back to Login
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg border border-gray-100">
                <div className="text-center">
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        Welcome Back
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Sign in to your account
                    </p>
                </div>
                {error && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm text-center">{error}</div>}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px space-y-4">
                        <input
                            type="email" placeholder="Email Address"
                            className="input-field"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                        <input
                            type="password" placeholder="Password"
                            className="input-field"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="text-sm">
                            <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                                Forgot your password?
                            </a>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-md transition-all disabled:bg-indigo-400"
                        >
                            {isLoading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </div>
                </form>

                <div className="text-center mt-4">
                    <p className="text-sm text-gray-600">
                        Don't have an account? <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">Sign up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
