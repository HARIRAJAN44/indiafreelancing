import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow p-4">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-blue-600">
                    IndiaFreelance
                </Link>
                <div className="flex gap-4 items-center">
                    <Link to="/jobs" className="text-gray-600 hover:text-blue-500">Browse Jobs</Link>

                    {user ? (
                        <>
                            <Link to="/dashboard" className="text-gray-600 hover:text-blue-500">Dashboard</Link>
                            <Link to="/messages" className="text-gray-600 hover:text-blue-500">Messages</Link>
                            <Link to="/notifications" className="text-gray-600 hover:text-blue-500">Alerts</Link>
                            <span className="text-sm font-semibold text-gray-800">Hello, {user.name}</span>
                            <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-600 hover:text-blue-500 font-medium">Login</Link>
                            <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
