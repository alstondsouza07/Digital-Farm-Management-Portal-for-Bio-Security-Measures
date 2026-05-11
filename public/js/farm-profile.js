const crops = ['Rice', 'Wheat', 'Maize', 'Millet', 'Groundnut', 'Fodder', 'Soybean', 'Vegetables'];
const livestock = ['Cattle', 'Poultry', 'Swine', 'Goat', 'Sheep', 'Other'];

function renderOptions() {
  document.querySelector('#cropTags').innerHTML = crops.map((c) => `<label class="tag-option"><input type="checkbox" name="primary_crops" value="${c}">${c}</label>`).join('');
  document.querySelector('#livestockTypes').innerHTML = livestock.map((l) => `<label class="check-option"><input type="checkbox" name="livestock_types" value="${l}">${l}</label>`).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('farm-profile');
  renderOptions();
  const form = document.querySelector('#profileForm');
  try {
    const { profile } = await API.get('/api/farm-profile');
    if (profile) {
      Object.entries(profile).forEach(([key, value]) => { if (form.elements[key] && typeof value !== 'object') form.elements[key].value = value ?? ''; });
      JSON.parse(profile.primary_crops || '[]').forEach((v) => { const el = form.querySelector(`[name="primary_crops"][value="${v}"]`); if (el) el.checked = true; });
      JSON.parse(profile.livestock_types || '[]').forEach((v) => { const el = form.querySelector(`[name="livestock_types"][value="${v}"]`); if (el) el.checked = true; });
    }
  } catch (error) { toast(error.message, 'error'); }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button');
    const data = formData(form);
    data.primary_crops = [...form.querySelectorAll('[name="primary_crops"]:checked')].map((x) => x.value);
    data.livestock_types = [...form.querySelectorAll('[name="livestock_types"]:checked')].map((x) => x.value);
    try { setButtonLoading(button, true); await API.put('/api/farm-profile', data); toast('Farm profile saved'); }
    catch (error) { toast(error.message, 'error'); }
    finally { setButtonLoading(button, false); }
  });
});
