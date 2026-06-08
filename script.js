const DASHBOARD_CONTEXT = `You are an AI data analyst embedded in a dark-themed analytics dashboard called NEXUS_ANALYTICS. Here is the current dashboard data:

KPIs (Q2 2026):
- Total Revenue: $284K (up 12.4% MoM)
- Visitors: 94,200 (up 8.1% MoM)
- Conversion Rate: 3.87% (down 0.3% MoM)
- Avg Session Duration: 4 min 32 sec (up 18 sec MoM)

Monthly Revenue (Jan-Jun 2026): $198K, $215K, $227K, $241K, $268K, $284K

Traffic by Channel:
- Organic Search: 42%
- Paid Ads: 28%
- Direct: 18%
- Referral: 12%

Answer concisely (2-4 sentences). Be analytical, confident, and slightly technical. Surface patterns and flag anomalies where relevant. Don't hedge excessively.`;

new Chart(document.getElementById('lineChart'), {
  type: 'line',
  data: {
    labels: ['JAN','FEB','MAR','APR','MAY','JUN'],
    datasets: [{
      label: 'Revenue',
      data: [198,215,227,241,268,284],
      borderColor: '#20c896',
      backgroundColor: 'rgba(32,200,150,0.07)',
      borderWidth: 2,
      pointRadius: 4,
      pointBackgroundColor: '#20c896',
      tension: 0.4,
      fill: true
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f1520',
        borderColor: '#20c896',
        borderWidth: 0.5,
        titleColor: '#20c896',
        bodyColor: '#c8d0e0',
        titleFont: { family: 'Space Mono' },
        bodyFont: { family: 'Space Mono', size: 11 },
        callbacks: { label: ctx => ' $' + ctx.parsed.y + 'K' }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#445566', font: { family: 'Space Mono', size: 9 } }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        border: { display: false },
        ticks: { color: '#445566', font: { family: 'Space Mono', size: 9 }, callback: v => '$'+v+'K' }
      }
    }
  }
});

new Chart(document.getElementById('barChart'), {
  type: 'bar',
  data: {
    labels: ['ORGANIC','PAID','DIRECT','REFERRAL'],
    datasets: [{
      data: [42,28,18,12],
      backgroundColor: ['#20c896','#1a9975','#135f4a','#0d3d30'],
      borderRadius: 4,
      borderSkipped: false
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f1520',
        borderColor: '#20c896',
        borderWidth: 0.5,
        titleColor: '#20c896',
        bodyColor: '#c8d0e0',
        titleFont: { family: 'Space Mono' },
        bodyFont: { family: 'Space Mono', size: 11 },
        callbacks: { label: ctx => ' ' + ctx.parsed.y + '%' }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#445566', font: { family: 'Space Mono', size: 8 } }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        border: { display: false },
        ticks: { color: '#445566', font: { family: 'Space Mono', size: 9 }, callback: v => v+'%' }
      }
    }
  }
});

function getMockReply(q) {
  q = q.toLowerCase();
  if (q.includes('conversion'))
    return "Conversion dipped 0.3% despite traffic growth, suggesting funnel friction — likely at the landing page or checkout step. Revenue still grew because avg session time is up, indicating higher-intent visitors are sticking around longer.";
  if (q.includes('channel') || q.includes('organic') || q.includes('best'))
    return "Organic search at 42% is your strongest and most cost-efficient channel. Paid ads at 28% should be evaluated against CAC — if conversion is dropping, paid ROI may be quietly eroding.";
  if (q.includes('forecast') || q.includes('q3'))
    return "At the current 6-month CAGR of ~7.5% MoM, Q3 revenue could reach $320–340K. The conversion rate dip is the main risk factor heading into July — worth monitoring weekly.";
  if (q.includes('session') || q.includes('time'))
    return "Session time up 18 seconds MoM is a positive engagement signal and correlates with the revenue growth. Users are exploring more pages before converting, which typically precedes a conversion rate recovery.";
  if (q.includes('revenue') || q.includes('growth'))
    return "Revenue has grown consistently for 6 months straight — $198K in January to $284K in June, a 43% total increase. The acceleration in May–June suggests a compounding effect, possibly from the organic traffic gains.";
  if (q.includes('visitor') || q.includes('traffic'))
    return "Visitor growth at 8.1% MoM is healthy and outpacing most benchmarks. The organic-heavy traffic mix (42%) means this growth is relatively sustainable without scaling ad spend.";
  return "Based on current trends, revenue growth is strong but the conversion rate divergence from traffic is the key metric to watch. A funnel audit — especially on mobile — would be the recommended next step.";
}

function appendMsg(cls, text) {
  const messages = document.getElementById('aiMessages');
  const el = document.createElement('div');
  el.className = 'msg ' + cls;
  el.textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}

function askChip(el) {
  document.getElementById('aiInput').value = el.textContent.toLowerCase();
  sendAI();
}

async function sendAI() {
  const input = document.getElementById('aiInput');
  const btn = document.getElementById('aiBtn');
  const q = input.value.trim();
  if (!q) return;

  appendMsg('user', q);
  input.value = '';
  btn.disabled = true;

  const thinking = appendMsg('thinking', '// processing query...');

  await new Promise(r => setTimeout(r, 700 + Math.random() * 500));

  thinking.remove();
  appendMsg('ai', getMockReply(q));
  btn.disabled = false;
}