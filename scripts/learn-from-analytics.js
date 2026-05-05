const fs = require('fs');
const path = require('path');

const LEARNINGS_FILE = path.join('/tmp', 'carousel', 'learnings.json');

function loadLearnings() {
  try {
    return JSON.parse(fs.readFileSync(LEARNINGS_FILE, 'utf8'));
  } catch {
    return {
      posts: [],
      bestHooks: [],
      bestTimes: { hour: 9, day: 'Monday' },
      visualStyles: [],
      engagementRate: 0
    };
  }
}

function saveLearnings(learnings) {
  fs.mkdirSync(path.dirname(LEARNINGS_FILE), { recursive: true });
  fs.writeFileSync(LEARNINGS_FILE, JSON.stringify(learnings, null, 2));
}

function analyzeAnalytics() {
  const learnings = loadLearnings();

  // Read analytics files if they exist
  try {
    const profileData = JSON.parse(fs.readFileSync('analytics-profile.json', 'utf8'));
    const impressionsData = JSON.parse(fs.readFileSync('analytics-impressions.json', 'utf8'));

    // Update learnings based on analytics
    learnings.lastUpdate = new Date().toISOString();
    learnings.profile = profileData;
    learnings.impressions = impressionsData;

    // Simple analysis: track improvement over time
    if (learnings.posts.length > 0) {
      const recentPosts = learnings.posts.slice(-10);
      const avgEngagement = recentPosts.reduce((sum, p) => sum + (p.engagement || 0), 0) / recentPosts.length;
      learnings.engagementRate = avgEngagement;
    }

    saveLearnings(learnings);
    console.log('Learnings updated:', JSON.stringify(learnings, null, 2));
  } catch (err) {
    console.error('Error analyzing analytics:', err.message);
  }
}

analyzeAnalytics();
