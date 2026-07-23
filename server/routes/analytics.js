const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const auth = require('../middleware/auth');

// @route   GET /api/analytics/export
// @desc    Export data for Databricks / AWS S3 Data Lake ingestion
// @access  Private (Admin in production, currently User)
router.get('/export', auth, async (req, res) => {
    try {
        // Fetch all applications for the user
        const applications = await Application.find({ user: req.user.id }).lean();
        
        if (!applications.length) {
            return res.status(404).json({ msg: 'No data available for export.' });
        }

        // Simulating Enterprise Data Lake format (JSON Lines or clean JSON array)
        // In a real big project, this data is sent to an AWS S3 bucket and processed by Databricks Spark Jobs.
        const exportData = applications.map(app => ({
            application_id: app._id,
            company_name: app.companyName,
            role_applied: app.role,
            current_status: app.status,
            timestamp_utc: app.date || new Date().toISOString(),
            source: 'JobTracker_Pro_Web'
        }));

        res.json({
            meta: {
                target_platform: "Databricks/AWS S3",
                format: "JSON_ARRAY",
                record_count: exportData.length,
                generated_at: new Date().toISOString()
            },
            data: exportData
        });

    } catch (err) {
        console.error('Data Export Error:', err.message);
        res.status(500).send('Server Error during Data Lake Export');
    }
});

module.exports = router;
