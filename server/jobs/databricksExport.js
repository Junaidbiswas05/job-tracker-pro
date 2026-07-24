const cron = require('node-cron');
const Application = require('../models/Application');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let s3Client = null;
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    s3Client = new S3Client({
        region: process.env.AWS_REGION || 'ap-south-1',
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        }
    });
}


// Genuine Databricks ETL Pipeline Use Case
// Cron Job runs at midnight, extracts the data from MongoDB,
// converts it to a standard Big Data format (JSON Lines),
// and uploads it to an AWS S3 Bucket where Databricks Spark pipelines process it.

const startETLJob = () => {
    cron.schedule('0 0 * * *', async () => {
        console.log('[ETL Job] Starting nightly data extraction for Databricks / AWS S3...');
        try {
            const applications = await Application.find({}).lean();
            
            if (applications.length === 0) {
                console.log('[ETL Job] No new data to export.');
                return;
            }

            // Formatting for Data Lake (JSON Lines is preferred for Spark/Databricks)
            const exportData = applications.map(app => JSON.stringify({
                application_id: app._id,
                company_name: app.companyName,
                role_applied: app.role,
                current_status: app.status,
                timestamp_utc: app.date || new Date().toISOString(),
                source: 'JobTracker_Pro_Web'
            })).join('\n');

            const fileName = `export_${Date.now()}.jsonl`;

            // AWS S3 Upload Logic
            if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_S3_BUCKET_NAME) {
                console.log('[ETL Job] AWS credentials found. Uploading to S3 Bucket...');
                const command = new PutObjectCommand({
                    Bucket: process.env.AWS_S3_BUCKET_NAME,
                    Key: `databricks-ingestion/${fileName}`,
                    Body: exportData,
                    ContentType: 'application/jsonl'
                });

                await s3Client.send(command);
                console.log(`[ETL Job] SUCCESS: Exported ${applications.length} records to AWS S3 bucket (${process.env.AWS_S3_BUCKET_NAME}) for Databricks ingestion.`);
            } else {
                console.log('[ETL Job] Missing AWS credentials. Falling back to local data lake storage simulation...');
                const exportDir = path.join(__dirname, '../data_lake_exports');
                if (!fs.existsSync(exportDir)){
                    fs.mkdirSync(exportDir);
                }
                fs.writeFileSync(path.join(exportDir, fileName), exportData);
                console.log(`[ETL Job] SIMULATED SUCCESS: Exported ${applications.length} records to local ${fileName} for Databricks ingestion.`);
            }

        } catch (error) {
            console.error('[ETL Job] Failed to export data:', error);
        }
    });

    console.log('Enterprise ETL Cron Job initialized. Scheduled for midnight.');
};

module.exports = startETLJob;
