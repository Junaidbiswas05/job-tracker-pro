import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Send, X, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hello! I am your Agentic AI Mentor. How can I help you prepare for your FAANG or product-based interviews today?", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/ai/chat`, { message: userMsg }, { headers: { 'x-auth-token': token } });
            
            setTimeout(() => {
                setMessages(prev => [...prev, { text: res.data.response, sender: 'bot' }]);
                setIsLoading(false);
            }, 600); // Simulate typing delay
        } catch (err) {
            setMessages(prev => [...prev, { text: "Network error communicating with AI Model.", sender: 'bot' }]);
            setIsLoading(false);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        style={{
                            width: '350px',
                            height: '500px',
                            background: 'rgba(15, 23, 42, 0.95)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(99, 102, 241, 0.3)',
                            borderRadius: '16px',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.2)',
                            display: 'flex',
                            flexDirection: 'column',
                            marginBottom: '20px',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Header */}
                        <div style={{ padding: '15px 20px', background: 'rgba(99, 102, 241, 0.2)', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Bot size={24} color="#a855f7" />
                                <strong style={{ color: 'white' }}>Agentic AI Mentor</strong>
                            </div>
                            <X size={20} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setIsOpen(false)} />
                        </div>
                        
                        {/* Chat Area */}
                        <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {messages.map((msg, idx) => (
                                <div key={idx} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                                    <div style={{
                                        background: msg.sender === 'user' ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(30, 41, 59, 0.8)',
                                        color: 'white',
                                        padding: '10px 15px',
                                        borderRadius: '12px',
                                        border: msg.sender === 'bot' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                        fontSize: '0.9rem',
                                        lineHeight: '1.4'
                                    }}>
                                        {msg.text}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px', textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                                        {msg.sender === 'bot' ? 'Deep Learning Model' : 'You'}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div style={{ alignSelf: 'flex-start', color: '#a855f7', fontSize: '0.9rem' }}>
                                    <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.5 }}>Thinking...</motion.span>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={sendMessage} style={{ padding: '15px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '10px' }}>
                            <input 
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask about FAANG, resumes..."
                                style={{
                                    flex: 1,
                                    background: 'rgba(30, 41, 59, 0.5)',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    color: 'white',
                                    padding: '10px 15px',
                                    borderRadius: '20px',
                                    outline: 'none',
                                    fontSize: '0.9rem'
                                }}
                            />
                            <button type="submit" style={{
                                background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                                border: 'none',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                color: 'white'
                            }}>
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {!isOpen && (
                <motion.button 
                    whileHover={{ scale: 1.1, boxShadow: '0 0 20px rgba(168, 85, 247, 0.6)' }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(true)}
                    style={{
                        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                        border: 'none',
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        color: 'white',
                        boxShadow: '0 10px 25px rgba(99, 102, 241, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <MessageSquare size={28} />
                </motion.button>
            )}
        </div>
    );
};

export default Chatbot;
