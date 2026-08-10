const { calculateMatchScore } = require('./backend/utils/aiMatcher');

// Mock data
const job = {
    title: "Test Job",
    requiredSkills: ["React", "Node"],
    budget: 5000,
    location: "Remote"
};

const freelancer = {
    name: "John Doe",
    skills: "React, Express", // String format
    hourlyRate: 50,
    availability: "Full-time",
    location: "Remote"
};

try {
    console.log("Testing AI Matcher...");
    const score = calculateMatchScore(job, freelancer);
    console.log("Score:", score);

    console.log("Testing with nulls...");
    const score2 = calculateMatchScore({}, {});
    console.log("Score 2 (empty objects):", score2);

    console.log("Success!");
} catch (err) {
    console.error("DEBUG CRASH:", err);
}
