const { categorizeCompany, predictSuccess } = require('../utils/aiLogic');

describe('AI Logic Engine (CI/CD Pipeline Tests)', () => {
    test('Categorizes companies correctly', () => {
        expect(categorizeCompany('Google')).toBe('FAANG');
        expect(categorizeCompany('meta')).toBe('FAANG');
        expect(categorizeCompany('Microsoft')).toBe('Product Based');
        expect(categorizeCompany('TCS')).toBe('Service Based');
        expect(categorizeCompany('RandomStartup')).toBe('Startup / Other');
    });

    test('Predicts success based on real LeetCode profile correctly for FAANG', () => {
        const excellentProfile = { leetCodeCount: 350, projectsCount: 4 };
        const poorProfile = { leetCodeCount: 20, projectsCount: 0 };
        
        // Excellent profile gets > 70%
        const goodPrediction = predictSuccess('FAANG', 'SDE', excellentProfile);
        expect(parseInt(goodPrediction.success_probability)).toBeGreaterThanOrEqual(75);

        // Poor profile gets < 20%
        const badPrediction = predictSuccess('FAANG', 'SDE', poorProfile);
        expect(parseInt(badPrediction.success_probability)).toBeLessThanOrEqual(15);
    });
});
