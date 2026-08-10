/**
 * AI Matching Engine
 * Rule-based scoring algorithm to match Freelancers to Jobs.
 * 
 * Scoring Weights:
 * - Skill Match: 40%
 * - Price Compatibility: 25%
 * - Availability: 20%
 * - Location Preference: 15%
 */

// Simple NLP: Keyword extraction and synonym mapping
const synonymMap = {
    'react': ['react.js', 'reactjs', 'react native'],
    'node': ['node.js', 'nodejs', 'express'],
    'python': ['django', 'flask', 'fastapi'],
    'frontend': ['ui', 'ux', 'web design', 'html', 'css'],
    'backend': ['server', 'database', 'api']
};

const normalizeSkill = (skill) => {
    if (!skill || typeof skill !== 'string') return '';
    const lowerSkill = skill.toLowerCase().trim();
    for (const [key, variants] of Object.entries(synonymMap)) {
        if (variants.includes(lowerSkill) || key === lowerSkill) {
            return key;
        }
    }
    return lowerSkill;
};

const calculateMatchScore = (job, freelancer) => {
    let score = 0;

    // Helper to ensure we have an array of skills
    const ensureArray = (skills) => {
        if (Array.isArray(skills)) return skills;
        if (typeof skills === 'string') {
            try {
                const parsed = JSON.parse(skills);
                if (Array.isArray(parsed)) return parsed;
            } catch (e) {
                return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
            }
        }
        return [];
    };

    // 1. Skill Match (40%)
    const jobSkills = ensureArray(job.requiredSkills).map(normalizeSkill);
    const freelancerSkills = ensureArray(freelancer.skills).map(normalizeSkill);

    const matchingSkills = jobSkills.filter(skill => freelancerSkills.includes(skill));
    const skillMatchRatio = matchingSkills.length / (jobSkills.length || 1);
    score += skillMatchRatio * 40;

    // 2. Price Compatibility (25%)
    // If freelancer rate is within budget, full points. If slightly higher, partial points.
    if (freelancer.hourlyRate <= job.budget) {
        score += 25;
    } else if (freelancer.hourlyRate <= job.budget * 1.2) {
        // Within 20% over budget
        score += 10;
    }

    // 3. Availability (20%)
    // Simple logic: "Full-time" > "Part-time"
    if (freelancer.availability === 'Full-time') {
        score += 20;
    } else if (freelancer.availability === 'Part-time') {
        score += 10;
    }

    // 4. Location Preference (15%)
    if (job.location) {
        if (job.location.toLowerCase() === freelancer.location?.toLowerCase()) {
            score += 15;
        }
    } else {
        // If no location preference, give full points to be fair
        score += 15;
    }

    return parseFloat(score.toFixed(2));
};

module.exports = { calculateMatchScore, normalizeSkill };
