let records = [];
const drawer = () => document.querySelector('#recordDrawer');
const form = () => document.querySelector('#recordForm');
function toLocalInput(value) { return value ? new Date(value).toISOString().slice(0,16) : ''; }
function openDrawer(record = {}) {
  form().reset();
  Object.entries(record).forEach(([k, v]) => { if (form().elements[k]) form().elements[k].value = ['entry_time','exit_time'].includes(k) ? toLocalInput(v) : (k === 'sanitation_done' ? (v ? 'true' : '') : (v ?? '')); });
  drawer().classList.add('open');
}
function render() {
  document.querySelector('#emptyMount').innerHTML = records.length ? '' : emptyState('No visitor entries yet', '<button class="btn btn-primary" data-open-drawer>Add your first record</button>');
  document.querySelector('#recordsTable').innerHTML = records.map((r) => `<tr><td>${formatDateTime(r.entry_time)}</td><td>${r.visitor_name || '-'}</td><td>${statusPill(r.purpose)}</td><td>${r.vehicle_number || '-'}</td><td>${r.entry_point || '-'}</td><td>${statusPill(r.sanitation_done ? 'yes' : 'no')}</td><td>${formatDateTime(r.exit_time)}</td><td><div class="actions"><button class="action-btn" data-edit="${r.id}"><i data-lucide="pencil"></i></button><button class="action-btn" data-del="${r.id}"><i data-lucide="trash-2"></i></button></div></td></tr>`).join('');
  lucide.createIcons();
}
async function load() { records = (await API.get('/api/visitors')).records; render(); }
document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('visitors'); await load();
  document.body.addEventListener('click', async (e) => {
    if (e.target.closest('[data-open-drawer]')) openDrawer();
    if (e.target.closest('[data-close-drawer]')) drawer().classList.remove('open');
    const edit = e.target.closest('[data-edit]'); if (edit) openDrawer(records.find((r) => r.id == edit.dataset.edit));
    const del = e.target.closest('[data-del]'); if (del && confirm('Delete this entry?')) { await API.del(`/api/visitors/${del.dataset.del}`); toast('Entry deleted'); await load(); }
  });
  form().addEventListener('submit', async (e) => {
    e.preventDefault(); const data = formData(form()); data.sanitation_done = data.sanitation_done === 'true'; const btn = form().querySelector('button');
    try { setButtonLoading(btn, true); data.id ? await API.put(`/api/visitors/${data.id}`, data) : await API.post('/api/visitors', data); toast('Visitor entry saved'); drawer().classList.remove('open'); await load(); }
    catch (error) { toast(error.message, 'error'); } finally { setButtonLoading(btn, false); }
  });
});
