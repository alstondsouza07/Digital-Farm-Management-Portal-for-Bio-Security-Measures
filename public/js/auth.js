function clearErrors(form) {
  form.querySelectorAll('.error').forEach((el) => { el.textContent = ''; });
}

function showError(form, name, message) {
  const el = form.querySelector(`[data-error="${name}"]`);
  if (el) el.textContent = message;
}

document.querySelector('#registerForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearErrors(form);
  const data = formData(form);
  let valid = true;
  ['name', 'farmName', 'email', 'password', 'confirmPassword'].forEach((field) => {
    if (!data[field]) { showError(form, field, 'Required'); valid = false; }
  });
  if (data.password && data.password.length < 8) { showError(form, 'password', 'Use at least 8 characters'); valid = false; }
  if (data.password !== data.confirmPassword) { showError(form, 'confirmPassword', 'Passwords do not match'); valid = false; }
  if (!valid) return;
  const button = form.querySelector('button[type="submit"]');
  try {
    setButtonLoading(button, true, 'Creating...');
    await API.post('/api/auth/register', data);
    toast('Account created');
    location.href = '/dashboard.html';
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    setButtonLoading(button, false);
  }
});

document.querySelector('#loginForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearErrors(form);
  const data = formData(form);
  if (!data.email || !data.password) {
    if (!data.email) showError(form, 'email', 'Required');
    if (!data.password) showError(form, 'password', 'Required');
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  try {
    setButtonLoading(button, true, 'Signing in...');
    await API.post('/api/auth/login', data);
    location.href = '/dashboard.html';
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    setButtonLoading(button, false);
  }
});
