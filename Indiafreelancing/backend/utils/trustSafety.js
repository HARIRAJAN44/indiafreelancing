/**
 * Trust & Safety Logic
 * Heuristics to flag fake or low-quality profiles.
 */

exports.checkProfileSafety = (user) => {
    const flags = [];

    // 1. Empty Bio / Skills
    if (!user.skills || user.skills.length === 0) {
        flags.push('No skills listed');
    }

    // 2. Unrealistic Pricing
    if (user.hourlyRate && user.hourlyRate > 100000) {
        flags.push('Unusually high hourly rate');
    }
    if (user.hourlyRate && user.hourlyRate < 100) {
        flags.push('Unusually low hourly rate');
    }

    // 3. Duplicate Content (Simple check)
    // In a real app, check DB for duplicate bios.

    return flags;
};
