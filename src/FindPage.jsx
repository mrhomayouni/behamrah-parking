import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftIcon, AdjustmentsHorizontalIcon, BuildingOffice2Icon, CheckIcon, HomeIcon, MapPinIcon, XMarkIcon } from '@heroicons/react/24/outline';
import * as L from 'leaflet';
import './find.css';

const featureOptions = ['سرپوشیده', 'دوربین مداربسته', 'نیروی مستقر', 'دسترسی معلولان', 'روشنایی امنیتی', 'زیرزمینی', 'شارژ خودروی برقی'];
const types = ['حیاط خصوصی', 'جایگاه اختصاصی مجتمع', 'گاراژ', 'پارکینگ روباز', 'پارکینگ سرپوشیده', 'پارکینگ خیابانی'];
const vehicleOptions = ['خودروی کوچک', 'خودروی سواری', 'خودروی بزرگ یا شاسی‌بلند', 'ون یا خودروی تجاری'];
const weekdayForDate = value => new Date(`${value}T12:00:00`).getDay();
const todayIso = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
const maxDateIso = () => { const date = new Date(); const last = new Date(date.getFullYear(), date.getMonth() + 2, 0).getDate(); const end = new Date(date.getFullYear(), date.getMonth() + 1, Math.min(date.getDate(), last)); return `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`; };
const timeOptions = Array.from({ length: 96 }, (_, index) => `${String(Math.floor(index / 4)).padStart(2, '0')}:${String((index % 4) * 15).padStart(2, '0')}`);
const zones = [
  { id: 'vanak', label: 'ونک', center: [35.757, 51.410] }, { id: 'yousefabad', label: 'یوسف‌آباد', center: [35.731, 51.404] },
  { id: 'jordan', label: 'جردن', center: [35.766, 51.421] }, { id: 'valiasr', label: 'میدان ولیعصر', center: [35.713, 51.415] },
];
const money = value => new Intl.NumberFormat('fa-IR').format(value);
const jalaliParts = date => Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date).filter(part => ['year', 'month', 'day'].includes(part.type)).map(part => [part.type, Number(part.value)]));
const jalaliMonthStart = (year, month) => {
  const base = new Date(year + 621, 0, 1);
  for (let offset = -100; offset < 500; offset += 1) {
    const date = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
    const parts = jalaliParts(date);
    if (parts.year === year && parts.month === month && parts.day === 1) return date;
  }
  return new Date();
};
const shiftJalaliMonth = (date, amount) => {
  const parts = jalaliParts(date); let year = parts.year; let month = parts.month + amount;
  if (month < 1) { month += 12; year -= 1; } if (month > 12) { month -= 12; year += 1; }
  return jalaliMonthStart(year, month);
};
const jalaliDateLabel = date => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function PersianDatePicker({ value, onChange, onClose }) {
  const selectedDate = new Date(`${value}T12:00:00`);
  const [month, setMonth] = useState(() => { const parts = jalaliParts(selectedDate); return jalaliMonthStart(parts.year, parts.month); });
  const minDate = new Date(`${todayIso()}T00:00:00`);
  const maxDate = new Date(`${maxDateIso()}T00:00:00`);
  const first = new Date(month);
  const offset = (first.getDay() + 1) % 7;
  const cells = Array.from({ length: 42 }, (_, index) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + index - offset));
  const monthParts = jalaliParts(month);
  const prevEnd = new Date(month.getTime() - 86400000);
  const nextStart = shiftJalaliMonth(month, 1);
  return <div className="find-date-backdrop" onClick={onClose}><section className="find-date-modal" role="dialog" aria-modal="true" aria-label="انتخاب تاریخ شمسی" onClick={event => event.stopPropagation()}>
    <div className="find-date-modal-head"><div><h2>انتخاب تاریخ</h2><p>{jalaliDateLabel(selectedDate)}</p></div><button type="button" onClick={onClose} aria-label="بستن"><Icon component={XMarkIcon}/></button></div>
    <div className="find-jalali-month"><button type="button" disabled={prevEnd < minDate} aria-label="ماه قبل" onClick={() => setMonth(shiftJalaliMonth(month, -1))}>‹</button><b>{new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', year: 'numeric' }).format(month)}</b><button type="button" disabled={nextStart > maxDate} aria-label="ماه بعد" onClick={() => setMonth(shiftJalaliMonth(month, 1))}>›</button></div>
    <div className="find-jalali-week">{['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
    <div className="find-jalali-grid">{cells.map(date => { const parts = jalaliParts(date); const inMonth = parts.month === monthParts.month && parts.year === monthParts.year; const disabled = !inMonth || date < minDate || date > maxDate; const selected = dateKey(date) === dateKey(selectedDate); return <button key={dateKey(date)} type="button" disabled={disabled} className={selected ? 'selected' : ''} onClick={() => { onChange(dateKey(date)); onClose(); }}>{new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric' }).format(date)}</button>; })}</div>
    <p className="find-date-limit">امکان انتخاب تاریخ تا یک ماه آینده وجود دارد.</p>
  </section></div>;
}

const listings = [
  { id: 1, zoneId: 'vanak', title: 'پارکینگ حیاط دنج', area: 'تهران، ونک', type: 'حیاط خصوصی', features: ['سرپوشیده', 'دوربین مداربسته', 'روشنایی امنیتی'], vehicles: ['خودروی کوچک', 'خودروی سواری'], hourly: 55000, daily: 360000, monthly: 7800000, days: [0, 1, 2, 3, 4, 5, 6], from: '07:00', to: '23:00', spaces: 1 },
  { id: 2, zoneId: 'yousefabad', title: 'جایگاه اختصاصی مجتمع', area: 'تهران، یوسف‌آباد', type: 'جایگاه اختصاصی مجتمع', features: ['زیرزمینی', 'دوربین مداربسته', 'دسترسی معلولان'], vehicles: ['خودروی کوچک', 'خودروی سواری', 'خودروی بزرگ یا شاسی‌بلند'], hourly: 45000, daily: 300000, monthly: 6900000, days: [0, 1, 2, 3, 5, 6], from: '08:00', to: '21:00', spaces: 2 },
  { id: 3, zoneId: 'jordan', title: 'گاراژ سرپوشیده و امن', area: 'تهران، جردن', type: 'گاراژ', features: ['سرپوشیده', 'دوربین مداربسته', 'نیروی مستقر', 'شارژ خودروی برقی'], vehicles: ['خودروی کوچک', 'خودروی سواری', 'خودروی بزرگ یا شاسی‌بلند'], hourly: 70000, daily: 480000, monthly: 9900000, days: [0, 1, 2, 3, 4], from: '09:00', to: '19:00', spaces: 1 },
  { id: 4, zoneId: 'valiasr', title: 'پارکینگ روباز نزدیک مترو', area: 'تهران، میدان ولیعصر', type: 'پارکینگ روباز', features: ['روشنایی امنیتی'], vehicles: ['خودروی کوچک', 'خودروی سواری', 'خودروی بزرگ یا شاسی‌بلند', 'ون یا خودروی تجاری'], hourly: 35000, daily: 240000, monthly: 5200000, days: [0, 1, 2, 3, 4, 5, 6], from: '00:00', to: '23:59', spaces: 3 },
];

function Icon({ component: Component, size = 19 }) { return <Component width={size} height={size} strokeWidth={1.8} aria-hidden="true" />; }
function FilterField({ label, children }) { return <label className="find-field"><span>{label}</span>{children}</label>; }
function AreaMap({ selected, onSelect }) {
  const element = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  useEffect(() => {
    const map = L.map(element.current, { zoomControl: false, scrollWheelZoom: true }).setView([35.744, 51.411], 12);
    mapRef.current = map;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 }).addTo(map);
    markersRef.current = zones.map(zone => {
      const marker = L.circleMarker(zone.center, { radius: 8, color: '#fff', weight: 3, fillColor: '#6728d8', fillOpacity: 1 }).addTo(map);
      marker.bindTooltip(zone.label, { direction: 'top' });
      marker.on('click', () => { onSelect(zone.id); map.flyTo(zone.center, 14); });
      return { zone, marker };
    });
    map.on('click', event => {
      const nearest = zones.reduce((best, zone) => {
        const distance = map.distance(event.latlng, L.latLng(zone.center));
        return distance < best.distance ? { zone, distance } : best;
      }, { zone: zones[0], distance: Infinity }).zone;
      onSelect(nearest.id);
    });
    return () => { map.remove(); mapRef.current = null; };
  }, []);
  useEffect(() => {
    markersRef.current.forEach(({ zone, marker }) => marker.setStyle({ fillColor: zone.id === selected ? '#19ad7b' : '#6728d8', radius: zone.id === selected ? 10 : 8 }));
    const chosen = zones.find(zone => zone.id === selected);
    if (chosen && mapRef.current) mapRef.current.flyTo(chosen.center, 14, { duration: 0.35 });
  }, [selected]);
  return <div ref={element} className="find-map-canvas" aria-label="انتخاب محدودهٔ پارکینگ روی نقشه" />;
}

export default function FindPage({ onBack }) {
  const [mode, setMode] = useState('hourly');
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState('12:00');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [type, setType] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [features, setFeatures] = useState([]);
  const [maxPrice, setMaxPrice] = useState('');
  const [selected, setSelected] = useState(null);
  const [reserved, setReserved] = useState(false);
  const toggleFeature = feature => setFeatures(current => current.includes(feature) ? current.filter(item => item !== feature) : [...current, feature]);
  const results = useMemo(() => listings.filter(item => {
    const price = item[mode];
    const available = mode === 'monthly' || (item.days.includes(weekdayForDate(date)) && (mode === 'daily' || (time >= item.from && time <= item.to)) && item.spaces > 0);
    return (!selectedZone || item.zoneId === selectedZone) && (!type || item.type === type) && (!vehicle || item.vehicles.includes(vehicle)) && features.every(feature => item.features.includes(feature)) && (!maxPrice || price <= Number(maxPrice)) && available;
  }), [date, features, maxPrice, mode, selectedZone, time, type, vehicle]);
  const selectedPrice = selected?.[mode];

  return <>
    <header className="find-header"><button type="button" className="find-back" aria-label="بازگشت" onClick={onBack}><Icon component={ArrowLeftIcon}/></button><span className="find-header-icon"><Icon component={MapPinIcon} size={22}/></span><div><h1>پیدا کردن پارکینگ</h1><p>جای مناسب را پیدا کن و رزرو کن</p></div></header>
    <main className="find-content">
      <section className="find-search-card">
        <div className="find-area-heading"><div><h2>اول محدوده را روی نقشه انتخاب کنید</h2><p>{selectedZone ? `محدودهٔ انتخاب‌شده: ${zones.find(zone => zone.id === selectedZone)?.label}` : 'روی نقشه یا نام محدوده بزنید'}</p></div><Icon component={MapPinIcon}/></div>
        <div className="find-map-wrap"><AreaMap selected={selectedZone} onSelect={setSelectedZone}/><span className="find-map-hint">برای انتخاب محدوده روی نقشه بزنید</span></div>
        <div className="find-mode-tabs">{[['hourly', 'ساعتی'], ['daily', 'روزانه'], ['monthly', 'ماهانه']].map(([key, label]) => <button type="button" className={mode === key ? 'active' : ''} key={key} onClick={() => setMode(key)}>{label}</button>)}</div>
        {mode !== 'monthly' && <div className="find-date-row"><FilterField label="تاریخ"><button type="button" className="find-date-button" onClick={() => setDatePickerOpen(true)}><span>{jalaliDateLabel(new Date(`${date}T12:00:00`))}</span><b>انتخاب</b></button></FilterField>{mode === 'hourly' && <FilterField label="ساعت ورود"><select value={time} onChange={event => setTime(event.target.value)}>{timeOptions.map(item => <option key={item} value={item}>{item.replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit])}</option>)}</select></FilterField>}</div>}
        <button type="button" className={`find-filter-trigger ${filtersOpen ? 'active' : ''}`} onClick={() => setFiltersOpen(open => !open)}><Icon component={AdjustmentsHorizontalIcon}/><span>فیلترهای بیشتر</span><b>{[type, vehicle, ...features, maxPrice].filter(Boolean).length || ''}</b></button>
        {filtersOpen && <div className="find-filters"><FilterField label="نوع پارکینگ"><select value={type} onChange={event => setType(event.target.value)}><option value="">همهٔ نوع‌ها</option>{types.map(item => <option key={item}>{item}</option>)}</select></FilterField><FilterField label="خودروی شما"><select value={vehicle} onChange={event => setVehicle(event.target.value)}><option value="">همهٔ خودروها</option>{vehicleOptions.map(item => <option key={item}>{item}</option>)}</select></FilterField><FilterField label="حداکثر قیمت (تومان)"><input inputMode="numeric" value={maxPrice} onChange={event => setMaxPrice(event.target.value.replace(/\D/g, ''))} placeholder="بدون محدودیت" /></FilterField><div className="find-filter-features"><b>امکانات موردنیاز</b><div>{featureOptions.map(feature => <label key={feature}><input type="checkbox" checked={features.includes(feature)} onChange={() => toggleFeature(feature)}/>{feature}</label>)}</div></div><button type="button" className="find-clear" onClick={() => { setSelectedZone(''); setType(''); setVehicle(''); setFeatures([]); setMaxPrice(''); }}>پاک‌کردن فیلترها</button></div>}
      </section>
      <div className="find-results-heading"><div><h2>پارکینگ‌های در دسترس</h2><p>{money(results.length)} گزینه بر اساس انتخاب شما</p></div><span><Icon component={BuildingOffice2Icon}/> {mode === 'hourly' ? 'ساعتی' : mode === 'daily' ? 'روزانه' : 'ماهانه'}</span></div>
      <section className="find-results">{results.length ? results.map(item => <article className="find-listing" key={item.id}><div className={`find-listing-art art-${item.id}`}><Icon component={item.type === 'گاراژ' ? BuildingOffice2Icon : item.type.includes('حیاط') ? HomeIcon : MapPinIcon} size={30}/><span>{item.type}</span></div><div className="find-listing-body"><div className="find-listing-title"><div><h3>{item.title}</h3><span><Icon component={MapPinIcon} size={13}/> {item.area}</span></div><span className="find-listing-score">★ ۴٫۸</span></div><div className="find-listing-tags"><span>{item.type}</span><span>{item.vehicles.includes(vehicle || 'خودروی سواری') ? vehicle || 'خودروی سواری' : item.vehicles[0]}</span>{item.features.slice(0, 2).map(feature => <span key={feature}>{feature}</span>)}</div><div className="find-listing-bottom"><p><b>{money(item[mode])}</b> تومان <small>/ {mode === 'hourly' ? 'ساعت' : mode === 'daily' ? 'روز' : 'ماه'}</small></p><button type="button" onClick={() => { setSelected(item); setReserved(false); }}>جزئیات و رزرو</button></div></div></article>) : <div className="find-empty"><Icon component={MapPinIcon} size={28}/><h3>پارکینگی با این فیلترها پیدا نشد</h3><p>محدوده یا فیلترها را تغییر دهید تا گزینه‌های بیشتری ببینید.</p><button type="button" onClick={() => { setSelectedZone(''); setType(''); setVehicle(''); setFeatures([]); setMaxPrice(''); }}>پاک‌کردن فیلترها</button></div>}</section>
      <p className="find-demo-note">این فهرست فعلاً نمونه است؛ پس از اتصال آگهی‌های ثبت‌شده، نتایج واقعی نمایش داده می‌شوند.</p>
    </main>
    {datePickerOpen && <PersianDatePicker value={date} onChange={setDate} onClose={() => setDatePickerOpen(false)}/>}
    {selected && <div className="find-modal-backdrop" onClick={() => setSelected(null)}><section className="find-modal" role="dialog" aria-modal="true" aria-labelledby="find-modal-title" onClick={event => event.stopPropagation()}><button type="button" className="find-modal-close" aria-label="بستن" onClick={() => setSelected(null)}><Icon component={XMarkIcon}/></button><div className={`find-modal-art art-${selected.id}`}><Icon component={selected.type === 'گاراژ' ? BuildingOffice2Icon : MapPinIcon} size={38}/></div>{reserved ? <div className="find-reserved"><Icon component={CheckIcon} size={28}/><h2>درخواست رزرو آماده شد</h2><p>این فقط پیش‌نمایش است و هنوز رزرو واقعی ثبت نمی‌شود.</p></div> : <><h2 id="find-modal-title">{selected.title}</h2><p className="find-modal-area"><Icon component={MapPinIcon} size={14}/> {selected.area}</p><p className="find-modal-copy">{selected.type} · مناسب {selected.vehicles.join('، ')}</p><div className="find-modal-price"><b>{money(selectedPrice)}</b><span>تومان / {mode === 'hourly' ? 'ساعت' : mode === 'daily' ? 'روز' : 'ماه'}</span></div><button type="button" className="find-book-button" onClick={() => setReserved(true)}>ادامهٔ رزرو <Icon component={ArrowLeftIcon}/></button></>}</section></div>}
  </>;
}
