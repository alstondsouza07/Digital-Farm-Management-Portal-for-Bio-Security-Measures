const API = {
  async request(url, options = {}) {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      credentials: 'include',
      ...options
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  get(url) { return this.request(url); },
  post(url, body) { return this.request(url, { method: 'POST', body: JSON.stringify(body) }); },
  put(url, body) { return this.request(url, { method: 'PUT', body: JSON.stringify(body) }); },
  del(url) { return this.request(url, { method: 'DELETE' }); }
};

function toast(message, type = 'success') {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const item = document.createElement('div');
  item.className = `toast ${type}`;
  item.textContent = message;
  wrap.appendChild(item);
  setTimeout(() => item.remove(), 3000);
}

function setButtonLoading(button, loading, text = 'Saving...') {
  if (!button) return;
  if (loading) {
    button.dataset.originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<i data-lucide="loader-circle" class="spin"></i>${text}`;
  } else {
    button.disabled = false;
    button.innerHTML = button.dataset.originalText || button.innerHTML;
  }
  if (window.lucide) lucide.createIcons();
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function statusPill(value) {
  const v = String(value || 'unknown');
  const cls = v.includes('healthy') || v.includes('compliant') || v === 'low' ? 'success' :
    v.includes('sick') || v.includes('non') || v === 'high' ? 'danger' :
    v.includes('partial') || v.includes('treatment') || v.includes('quarantined') || v === 'medium' ? 'warning' : 'neutral';
  return `<span class="pill ${cls}">${v.replaceAll('_', ' ')}</span>`;
}

function initLandingNav() {
  const menu = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links');
  if (menu && links) menu.addEventListener('click', () => links.classList.toggle('open'));
  if (window.lucide) lucide.createIcons();
}

async function initAppShell(active) {
  const sidebar = document.querySelector('.sidebar');
  document.querySelector('.mobile-menu')?.addEventListener('click', () => sidebar?.classList.toggle('open'));
  document.querySelectorAll('.side-nav a').forEach((a) => {
    if (a.dataset.page === active) a.classList.add('active');
  });
  try {
    const { user } = await API.get('/api/auth/me');
    document.querySelectorAll('[data-user-name]').forEach((el) => { el.textContent = user.name; });
    document.querySelectorAll('[data-role]').forEach((el) => { el.textContent = user.role.replace('_', ' '); });
    document.querySelectorAll('[data-initials]').forEach((el) => { el.textContent = user.name.split(' ').map((p) => p[0]).join('').slice(0,2); });
  } catch (error) {
    location.href = '/login.html';
  }
  document.querySelectorAll('[data-logout]').forEach((el) => el.addEventListener('click', async (event) => {
    event.preventDefault();
    await API.post('/api/auth/logout', {});
    location.href = '/login.html';
  }));
  if (window.lucide) lucide.createIcons();
}

function emptyState(text, cta) {
  return `<div class="empty-state"><div class="empty-illo"><i data-lucide="sprout"></i></div><strong>${text}</strong><p>Add your first record to start monitoring.</p>${cta || ''}</div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
});
