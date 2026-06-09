# NEXUS_ANALYTICS — Analytics Dashboard

A browser-based analytics dashboard with an AI analyst panel. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, no dependencies beyond Chart.js loaded from a CDN.

![Dashboard preview](preview.gif)

---

## What I built and why?

I wanted a portfolio project that showed I could do more than just wire up components, something that demonstrated data visualization, API integration, CSS layout, and a simple but cool design. I took inspiration from SaaS dashboards like Vercel Analytics and Linear and tried to capture that "dark terminal" aesthetic.

The result is a dashboard that tracks fictional Q2 2026 KPIs: revenue, visitors, conversion rate, session duration with a 6-month revenue line chart, a traffic-by-channel bar chart, and an AI analyst panel you can query in natural language.

---

## Project structure

```
nexus-analytics/
├── nexus-analytics.html   # markup and layout
├── style.css              # all styling, CSS variables, dark theme
└── script.js              # Chart.js config + Primitive AI analyst logic
```

No build step. Open `nexus-analytics.html` in a browser and it runs.
As simple as that.

---

## Features

- **4 KPI cards** — revenue, visitors, conversion rate, avg session time, each with MoM delta indicators
- **Line chart** — 6-month revenue trend with custom dark tooltip
- **Bar chart** — traffic breakdown by acquisition channel
- **AI analyst panel** — natural language Q&A over the dashboard data, with quick-chip shortcuts
- **Fully responsive** — two-column chart layout collapses to single column on mobile (≤700px)
- **CSS grid background** — pure CSS dot-grid effect using layered `linear-gradient`

---

## What I learned

### Chart.js

I followed the [Chart.js Getting Started guide](https://www.chartjs.org/docs/latest/getting-started/) to understand the basic config structure. The key insight for me was that every chart is just a config object with `type`, `data`, and `options` — once I got that mental model, customizing the tooltips, colors, and scales was straightforward.

One thing that bit me: Canvas elements can't resolve CSS variables, so I had to hardcode hex values for chart colors even though the rest of the theme uses `--accent` etc. I found this documented in the [Chart.js FAQ](https://www.chartjs.org/docs/latest/general/performance.html) and it made sense once I understood that Chart.js renders to a `<canvas>` bitmap, not the DOM.

I also learned to always wrap `<canvas>` in a `<div>` with an explicit height and set `maintainAspectRatio: false` — without this the charts either refused to size correctly or stretched weirdly. The [responsive charts docs](https://www.chartjs.org/docs/latest/configuration/responsive.html) explain why.

### Async/await and the Anthropic API

The AI panel was the most interesting part to build. I read through the [Anthropic API Messages documentation](https://docs.anthropic.com/en/api/messages) to understand the request/response shape.

The core pattern is simple — a POST to `/v1/messages` with a `system` prompt and a `messages` array:

```js
const res = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
    'anthropic-version': '2023-06-01'
  },
  body: JSON.stringify({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: DASHBOARD_CONTEXT,
    messages: [{ role: 'user', content: question }]
  })
});
const data = await res.json();
const reply = data.content.find(b => b.type === 'text')?.text;
```

The thing I found most interesting was using the `system` prompt as a data injection layer, I serialized the entire dashboard's KPI data as a string and passed it with every request. This means the model has full context to answer questions accurately without any database or backend. I learned this pattern from the [Anthropic prompt engineering guide](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview).

I also learned the hard way to disable the send button while the request is in-flight. Without that, rapid clicking sends multiple requests and responses arrive out of order.

**Current setup:** The project currently uses a mock response function instead of live API calls, which lets it run without any API key or costs. Swapping in the real API requires replacing the `getMockReply()` logic with the `fetch()` call above and adding a valid key or better yet! proxying through a backend so the key never lives in client-side code.

### Why no framework?

Honestly, This project was to work with chart.js and Anthropic API and make a basic dashboard in under a day. 

---

## How to run it

```bash
# clone or download the repo
git clone https://github.com/yourusername/nexus-analytics

# open in browser — no install needed
open nexus-analytics.html
```

To enable the live AI analyst, swap the mock logic in `script.js` with the fetch-based implementation and add your key from [console.anthropic.com](https://console.anthropic.com). For any deployment beyond local, proxy the API call through a backend so the key stays server-side.

---

## Tech stack

| Thing | What it is |
|---|---|
| HTML / CSS / JS | core stack, no framework |
| [Chart.js 4.4](https://www.chartjs.org/) | canvas-based charting |
| [Space Mono](https://fonts.google.com/specimen/Space+Mono) + [DM Sans](https://fonts.google.com/specimen/DM+Sans) | typography |
| [Anthropic Messages API](https://docs.anthropic.com/en/api/messages) | AI analyst (optional) |

---

## References

- [Chart.js Documentation](https://www.chartjs.org/docs/latest/) : configuration, responsive sizing, tooltip customization
- [Anthropic API Docs — Messages](https://docs.anthropic.com/en/api/messages) : request format, response shape, model strings
- [Anthropic Prompt Engineering Guide](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview) : system prompt patterns, context injection
- [MDN — CSS Grid Layout](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) : `repeat()`, `fr` units, `auto-fit`
- [MDN — Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) : async data fetching, error handling
