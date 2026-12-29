// One column chart, used for screen time (days) and active minutes (weeks):
// one series, a dashed goal line, tap or hover to read a column, and a table.
import { esc } from './ui.js';

const W = 340, H = 150, L = 34, B = 20, T = 8, PW = W - L, PH = H - B - T;

// rows: [{ k, v (null = not logged), name, read }]   ticks: values on the axis
export function columns({ rows, top, ticks, tick, goal, goalText, label, sel, marks, tone = '', max = 16, head, cell }) {
  const y = v => T + PH - (v / top) * PH;
  const slot = PW / rows.length, bw = Math.min(max, slot - 6), last = rows.length - 1;
  const pick = rows.find(r => r.k === sel && r.v != null) || [...rows].reverse().find(r => r.v != null);
  return `<div class="chart ${tone}">
      <p class="readout" aria-live="polite">${pick ? pick.read : ''}</p>
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(label)}">
        ${ticks.map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${tick(v)}</text>`).join('')}
        ${rows.map((r, i) => {
          const x = L + i * slot + (slot - bw) / 2;
          if (r.v == null) return `<rect x="${x + bw / 2 - 1.5}" y="${y(0) - 4}" width="3" height="3" class="none"/>`;
          const h = Math.max(2, y(0) - y(r.v)), c = Math.min(4, h);
          return `<g class="col ${r === pick ? 'on' : ''}" data-act="bar" data-id="${r.k}" tabindex="0" role="button" aria-label="${esc(r.name)}: ${esc(cell(r))}"><rect x="${L + i * slot}" y="${T}" width="${slot}" height="${PH}" class="hit"/><path d="M${x} ${y(0)}V${y(0) - h + c}q0 ${-c} ${c} ${-c}h${bw - 2 * c}q${c} 0 ${c} ${c}V${y(0)}z"/></g>`;
        }).join('')}
        <line x1="${L}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal"/><text x="${W}" y="${y(goal) - 5}" text-anchor="end" class="goal-t">${goalText}</text>
        ${marks.map(([i, text]) => `<text x="${i === last ? W : i ? L + i * slot + slot / 2 : L}" y="${H - 4}" text-anchor="${i === last ? 'end' : i ? 'middle' : 'start'}">${text}</text>`).join('')}
      </svg>
      <details class="past"><summary>Show as a table</summary><table><tr><th>${head[0]}</th><th>${head[1]}</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.v == null ? 'Not logged' : esc(cell(r))}</td></tr>`).join('')}<tr><td>Goal</td><td>${goalText.replace('Goal ', '')}</td></tr></table></details>
    </div>`;
}
