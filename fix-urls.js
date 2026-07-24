const fs = require('fs');
const path = require('path');

const directory = path.join(__dirname, 'client/src/components');
const files = fs.readdirSync(directory);

files.forEach(file => {
    if (file.endsWith('.jsx')) {
        const filePath = path.join(directory, file);
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Replace hardcoded localhost string with Vite env variable template literal
        if (content.includes("'http://localhost:5000")) {
            content = content.replace(/'http:\/\/localhost:5000([^']+)'/g, '`${import.meta.env.VITE_API_URL || "http://localhost:5000"}$1`');
            fs.writeFileSync(filePath, content);
            console.log(`Updated ${file}`);
        }
    }
});
