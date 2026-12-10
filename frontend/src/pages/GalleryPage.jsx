import { useState } from 'react';
import { api, fmtDay } from '../api.js';
import { useLoad } from '../hooks.js';
import DayPicker from '../components/DayPicker.jsx';
import DrawingGrid from '../components/DrawingGrid.jsx';
import PeriodNav from '../components/PeriodNav.jsx';
import Status from '../components/Status.jsx';

const PERIODS = [
  ['day', 'День'],
  ['week', 'Тиждень'],
  ['month', 'Місяць'],
  ['year', 'Рік'],
];

const RATING_LINK = {
  day: '🏆 Рейтинг цього дня →',
  week: '🏆 Рейтинг цього тижня →',
  month: '🏆 Рейтинг цього місяця →',
  year: '🏆 Рейтинг цього року →',
};

// period: day | week | month | year; day — дата всередині періоду (без неї — останній день з малюнками)
export default function GalleryPage({ period, day: dayParam }) {
  const [days, , daysState] = useLoad(() => api.days(), []);
  const day = dayParam || days?.[0]?.day;
  // Обидва варіанти зводимо до { period, from, to, drawings }
  const [data, setData, state] = useLoad(
    () =>
      !day
        ? new Promise(() => {})
        : period === 'day'
          ? api.drawings({ day }).then((drawings) => ({ period, from: day, to: day, drawings }))
          : api.drawings({ period, day }),
    [period, day]
  );
  const [sort, setSort] = useState('new');

  if (!days) return <Status {...daysState} />;
  if (!days.length) return <p className="empty">Галерея поки порожня — малюнки скоро з’являться 🎨</p>;

  const setDrawings = (fn) => setData((d) => d && { ...d, drawings: fn(d.drawings) });
  // Поки вантажиться новий період, data ще від попереднього — тоді показуємо «Завантаження»
  const fresh = data && data.period === period && day >= data.from && day <= data.to ? data : null;
  const drawings = fresh?.drawings;
  const sorted = drawings && (sort === 'top' ? [...drawings].sort((a, b) => b.likes - a.likes || b.id - a.id) : drawings);

  return (
    <>
      <div className="rating-controls">
        <div className="seg">
          {PERIODS.map(([p, label]) => (
            <a key={p} className={period === p ? 'active' : ''} href={`#/${p}/${day}`}>{label}</a>
          ))}
        </div>
      </div>

      {period === 'day' ? (
        <DayPicker days={days} value={day} hrefFor={(d) => `#/day/${d}`} />
      ) : (
        fresh && <PeriodNav period={period} from={fresh.from} to={fresh.to} hrefFor={(d) => `#/${period}/${d}`} />
      )}

      <div className="section-head">
        <h2>
          {period === 'day'
            ? fmtDay(day, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })
            : drawings && `${drawings.length} ${plural(drawings.length)}`}
        </h2>
        <div className="seg">
          <button className={sort === 'new' ? 'active' : ''} onClick={() => setSort('new')}>Нові</button>
          <button className={sort === 'top' ? 'active' : ''} onClick={() => setSort('top')}>Популярні</button>
        </div>
      </div>
      <a className="link" href={`#/rating/${period}/${day}`}>{RATING_LINK[period]}</a>
      {sorted ? (
        <DrawingGrid
          drawings={sorted}
          setDrawings={setDrawings}
          showDay={period !== 'day'}
          empty="За цей період малюнків немає"
        />
      ) : (
        <Status {...state} />
      )}
    </>
  );
}

function plural(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'малюнок';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'малюнки';
  return 'малюнків';
}
