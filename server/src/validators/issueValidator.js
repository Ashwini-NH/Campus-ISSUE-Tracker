import { z } from 'zod';
import { STATUSES, PRIORITIES, CATEGORIES } from '../models/Issue.js';

const title = z.string().trim().min(3, 'Title must be at least 3 characters').max(120);
const description = z.string().trim().max(2000);

export const createIssueSchema = z.object({
  title,
  description: description.default(''),
  category: z.enum(CATEGORIES).default('other'),
  priority: z.enum(PRIORITIES).default('medium'),
});

// PATCH accepts any subset of fields, but at least one must be present.
export const updateIssueSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    category: z.enum(CATEGORIES).optional(),
    priority: z.enum(PRIORITIES).optional(),
    status: z.enum(STATUSES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'No fields to update' });

// Query-string filters. z.coerce turns "2" into the number 2 for pagination.
export const listIssuesSchema = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  category: z.enum(CATEGORIES).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
