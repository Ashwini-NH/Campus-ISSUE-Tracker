import { Issue } from '../models/Issue.js';

// Sample issues so reviewers immediately see filters, stats and the status workflow.
const SAMPLE = [
  { title: 'Projector not turning on in Room 204', category: 'electrical', priority: 'high', status: 'open', description: 'Power light blinks orange after startup.' },
  { title: 'Leaking tap in Block B washroom', category: 'plumbing', priority: 'medium', status: 'in_progress' },
  { title: 'Wi-Fi drops near library entrance', category: 'it', priority: 'critical', status: 'open' },
  { title: 'Broken chair in seminar hall', category: 'furniture', priority: 'low', status: 'resolved' },
  { title: 'Corridor cleaning overdue on 3rd floor', category: 'cleaning', priority: 'low', status: 'closed' },
];

export async function seedDemoIssues(reporterId) {
  await Issue.insertMany(SAMPLE.map((issue) => ({ ...issue, reporter: reporterId })));
}
