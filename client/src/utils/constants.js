// Display labels for enum values coming from the API.
export const STATUS_LABELS = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' };
export const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
export const CATEGORY_LABELS = {
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  it: 'IT',
  furniture: 'Furniture',
  cleaning: 'Cleaning',
  other: 'Other',
};

// Mirrors the server's workflow so the UI only offers status changes the API will accept.
export const ALLOWED_TRANSITIONS = {
  open: ['in_progress', 'closed'],
  in_progress: ['resolved', 'open'],
  resolved: ['closed', 'in_progress'],
  closed: ['open'],
};
