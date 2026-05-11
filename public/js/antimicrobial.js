let records = [];
const drawer = () => document.querySelector('#recordDrawer');
const form = () => document.querySelector('#recordForm');
function openDrawer(record = {}) {
  form().reset();
  Object.entries(record).forEach(([k, v]) => { if (form().elements[k]) form().elements[k].value = k === 'date_administered' ? String(v).slice(0,10) : (v ?? ''); });
  drawer().classList.add('open');
}
function render() {
  document.querySelector('#emptyMount').innerHTML = records.length ? '' : emptyState('No antimicrobial records yet', '<button class="btn btn-primary" data-open-drawer>Add your first record</button>');
  document.querySelector('#recordsTable').innerHTML = records.map((r) => `<tr><td>${formatDate(r.date_administered)}</td><td>${r.medicine_name || '-'}</td><td>${statusPill(r.category)}</td><td>${r.dosage || 0}</td><td>${r.unit || '-'}</td><td>${r.species_treated || '-'}</td><td>${r.administered_by || '-'}</td><td><div class="actions"><button class="action-btn" data-edit="${r.id}"><i data-lucide="pencil"></i></button><button class="action-btn" data-del="${r.id}"><i data-lucide="trash-2"></i></button></div></td></tr>`).join('');
  lucide.createIcons();
}
async function load() {
  const data = await API.get('/api/antimicrobial');
  records = data.records;
  document.querySelector('#usageAlert').classList.toggle('show', data.highUsage.length > 0);
  render();
}
document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('antimicrobial'); await load();
  document.body.addEventListener('click', async (e) => {
    if (e.target.closest('[data-open-drawer]')) openDrawer();
    if (e.target.closest('[data-close-drawer]')) drawer().classList.remove('open');
    const edit = e.target.closest('[data-edit]'); if (edit) openDrawer(records.find((r) => r.id == edit.dataset.edit));
    const del = e.target.closest('[data-del]'); if (del && confirm('Delete this entry?')) { await API.del(`/api/antimicrobial/${del.dataset.del}`); toast('Entry deleted'); await load(); }
  });
  form().addEventListener('submit', async (e) => {
    e.preventDefault(); const data = formData(form()); const btn = form().querySelector('button');
    try { setButtonLoading(btn, true); data.id ? await API.put(`/api/antimicrobial/${data.id}`, data) : await API.post('/api/antimicrobial', data); toast('Medicine usage saved'); drawer().classList.remove('open'); await load(); }
    catch (error) { toast(error.message, 'error'); } finally { setButtonLoading(btn, false); }
  });
});
