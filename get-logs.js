const https = require('https');

https.get('https://api.github.com/repos/Junaidbiswas05/job-tracker-pro/actions/runs?per_page=1', {
  headers: { 'User-Agent': 'Node.js' }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    try {
      const runs = JSON.parse(data);
      const latest = runs.workflow_runs[0];
      
      https.get(latest.jobs_url, { headers: { 'User-Agent': 'Node.js' } }, (jobRes) => {
          let jobData = '';
          jobRes.on('data', (chunk) => { jobData += chunk; });
          jobRes.on('end', () => {
              const jobs = JSON.parse(jobData);
              const failedJob = jobs.jobs.find(j => j.conclusion === 'failure');
              if (failedJob) {
                  console.log(`Failed Job ID: ${failedJob.id}`);
                  // Note: fetching logs via API requires auth or a redirect. We can just print the URL for manual check
                  // or use curl -L on the log URL
                  console.log(`Logs URL: https://github.com/Junaidbiswas05/job-tracker-pro/commit/${latest.head_sha}/checks`);
              }
          });
      });
    } catch(e) {}
  });
});
