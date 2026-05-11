let records = [];
const drawer = () => document.querySelector('#recordDrawer');
const form = () => document.querySelector('#recordForm');
function openDrawer(record = {}) {
  form().reset();
  Object.entries(record).forEach(([k, v]) => { if (form().elements[k]) form().elements[k].value = k === 'date_cleaned' ? String(v).slice(0,10) : (v ?? ''); });
  drawer().classList.add('open');
}
function render() {
  document.querySelector('#emptyMount').innerHTML = records.length ? '' : emptyState('No sanitation records yet', '<button class="btn btn-primary" data-open-drawer>Add your first record</button>');
  document.querySelector('#recordsTable').innerHTML = records.map((r) => `<tr><td>${formatDate(r.date_cleaned)}</td><td>${r.area_cleaned || '-'}</td><td>${String(r.cleaning_method || '').replaceAll('_',' ')}</td><td>${r.disinfectant_used || '-'} ${r.disinfectant_concentration || ''}</td><td>${r.performed_by || '-'}</td><td>${statusPill(r.compliance_status)}</td><td><div class="actions"><button class="action-btn" data-edit="${r.id}"><i data-lucide="pencil"></i></button><button class="action-btn" data-del="${r.id}"><i data-lucide="trash-2"></i></button></div></td></tr>`).join('');
  lucide.createIcons();
}
async function load() { records = (await API.get('/api/sanitation')).records; render(); }
document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('sanitation'); await load();
  document.body.addEventListener('click', async (e) => {
    if (e.target.closest('[data-open-drawer]')) openDrawer();
    if (e.target.closest('[data-close-drawer]')) drawer().classList.remove('open');
    const edit = e.target.closest('[data-edit]'); if (edit) openDrawer(records.find((r) => r.id == edit.dataset.edit));
    const del = e.target.closest('[data-del]'); if (del && confirm('Delete this record?')) { await API.del(`/api/sanitation/${del.dataset.del}`); toast('Record deleted'); await load(); }
  });
  form().addEventListener('submit', async (e) => {
    e.preventDefault(); const data = formData(form()); const btn = form().querySelector('button');
    try { setButtonLoading(btn, true); data.id ? await API.put(`/api/sanitation/${data.id}`, data) : await API.post('/api/sanitation', data); toast('Sanitation record saved'); drawer().classList.remove('open'); await load(); }
    catch (error) { toast(error.message, 'error'); } finally { setButtonLoading(btn, false); }
  });
});
