let records = [];
const drawer = () => document.querySelector('#recordDrawer');
const form = () => document.querySelector('#recordForm');

function openDrawer(record = {}) {
  form().reset();
  Object.entries(record).forEach(([k, v]) => { if (form().elements[k]) form().elements[k].value = k === 'date_checked' ? String(v).slice(0,10) : (v ?? ''); });
  drawer().classList.add('open');
}
function closeDrawer() { drawer().classList.remove('open'); }
function render() {
  const tbody = document.querySelector('#recordsTable');
  document.querySelector('#emptyMount').innerHTML = records.length ? '' : emptyState('No livestock records yet', '<button class="btn btn-primary" data-open-drawer>Add your first record</button>');
  tbody.innerHTML = records.map((r) => `<tr><td>${r.animal_id || '-'}</td><td>${r.species || '-'}</td><td>${r.breed || '-'}</td><td>${r.count || 0}</td><td>${statusPill(r.health_status)}</td><td>${formatDate(r.date_checked)}</td><td><div class="actions"><button class="action-btn" data-edit="${r.id}"><i data-lucide="pencil"></i></button><button class="action-btn" data-del="${r.id}"><i data-lucide="trash-2"></i></button></div></td></tr>`).join('');
  lucide.createIcons();
}
async function load() {
  const q = new URLSearchParams({ species: document.querySelector('#searchSpecies').value, status: document.querySelector('#filterStatus').value, from: document.querySelector('#fromDate').value || '1900-01-01', to: document.querySelector('#toDate').value || '2999-12-31' });
  records = (await API.get(`/api/livestock?${q}`)).records;
  render();
}
document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('livestock');
  await load();
  document.body.addEventListener('click', async (e) => {
    if (e.target.closest('[data-open-drawer]')) openDrawer();
    if (e.target.closest('[data-close-drawer]')) closeDrawer();
    const edit = e.target.closest('[data-edit]'); if (edit) openDrawer(records.find((r) => r.id == edit.dataset.edit));
    const del = e.target.closest('[data-del]'); if (del && confirm('Delete this record?')) { await API.del(`/api/livestock/${del.dataset.del}`); toast('Record deleted'); await load(); }
  });
  ['#searchSpecies','#filterStatus','#fromDate','#toDate'].forEach((s) => document.querySelector(s).addEventListener('input', load));
  form().addEventListener('submit', async (e) => {
    e.preventDefault(); const data = formData(form()); const btn = form().querySelector('button');
    try { setButtonLoading(btn, true); data.id ? await API.put(`/api/livestock/${data.id}`, data) : await API.post('/api/livestock', data); toast('Livestock record saved'); closeDrawer(); await load(); }
    catch (error) { toast(error.message, 'error'); } finally { setButtonLoading(btn, false); }
  });
});
