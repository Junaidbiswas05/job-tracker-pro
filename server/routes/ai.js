const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { predictSuccess, categorizeCompany } = require('../utils/aiLogic');
const User = require('../models/User');

// @route   POST /api/ai/predict
// @desc    Get ML prediction for a specific application
// @access  Private
router.post('/predict', auth, async (req, res) => {
    const { companyName, role } = req.body;
    if (!companyName || !role) {
        return res.status(400).json({ msg: 'Please provide company name and role' });
    }
    
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(401).json({ msg: 'Session expired (Database reset). Please log out and log in again.' });
        }
        
        if (!user.profile || (!user.profile.leetCodeUsername && !user.profile.githubUsername)) {
            return res.status(400).json({ 
                msg: 'Profile not synced! Please click "My ML Profile" at the top and add your LeetCode or GitHub usernames first.' 
            });
        }

        const companyType = categorizeCompany(companyName);
        const prediction = predictSuccess(companyType, role, user.profile);
        
        res.json({
            companyType,
            ...prediction
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error in Prediction');
    }
});

// @route   POST /api/ai/chat
// @desc    Simulate Agentic AI LLM Chatbot response
// @access  Private
router.post('/chat', auth, (req, res) => {
    const { message } = req.body;
    const msgLower = message.toLowerCase();
    
    let aiResponse = "I'm your Agentic AI Mentor. Please ask me about interview preparation, resume reviews, or company specific tips!";
    
    if (msgLower.includes('resume')) {
        aiResponse = "To pass ATS (Applicant Tracking Systems), make sure your resume includes keywords like 'React', 'Node.js', 'MERN', and quantifies your achievements (e.g., 'Improved performance by 20%').";
    } else if (msgLower.includes('faang') || msgLower.includes('google')) {
        aiResponse = "For FAANG companies, you must prioritize Data Structures (Trees, Graphs, DP) and System Design. Practice on LeetCode consistently and do mock interviews.";
    } else if (msgLower.includes('pwc') || msgLower.includes('service')) {
        aiResponse = "For service-based companies like PwC, focus on strong communication, aptitude/reasoning skills, SQL, and core programming fundamentals (OOPs).";
    } else if (msgLower.includes('devops') || msgLower.includes('aws')) {
        aiResponse = "DevOps is crucial. Highlighting Docker, CI/CD pipelines (GitHub Actions), and AWS Elastic Beanstalk on your resume will significantly boost your profile for top-tier roles.";
    }

    res.json({
        response: aiResponse,
        model: "JobTracker-LLM-v1",
        processing_time: "0.24s"
    });
});

module.exports = router;
