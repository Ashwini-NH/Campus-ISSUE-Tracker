import mongoose from 'mongoose';
import { Issue, ALLOWED_TRANSITIONS, STATUSES, PRIORITIES } from '../models/Issue.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Escapes user search text so characters like "." or "(" are matched literally, not as regex syntax.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Admins can change anything; regular users can only change issues they reported.
const canModify = (issue, user) => user.role === 'admin' || issue.reporter.toString() === user.id;

// Loads one issue by id, throwing 400 for a malformed id and 404 if it does not exist.
async function loadIssue(id, withReporter = false) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid issue id', 400);
  const query = Issue.findById(id);
  if (withReporter) query.populate('reporter', 'name');
  const issue = await query;
  if (!issue) throw new AppError('Issue not found', 404);
  return issue;
}

// All signed-in users see the full team list; the filters narrow it down.
export const listIssues = asyncHandler(async (req, res) => {
  const { status, priority, category, q, page, limit } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const [items, total] = await Promise.all([
    Issue.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('reporter', 'name'),
    Issue.countDocuments(filter),
  ]);

  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// Summary counts for the dashboard cards. Missing groups are filled with 0 so the client never sees undefined.
export const getStats = asyncHandler(async (_req, res) => {
  const [byStatus, byPriority, total] = await Promise.all([
    Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Issue.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Issue.countDocuments(),
  ]);

  const toCounts = (rows, keys) =>
    Object.fromEntries(keys.map((key) => [key, rows.find((row) => row._id === key)?.count ?? 0]));

  const statusCounts = toCounts(byStatus, STATUSES);
  res.json({
    total,
    byStatus: statusCounts,
    byPriority: toCounts(byPriority, PRIORITIES),
    unresolved: statusCounts.open + statusCounts.in_progress,
  });
});

export const getIssue = asyncHandler(async (req, res) => {
  const issue = await loadIssue(req.params.id, true);
  res.json(issue);
});

export const createIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.create({ ...req.body, reporter: req.user._id });
  await issue.populate('reporter', 'name');
  res.status(201).json(issue);
});

export const updateIssue = asyncHandler(async (req, res) => {
  const issue = await loadIssue(req.params.id);
  if (!canModify(issue, req.user)) throw new AppError('You can only edit issues you reported', 403);

  // Status changes go through the workflow table; other fields are applied directly.
  const { status, ...fields } = req.body;
  if (status && status !== issue.status) {
    if (!ALLOWED_TRANSITIONS[issue.status].includes(status)) {
      throw new AppError(`Cannot move an issue from "${issue.status}" to "${status}"`, 422);
    }
    issue.status = status;
  }

  issue.set(fields);
  await issue.save();
  await issue.populate('reporter', 'name');
  res.json(issue);
});

export const deleteIssue = asyncHandler(async (req, res) => {
  const issue = await loadIssue(req.params.id);
  if (!canModify(issue, req.user)) throw new AppError('You can only delete issues you reported', 403);

  await issue.deleteOne();
  res.status(204).end();
});
