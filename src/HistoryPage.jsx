import { useMemo, useState } from 'react';
import { CalendarDaysIcon, ClockIcon, MapPinIcon } from '@heroicons/react/24/outline';
import './history.css';

const parkingRecords = [
  { id: 'p-01', date: 'شنبه، ۲۴ خرداد', from: '۱۰:۰۰', to: '۱۲:۰۰', place: 'خیابان ولیعصر، نزدیک پارک ملت', price: '۱۶۰٬۰۰۰', status: 'active', statusLabel: 'در حال استفاده' },
  { id: 'p-02', date: 'پنجشنبه، ۲۲ خرداد', from: '۱۲:۰۰', to: '۱۴:۰۰', place: 'خیابان شریعتی، پایین‌تر از پل صدر', price: '۱۲۵٬۰۰۰', status: 'done', statusLabel: 'پایان‌یافته' },
  { id: 'p-03', date: 'چهارشنبه، ۲۱ خرداد', from: '۱۸:۰۰', to: '۲۰:۰۰', place: 'بلوار کشاورز، نزدیک خیابان کارگر', price: '۹۲٬۰۰۰', status: 'done', statusLabel: 'پایان‌یافته' },
  { id: 'p-04', date: 'سه‌شنبه، ۲۰ خرداد', from: '۰۹:۰۰', to: '۱۱:۰۰', place: 'خیابان مطهری، روبه‌روی پارک ساعی', price: '۱۱۰٬۰۰۰', status: 'done', statusLabel: 'پایان‌یافته' },
  { id: 'p-05', date: 'دوشنبه، ۱۹ خرداد', from: '۱۶:۰۰', to: '۱۸:۰۰', place: 'خیابان فاطمی، کوچهٔ پروین', price: '۱۰۵٬۰۰۰', status: 'done', statusLabel: 'پایان‌یافته' },
];

const filters = [
  { id: 'all', label: 'همهٔ پارک‌ها' },
  { id: 'active', label: 'در حال استفاده' },
  { id: 'done', label: 'پایان‌یافته' },
];

export default function HistoryPage() {
  const [filter, setFilter] = useState('all');
  const visibleRecords = useMemo(() => filter === 'all' ? parkingRecords : parkingRecords.filter(record => record.status === filter), [filter]);

  return <main className="parking-history">
    <section className="history-overview">
      <div className="history-heading"><span>همه‌چیز یک‌جا</span><h2>پارک‌های من</h2><p>جزئیات رزروها و هزینهٔ هر توقف را ببین.</p></div>
      <div className="history-summary">
        <div className="history-summary-icon"><CalendarDaysIcon /></div>
        <div><strong>۵ پارک</strong><span>در سوابق شما</span></div>
        <i />
        <div><strong>۵۹۲٬۰۰۰</strong><span>ریال، جمع هزینه‌ها</span></div>
      </div>
    </section>

    <div className="history-filters" role="tablist" aria-label="فیلتر سوابق پارک">
      {filters.map(item => <button key={item.id} type="button" role="tab" aria-selected={filter === item.id} className={filter === item.id ? 'selected' : ''} onClick={() => setFilter(item.id)}>{item.label}</button>)}
    </div>

    <section className="history-list" aria-label="فهرست رزروها">
      {visibleRecords.map(record => <article className={`history-card ${record.status}`} key={record.id}>
        <div className="history-card-top">
          <div className="history-date"><CalendarDaysIcon /><span>{record.date}</span></div>
          <span className={`history-status ${record.status}`}>{record.statusLabel}</span>
        </div>
        <div className="history-place">
          <span className="history-place-icon"><MapPinIcon /></span>
          <div><span className="history-kind">پارک حاشیه‌ای</span><h3>{record.place}</h3></div>
        </div>
        <div className="history-card-bottom">
          <div className="history-time"><ClockIcon /><span>{record.from} تا {record.to}</span></div>
          <div className="history-price"><span>هزینه</span><strong>{record.price} <small>ریال</small></strong></div>
        </div>
      </article>)}
      {visibleRecords.length === 0 && <p className="history-empty">پارکی در این دسته پیدا نشد.</p>}
    </section>
    <p className="history-demo-note">نمونهٔ نمایشی سوابق پارک</p>
  </main>;
}
