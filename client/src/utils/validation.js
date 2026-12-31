// Client-side checks give instant feedback. The server repeats them, so they are a convenience, not a security boundary.

export function validateIssue(values) {
  const errors = {};
  const titleLength = (values.title || '').trim().length;
  if (titleLength < 3) errors.title = 'Title must be at least 3 characters';
  else if (titleLength > 120) errors.title = 'Title must be 120 characters or fewer';
  if ((values.description || '').length > 2000) errors.description = 'Description is too long (max 2000)';
  return errors;
}

export function validateAuth(values, mode) {
  const errors = {};
  if (mode === 'register' && values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = 'Enter a valid email';
  if (mode === 'register' && values.password.length < 8) errors.password = 'Password must be at least 8 characters';
  if (mode === 'login' && !values.password) errors.password = 'Password is required';
  return errors;
}
