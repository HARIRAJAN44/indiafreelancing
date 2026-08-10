import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('processing');
    const paymentId = searchParams.get('paymentId');

    useEffect(() => {
        if (paymentId) {
            confirmPayment();
        }
    }, [paymentId]);

    const confirmPayment = async () => {
        try {
            await api.post(`/payments/confirm/${paymentId}`);
            setStatus('success');
            // Redirect after 3 seconds
            setTimeout(() => {
                navigate('/dashboard');
            }, 5000);
        } catch (err) {
            console.error(err);
            setStatus('error');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-2xl text-center">
                {status === 'processing' && (
                    <>
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-6"></div>
                        <h1 className="text-2xl font-bold text-slate-800">Confirming Payment...</h1>
                        <p className="text-slate-500 mt-2">Please do not close this window.</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="bg-green-100 text-green-600 h-20 w-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
                            ✓
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800">Payment Successful!</h1>
                        <p className="text-slate-500 mt-2">The freelancer has been notified. You are being redirected to your dashboard.</p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="mt-8 btn-primary w-full"
                        >
                            Go to Dashboard Now
                        </button>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="bg-red-100 text-red-600 h-20 w-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
                            ✕
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800">Payment Failed</h1>
                        <p className="text-slate-500 mt-2">There was an error processing your transaction.</p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="mt-8 btn-secondary w-full"
                        >
                            Return to Dashboard
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentSuccess;
