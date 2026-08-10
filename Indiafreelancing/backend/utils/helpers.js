// Helper to safely parse skills
// If it's a string, split it. If already array, use it.
const parseSkills = (skills) => {
    if (!skills) return [];
    if (Array.isArray(skills)) return skills;
    if (typeof skills === 'string') {
        // Handle potential JSON string
        try {
            const parsed = JSON.parse(skills);
            if (Array.isArray(parsed)) return parsed;
        } catch (e) { }

        return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
    }
    return [];
};

module.exports = { parseSkills };
