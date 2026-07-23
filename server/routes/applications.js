const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Application = require('../models/Application');

// @route   GET /api/applications
// @desc    Get all users applications
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const applications = await Application.find({ user: req.user.id }).sort({ dateApplied: -1 });
        res.json(applications);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/applications
// @desc    Add new application
// @access  Private
router.post('/', auth, async (req, res) => {
    const { companyName, role, status, dateApplied, notes } = req.body;

    try {
        const newApplication = new Application({
            companyName,
            role,
            status,
            dateApplied,
            notes,
            user: req.user.id
        });

        const application = await newApplication.save();
        res.json(application);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/applications/:id
// @desc    Update application
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { companyName, role, status, dateApplied, notes } = req.body;

    // Build application object
    const applicationFields = {};
    if (companyName) applicationFields.companyName = companyName;
    if (role) applicationFields.role = role;
    if (status) applicationFields.status = status;
    if (dateApplied) applicationFields.dateApplied = dateApplied;
    if (notes !== undefined) applicationFields.notes = notes;

    try {
        let application = await Application.findById(req.params.id);
        if (!application) return res.status(404).json({ msg: 'Application not found' });

        // Make sure user owns application
        if (application.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        application = await Application.findByIdAndUpdate(
            req.params.id,
            { $set: applicationFields },
            { new: true }
        );

        res.json(application);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/applications/:id
// @desc    Delete application
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        let application = await Application.findById(req.params.id);
        if (!application) return res.status(404).json({ msg: 'Application not found' });

        // Make sure user owns application
        if (application.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        await Application.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Application removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
