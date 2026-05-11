document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('dashboard');
  try {
    const data = await API.get('/api/dashboard/stats');
    document.querySelector('#kpiLivestock').textContent = data.kpis.livestock;
    document.querySelector('#kpiVisitors').textContent = data.kpis.visitors;
    document.querySelector('#kpiMeds').textContent = data.kpis.antimicrobials;
    document.querySelector('#kpiSanitation').textContent = `${data.kpis.sanitation}%`;
    document.querySelector('#activityFeed').innerHTML = data.activity.length ? data.activity.map((a) => `<div class="activity-item"><div class="activity-dot"><i data-lucide="activity"></i></div><div><strong>${a.module}: ${a.title || '-'}</strong><p>${String(a.detail || '').replaceAll('_',' ')} - ${formatDateTime(a.created_at)}</p></div></div>`).join('') : emptyState('No recent activity yet');
    const orange = '#F97316', green = '#22C55E', red = '#EF4444', yellow = '#F59E0B';
    new Chart(document.querySelector('#healthChart'), { type: 'pie', data: { labels: data.charts.health.map(x => x.label.replaceAll('_',' ')), datasets: [{ data: data.charts.health.map(x => x.value), backgroundColor: [green, red, yellow, '#84cc16'] }] } });
    new Chart(document.querySelector('#usageChart'), { type: 'bar', data: { labels: data.charts.usage.map(x => x.label), datasets: [{ label: 'Logs', data: data.charts.usage.map(x => x.value), backgroundColor: orange, borderRadius: 10 }] }, options: { scales: { y: { beginAtZero: true } } } });
    new Chart(document.querySelector('#visitorChart'), { type: 'line', data: { labels: data.charts.traffic.map(x => x.label), datasets: [{ label: 'Visitors', data: data.charts.traffic.map(x => x.value), borderColor: green, backgroundColor: 'rgba(34,197,94,.12)', tension: .35, fill: true }] }, options: { scales: { y: { beginAtZero: true } } } });
  } catch (error) {
    toast(error.message, 'error');
  }
  lucide.createIcons();
});
