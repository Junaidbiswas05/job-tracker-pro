const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    profile: {
        leetCodeUsername: { type: String, default: '' },
        githubUsername: { type: String, default: '' },
        leetCodeCount: { type: Number, default: 0 },
        projectsCount: { type: Number, default: 0 },
        experienceLevel: { type: String, default: 'Beginner' }
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
