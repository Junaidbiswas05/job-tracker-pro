const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { check, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

router.post('/register', [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
], async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password } = req.body;
    
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });
        
        user = new User({ name, email, password });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();
        
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

router.post('/login', [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
], async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });
        
        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

router.get('/user', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile data via Automated APIs (LeetCode, GitHub)
// @access  Private
router.put('/profile', auth, async (req, res) => {
    try {
        const { leetCodeUsername, githubUsername, experienceLevel } = req.body;
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(401).json({ msg: 'Session expired. Please log in again.' });
        }
        
        let fetchedLeetCodeCount = user.profile.leetCodeCount;
        let fetchedProjectsCount = user.profile.projectsCount;

        // Fetch LeetCode Data
        if (leetCodeUsername) {
            try {
                const lcRes = await fetch(`https://leetcode-stats-api.herokuapp.com/${leetCodeUsername}`);
                const lcData = await lcRes.json();
                if (lcData.status === 'success') {
                    fetchedLeetCodeCount = lcData.totalSolved;
                }
            } catch (err) {
                console.error('LeetCode API error:', err);
            }
        }

        // Fetch GitHub Data
        if (githubUsername) {
            try {
                const ghRes = await fetch(`https://api.github.com/users/${githubUsername}`);
                const ghData = await ghRes.json();
                if (ghData.public_repos !== undefined) {
                    fetchedProjectsCount = ghData.public_repos;
                }
            } catch (err) {
                console.error('GitHub API error:', err);
            }
        }
        
        user.profile = {
            leetCodeUsername: leetCodeUsername || user.profile.leetCodeUsername,
            githubUsername: githubUsername || user.profile.githubUsername,
            leetCodeCount: fetchedLeetCodeCount,
            projectsCount: fetchedProjectsCount,
            experienceLevel: experienceLevel || user.profile.experienceLevel
        };
        
        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
