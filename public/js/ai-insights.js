const insightTypes = [
  ['Livestock Health Analysis', 'Analyze my livestock health trends and flag risks'],
  ['Antimicrobial Usage Report', 'Evaluate my medicine usage patterns for resistance risks'],
  ['Biosecurity Risk Score', "Calculate my farm's overall biosecurity risk level (Low/Medium/High)"],
  ['Sanitation Compliance Summary', 'Summarize my sanitation compliance and suggest improvements'],
  ['Full Farm Report', 'Generate a comprehensive biosecurity summary for my entire farm'],
  ['Disease Outbreak Prediction', 'Based on current data, predict potential disease risks in the next 30 days']
];

function insightCard(item) {
  return `<article class="card insight-card" id="insight-${item.id || Date.now()}"><div class="insight-meta"><span class="pill warning">AI Generated</span><span class="pill neutral">${item.insight_type}</span>${statusPill(item.risk_level || 'unknown')}<span class="pill neutral">${formatDateTime(item.created_at)}</span></div><div class="insight-body">${item.ai_response || ''}</div><div class="hero-actions" style="justify-content:flex-start;margin-top:16px"><button class="btn btn-outline btn-sm" data-copy>Copy</button><button class="btn btn-primary btn-sm" data-pdf>Save to PDF</button></div></article>`;
}

async function loadInsights() {
  const feed = document.querySelector('#insightFeed');
  const data = await API.get('/api/ai-insights');
  feed.innerHTML = data.insights.length ? data.insights.map(insightCard).join('') : emptyState('No AI insights yet');
}

document.addEventListener('DOMContentLoaded', async () => {
  await initAppShell('ai');
  document.querySelector('#insightButtons').innerHTML = insightTypes.map(([title, text]) => `<button class="btn btn-outline" data-insight="${title}"><span><strong>${title}</strong><br><small>${text}</small></span></button>`).join('');
  await loadInsights();
  document.querySelector('#insightButtons').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-insight]');
    if (!btn) return;
    try {
      setButtonLoading(btn, true, 'Generating...');
      const { insight } = await API.post('/api/ai-insights', { insightType: btn.dataset.insight });
      document.querySelector('#insightFeed').insertAdjacentHTML('afterbegin', insightCard(insight));
      toast('AI insight generated');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setButtonLoading(btn, false);
    }
  });
  document.body.addEventListener('click', async (e) => {
    const card = e.target.closest('.insight-card');
    if (e.target.matches('[data-copy]')) { await navigator.clipboard.writeText(card.querySelector('.insight-body').innerText); toast('Insight copied'); }
    if (e.target.matches('[data-pdf]') && window.html2pdf) html2pdf().from(card).save('farmsecure-insight.pdf');
  });
});
