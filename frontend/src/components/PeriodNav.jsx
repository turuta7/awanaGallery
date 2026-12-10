import { addDays, fmtPeriod, today } from '../api.js';

// «‹ 21 – 27 жовтня 2026 ›» — перехід на попередній / наступний тиждень, місяць, рік.
// hrefFor(day) — посилання на період, що містить day
export default function PeriodNav({ period, from, to, hrefFor }) {
  return (
    <div className="period-nav">
      <a href={hrefFor(addDays(from, -1))} aria-label="Попередній">‹</a>
      <strong>{fmtPeriod(period, from, to)}</strong>
      {to < today() ? (
        <a href={hrefFor(addDays(to, 1))} aria-label="Наступний">›</a>
      ) : (
        <span className="disabled">›</span>
      )}
    </div>
  );
}
