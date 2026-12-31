import { Router } from 'express';
import * as issues from '../controllers/issueController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createIssueSchema, updateIssueSchema, listIssuesSchema } from '../validators/issueValidator.js';

const router = Router();

// Every issue route requires a signed-in user.
router.use(requireAuth);

// "/stats" is declared before "/:id" so Express does not treat "stats" as an issue id.
router.get('/stats', issues.getStats);
router.route('/')
  .get(validate(listIssuesSchema, 'query'), issues.listIssues)
  .post(validate(createIssueSchema), issues.createIssue);
router.route('/:id')
  .get(issues.getIssue)
  .patch(validate(updateIssueSchema), issues.updateIssue)
  .delete(issues.deleteIssue);

export default router;
