import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <h1 className="text-2xl font-bold mb-6 text-slate-800">Your Notifications</h1>

            {loading ? (
                <div className="text-center py-10">Loading...</div>
            ) : notifications.length === 0 ? (
                <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
                    No notifications yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {notifications.map(notif => (
                        <div
                            key={notif.id}
                            className={`p-4 rounded-xl border transition-all ${notif.isRead ? 'bg-white border-slate-100' : 'bg-indigo-50 border-indigo-100 shadow-sm'}`}
                            onClick={() => !notif.isRead && markAsRead(notif.id)}
                        >
                            <div className="flex justify-between items-start">
                                <h3 className={`font-bold ${notif.isRead ? 'text-slate-700' : 'text-indigo-800'}`}>
                                    {notif.title}
                                </h3>
                                <span className="text-[10px] text-slate-400">
                                    {new Date(notif.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 mt-1">{notif.message}</p>

                            {notif.link && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        window.location.href = notif.link;
                                    }}
                                    className="mt-3 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                                >
                                    View Details →
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
