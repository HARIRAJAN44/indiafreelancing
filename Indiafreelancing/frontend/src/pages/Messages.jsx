import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const Messages = () => {
    const { userId } = useParams(); // The user we are chatting with
    const { user } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [conversationList, setConversationList] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchConversationList();
        if (userId) {
            fetchMessages(userId);
        } else {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchConversationList = async () => {
        try {
            const res = await api.get('/messages/list');
            setConversationList(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMessages = async (id) => {
        try {
            setLoading(true);
            const res = await api.get(`/messages/${id}`);
            setMessages(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !userId) return;

        try {
            const res = await api.post('/messages', {
                receiverId: userId,
                content: newMessage
            });

            setMessages([...messages, res.data.message]);
            setNewMessage('');

            if (res.data.nlpWarning) {
                alert(res.data.nlpWarning);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to send message');
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 h-[calc(100vh-100px)]">
            <div className="flex bg-white rounded-2xl shadow-xl overflow-hidden h-full border border-slate-100">
                {/* Conversations Sidebar */}
                <div className="w-1/3 border-r border-slate-100 flex flex-col">
                    <div className="p-4 bg-indigo-600 text-white font-bold">
                        Messages
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {conversationList.length === 0 ? (
                            <div className="p-8 text-center text-slate-400 text-sm">
                                No conversations yet
                            </div>
                        ) : (
                            conversationList.map(item => (
                                <div
                                    key={item.id}
                                    onClick={() => window.location.href = `/messages/${item.id}`}
                                    className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${userId === item.id ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : ''}`}
                                >
                                    <div className="font-bold text-slate-800">{item.name}</div>
                                    <div className="text-xs text-slate-500 uppercase">{item.role}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-slate-50">
                    {userId ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between">
                                <div className="font-bold text-slate-800">
                                    Chatting with {conversationList.find(c => c.id === userId)?.name || 'User'}
                                </div>
                            </div>

                            {/* Messages List */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {loading ? (
                                    <div className="text-center py-10">Loading...</div>
                                ) : messages.length === 0 ? (
                                    <div className="text-center py-10 text-slate-400 italic">Start the conversation!</div>
                                ) : (
                                    messages.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div className={`max-w-[70%] p-3 rounded-2xl text-sm shadow-sm ${msg.senderId === user.id
                                                ? 'bg-indigo-600 text-white rounded-tr-none'
                                                : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                                                }`}>
                                                {msg.content}
                                                <div className={`text-[10px] mt-1 opacity-70 ${msg.senderId === user.id ? 'text-right' : 'text-left'}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    {msg.sentiment && <span className="ml-2 font-bold px-1 rounded bg-black/10">{msg.sentiment}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    className="flex-1 input-field"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button type="submit" className="btn-primary px-6">
                                    Send
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-slate-400 italic">
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Messages;
