import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftIcon, BuildingOffice2Icon, CheckIcon, MapPinIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import * as L from 'leaflet';
import './rent.css';

const days = [
  { id: 'saturday', label: 'شنبه', jsDay: 6 }, { id: 'sunday', label: 'یکشنبه', jsDay: 0 },
  { id: 'monday', label: 'دوشنبه', jsDay: 1 }, { id: 'tuesday', label: 'سه‌شنبه', jsDay: 2 },
  { id: 'wednesday', label: 'چهارشنبه', jsDay: 3 }, { id: 'thursday', label: 'پنجشنبه', jsDay: 4 },
  { id: 'friday', label: 'جمعه', jsDay: 5 },
];
const steps = ['مشخصات پارکینگ', 'زمان‌بندی و تقویم', 'قیمت‌گذاری', 'معرفی و تصاویر'];
const features = ['سرپوشیده', 'دوربین مداربسته', 'نیروی مستقر', 'دسترسی معلولان', 'روشنایی امنیتی', 'زیرزمینی', 'شارژ خودروی برقی'];
const timeOptions = Array.from({ length: 96 }, (_, index) => `${String(Math.floor(index / 4)).padStart(2, '0')}:${String((index % 4) * 15).padStart(2, '0')}`);
const emptySchedule = Object.fromEntries(days.map(day => [day.id, { available: false, from: '08:00', to: '18:00', spaces: 1 }]));
const faDigits = value => String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const dateLabel = date => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric' }).format(date);
const monthLabel = date => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', year: 'numeric' }).format(date);
const persianParts = date => {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
  return Object.fromEntries(parts.filter(part => ['year', 'month', 'day'].includes(part.type)).map(part => [part.type, Number(part.value)]));
};
function findPersianMonthStart(year, month) {
  const base = new Date(year + 621, 0, 1);
  for (let offset = -100; offset < 500; offset += 1) {
    const candidate = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
    const parts = persianParts(candidate);
    if (parts.year === year && parts.month === month && parts.day === 1) return candidate;
  }
  return new Date();
}
function shiftPersianMonth(date, amount) {
  const parts = persianParts(date);
  let year = parts.year;
  let month = parts.month + amount;
  while (month < 1) { month += 12; year -= 1; }
  while (month > 12) { month -= 12; year += 1; }
  return findPersianMonthStart(year, month);
}
function addOneMonth(date) {
  const monthEnd = new Date(date.getFullYear(), date.getMonth() + 2, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + 1, Math.min(date.getDate(), monthEnd));
}

function MapPicker({ center, onCenterChange }) {
  const element = useRef(null);
  useEffect(() => {
    const map = L.map(element.current, { scrollWheelZoom: true }).setView(center, 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(map);
    map.on('moveend', () => { const point = map.getCenter(); onCenterChange([point.lat, point.lng]); });
    return () => map.remove();
  }, []);
  return <div ref={element} className="map-canvas" aria-label="نقشهٔ انتخاب موقعیت" />;
}

function Icon({ component: Component, size = 20 }) { return <Component width={size} height={size} strokeWidth={1.8} aria-hidden="true" />; }
function Toggle({ value, onChange, yes = 'بله', no = 'خیر' }) {
  return <div className="rent-toggle"><button type="button" className={!value ? 'active' : ''} onClick={() => onChange(false)}>{no}</button><button type="button" className={value ? 'active' : ''} onClick={() => onChange(true)}>{yes}</button></div>;
}
function FormField({ label, children }) { return <label className="rent-field"><span>{label}</span>{children}</label>; }

export default function RentPage({ onBack }) {
  const [step, setStep] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [position, setPosition] = useState([35.6892, 51.389]);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = persianParts(new Date());
    return findPersianMonthStart(today.year, today.month);
  });
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState({
    location: '', address: '', type: 'حیاط خصوصی', features: [], vehicleSize: 'خودروی سواری', heightRestricted: false, maxHeight: '',
    overnight: false, sameHours: false, schedule: emptySchedule, dateOverrides: {},
    bookingTypes: ['hourly', 'daily'], hourlyPrice: '', dailyPrice: '', monthlyPrice: '',
    description: '', instructions: '', photos: [],
  });
  const update = (key, value) => setData(current => ({ ...current, [key]: value }));
  const updateDay = (id, patch) => setData(current => {
    const schedule = { ...current.schedule, [id]: { ...current.schedule[id], ...patch } };
    if (current.sameHours && ('from' in patch || 'to' in patch)) {
      days.forEach(day => { if (schedule[day.id].available) schedule[day.id] = { ...schedule[day.id], ...patch }; });
    }
    return { ...current, schedule };
  });
  const toggleFeature = feature => update('features', data.features.includes(feature) ? data.features.filter(item => item !== feature) : [...data.features, feature]);
  const toggleBooking = type => update('bookingTypes', data.bookingTypes.includes(type) ? data.bookingTypes.filter(item => item !== type) : [...data.bookingTypes, type]);
  const activeDays = days.filter(day => data.schedule[day.id].available);
  const calendarCells = useMemo(() => {
    const first = new Date(calendarMonth);
    const offset = (first.getDay() + 1) % 7;
    return Array.from({ length: 42 }, (_, index) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + index - offset));
  }, [calendarMonth]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxBookingDate = addOneMonth(today);
  const previousMonthLastDate = new Date(calendarMonth.getTime() - 86400000);
  const previousMonthDisabled = previousMonthLastDate < today;
  const nextMonthDisabled = shiftPersianMonth(calendarMonth, 1) > maxBookingDate;
  const dateIsSelectable = date => date >= today && date <= maxBookingDate;
  const dayIsUsuallyAvailable = date => {
    const day = days.find(item => item.jsDay === date.getDay());
    return Boolean(day && data.schedule[day.id].available);
  };
  const dateIsAvailable = date => data.dateOverrides[dateKey(date)] ?? dayIsUsuallyAvailable(date);
  function toggleDate(date) {
    const key = dateKey(date);
    update('dateOverrides', { ...data.dateOverrides, [key]: !dateIsAvailable(date) });
  }
  function setSameHours(value) {
    if (value) {
      const source = activeDays[0];
      if (source) {
        const { from, to } = data.schedule[source.id];
        setData(current => ({ ...current, sameHours: true, schedule: Object.fromEntries(days.map(day => [day.id, current.schedule[day.id].available ? { ...current.schedule[day.id], from, to } : current.schedule[day.id]])) }));
        return;
      }
    }
    update('sameHours', value);
  }
  function continueStep() {
    if (step === 1 && !data.schedule24 && !activeDays.length) return;
    if (step === 2 && !data.bookingTypes.length) return;
    if (step < steps.length - 1) setStep(current => current + 1);
    else setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function handlePhotos(files) {
    update('photos', [...data.photos, ...Array.from(files).map(file => ({ file, url: URL.createObjectURL(file) }))]);
  }
  function removePhoto(index) {
    URL.revokeObjectURL(data.photos[index].url);
    update('photos', data.photos.filter((_, itemIndex) => itemIndex !== index));
  }
  const title = submitted ? 'ثبت اولیهٔ پارکینگ' : steps[step];

  return <>
    <header className="rent-wizard-header">
      <button type="button" className="rent-back" onClick={step ? () => setStep(step - 1) : onBack} aria-label={step ? 'مرحلهٔ قبل' : 'بازگشت به خانه'}><Icon component={ArrowLeftIcon}/></button>
      <div><h1>اجارهٔ پارکینگ</h1><p>{submitted ? 'اطلاعات فرم آمادهٔ بررسی است' : `مرحلهٔ ${faDigits(step + 1)} از ${faDigits(steps.length)} · ${title}`}</p></div>
      <span className="rent-wizard-mark"><Icon component={BuildingOffice2Icon} size={24}/></span>
      {!submitted && <div className="rent-progress"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }}/></div>}
    </header>
    <main className="rent-wizard">
      {!submitted && <div className="rent-step-nav" aria-label="مراحل ثبت">{steps.map((label, index) => <button key={label} type="button" className={index === step ? 'active' : index < step ? 'done' : ''} onClick={() => index < step && setStep(index)}><span>{index < step ? <Icon component={CheckIcon} size={15}/> : faDigits(index + 1)}</span><small>{label}</small></button>)}</div>}

      {submitted ? <section className="rent-finished"><span className="rent-finished-icon"><Icon component={CheckIcon} size={30}/></span><h2>اطلاعات فرم آماده شد</h2><p>مشخصات پارکینگ، برنامهٔ هفتگی، قیمت و تصاویر در این فرم ثبت شده‌اند. برای انتشار واقعی آگهی، اتصال به سرویس ذخیره‌سازی و حساب کاربری لازم است.</p><button type="button" className="rent-primary" onClick={() => { setSubmitted(false); setStep(0); }}>بازبینی اطلاعات</button></section> : <>
        {step === 0 && <section className="rent-panel"><div className="rent-heading"><span>۱</span><div><h2>مشخصات پارکینگ</h2><p>نوع فضا، موقعیت و شرایطی که راننده باید بداند.</p></div></div>
          <FormField label="نوع پارکینگ"><select value={data.type} onChange={event => update('type', event.target.value)}><option>حیاط خصوصی</option><option>جایگاه اختصاصی مجتمع</option><option>گاراژ</option><option>پارکینگ روباز</option><option>پارکینگ سرپوشیده</option><option>پارکینگ خیابانی</option></select></FormField>
          <FormField label="موقعیت روی نقشه"><button type="button" className={`rent-map-button ${data.location ? 'has-value' : ''}`} onClick={() => setMapOpen(true)}><Icon component={MapPinIcon}/><span>{data.location || 'انتخاب موقعیت پارکینگ'}</span><b>انتخاب</b></button></FormField>
          <FormField label="آدرس کامل (برای راهنمای پس از رزرو)"><input value={data.address} onChange={event => update('address', event.target.value)} placeholder="استان، شهر، خیابان، کوچه و پلاک" /></FormField>
          <FormField label="اندازهٔ خودروی قابل‌پذیرش"><select value={data.vehicleSize} onChange={event => update('vehicleSize', event.target.value)}><option>خودروی کوچک</option><option>خودروی سواری</option><option>خودروی بزرگ یا شاسی‌بلند</option><option>ون یا خودروی تجاری</option></select></FormField>
          <div className="rent-question"><strong>محدودیت ارتفاع دارد؟</strong><Toggle value={data.heightRestricted} onChange={value => update('heightRestricted', value)}/></div>
          {data.heightRestricted && <FormField label="حداکثر ارتفاع خودرو (متر)"><input type="number" min="0.5" step="0.1" value={data.maxHeight} onChange={event => update('maxHeight', event.target.value)} placeholder="مثلاً ۲٫۱" /></FormField>}
          <div className="rent-feature-title">امکانات پارکینگ</div><div className="rent-check-grid">{features.map(feature => <label key={feature}><input type="checkbox" checked={data.features.includes(feature)} onChange={() => toggleFeature(feature)}/><span>{feature}</span></label>)}</div>
        </section>}

        {step === 1 && <section className="rent-panel"><div className="rent-heading"><span>۲</span><div><h2>زمان‌بندی هفتگی و تقویم</h2><p>برای هر روز، ساعت ورود و خروج و ظرفیت را جدا تعیین کنید.</p></div></div>
          <div className="rent-question"><strong>پارکینگ ۲۴ ساعته در دسترس است؟</strong><Toggle value={data.schedule24} onChange={value => { update('schedule24', value); setData(current => ({ ...current, schedule24: value, schedule: Object.fromEntries(days.map(day => [day.id, { ...current.schedule[day.id], available: value, from: '00:00', to: '23:59' }])) })); }}/></div>
          {!data.schedule24 && <section className="rent-schedule-section"><h3>کدام روزها قابل رزرو است؟</h3><div className="rent-weekday-picker">{days.map(day => <label key={day.id} className={data.schedule[day.id].available ? 'selected' : ''}><input type="checkbox" checked={data.schedule[day.id].available} onChange={event => updateDay(day.id, { available: event.target.checked })}/><span>{day.label}</span></label>)}</div></section>}
          {!data.schedule24 && activeDays.length > 0 && <>
            <section className="rent-schedule-section"><div className="rent-schedule-section-head"><h3>ساعت دسترسی</h3><label className="rent-same-hours"><input type="checkbox" checked={data.sameHours} onChange={event => setSameHours(event.target.checked)}/> ساعت همهٔ روزها یکسان</label></div>
              <div className="rent-question rent-overnight"><strong>رزرو شبانه مجاز باشد؟</strong><Toggle value={data.overnight} onChange={value => update('overnight', value)}/></div>
              <div className="rent-hours-table">{data.sameHours ? <><div className="rent-hours-labels rent-common-labels"><span>ساعت دسترسی</span><span>از</span><span>تا</span></div><div className="rent-hours-row rent-common-row"><b>همهٔ روزهای فعال</b><select aria-label="ساعت شروع مشترک" value={data.schedule[activeDays[0].id].from} onChange={event => updateDay(activeDays[0].id, { from: event.target.value })}>{timeOptions.map(time => <option key={time} value={time}>{faDigits(time)}</option>)}</select><select aria-label="ساعت پایان مشترک" value={data.schedule[activeDays[0].id].to} onChange={event => updateDay(activeDays[0].id, { to: event.target.value })}>{timeOptions.map(time => <option key={time} value={time}>{faDigits(time)}</option>)}</select></div></> : <><div className="rent-hours-labels"><span>روز</span><span>از</span><span>تا</span></div>{activeDays.map(day => <div className="rent-hours-row" key={day.id}><b>{day.label}</b><select aria-label={`ساعت شروع ${day.label}`} value={data.schedule[day.id].from} onChange={event => updateDay(day.id, { from: event.target.value })}>{timeOptions.map(time => <option key={time} value={time}>{faDigits(time)}</option>)}</select><select aria-label={`ساعت پایان ${day.label}`} value={data.schedule[day.id].to} onChange={event => updateDay(day.id, { to: event.target.value })}>{timeOptions.map(time => <option key={time} value={time}>{faDigits(time)}</option>)}</select></div>)}</>}</div>
            </section>
            <section className="rent-schedule-section"><h3>تعداد جای پارک قابل رزرو</h3><div className="rent-capacity-list">{activeDays.map(day => <div className="rent-capacity-row" key={day.id}><b>{day.label}</b><div><button type="button" aria-label={`کم‌کردن ظرفیت ${day.label}`} onClick={() => updateDay(day.id, { spaces: Math.max(1, data.schedule[day.id].spaces - 1) })}>−</button><span>{faDigits(data.schedule[day.id].spaces)}</span><button type="button" aria-label={`افزودن ظرفیت ${day.label}`} onClick={() => updateDay(day.id, { spaces: data.schedule[day.id].spaces + 1 })}>+</button></div></div>)}</div></section>
          </>}
          {!data.schedule24 && activeDays.length === 0 && <p className="rent-empty-schedule">روزهایی را که امکان رزرو دارند انتخاب کنید تا ساعت و ظرفیتشان را تنظیم کنید.</p>}
          <div className="rent-calendar-head"><div><h3>تقویم دسترس‌پذیری</h3><p>برای تغییر وضعیت یک تاریخ، روی آن بزنید. رزرو تا یک ماه آینده باز است.</p></div><div><button type="button" aria-label="ماه قبل" disabled={previousMonthDisabled} onClick={() => setCalendarMonth(shiftPersianMonth(calendarMonth, -1))}>‹</button><b>{monthLabel(calendarMonth)}</b><button type="button" aria-label="ماه بعد" disabled={nextMonthDisabled} onClick={() => setCalendarMonth(shiftPersianMonth(calendarMonth, 1))}>›</button></div></div>
          <div className="rent-calendar"><div className="rent-calendar-week">{days.map(day => <span key={day.id}>{day.label.slice(0, 1)}</span>)}</div><div className="rent-calendar-grid">{calendarCells.map(date => { const inMonth = persianParts(date).month === persianParts(calendarMonth).month && persianParts(date).year === persianParts(calendarMonth).year; const selectable = dateIsSelectable(date); const available = dateIsAvailable(date); return <button key={dateKey(date)} type="button" disabled={!inMonth || !selectable} className={`${inMonth ? '' : 'outside'} ${!selectable ? 'date-disabled' : ''} ${available ? 'available' : 'unavailable'}`} onClick={() => toggleDate(date)} title={!selectable ? 'رزرو فقط تا یک ماه آینده باز است' : available ? 'قابل رزرو؛ برای بستن بزنید' : 'بسته؛ برای بازکردن بزنید'}>{dateLabel(date)}</button>; })}</div></div>
          <div className="rent-calendar-legend"><span className="available">قابل رزرو طبق برنامه</span><span className="unavailable">بسته یا خارج از برنامه</span></div>
        </section>}

        {step === 2 && <section className="rent-panel"><div className="rent-heading"><span>۳</span><div><h2>نوع رزرو و قیمت ثابت</h2><p>قیمت‌ها را خودتان تعیین کنید؛ قیمت‌گذاری پویا فعلاً در این فرم نیست.</p></div></div>
          <div className="rent-feature-title">چه نوع رزروی قبول می‌کنید؟</div><div className="rent-check-grid rent-booking-grid">{[{ id: 'hourly', label: 'ساعتی' }, { id: 'daily', label: 'روزانه' }, { id: 'monthly', label: 'ماهانه' }].map(item => <label key={item.id}><input type="checkbox" checked={data.bookingTypes.includes(item.id)} onChange={() => toggleBooking(item.id)}/><span>{item.label}</span></label>)}</div>
          {data.bookingTypes.includes('hourly') && <FormField label="قیمت هر ساعت (تومان)"><input inputMode="numeric" value={data.hourlyPrice} onChange={event => update('hourlyPrice', event.target.value.replace(/\D/g, ''))} placeholder="مثلاً ۵۰۰۰۰" /></FormField>}
          {data.bookingTypes.includes('daily') && <FormField label="قیمت هر روز (تومان)"><input inputMode="numeric" value={data.dailyPrice} onChange={event => update('dailyPrice', event.target.value.replace(/\D/g, ''))} placeholder="مثلاً ۳۰۰۰۰۰" /></FormField>}
          {data.bookingTypes.includes('monthly') && <FormField label="قیمت هر ماه (تومان)"><input inputMode="numeric" value={data.monthlyPrice} onChange={event => update('monthlyPrice', event.target.value.replace(/\D/g, ''))} placeholder="مثلاً ۸۰۰۰۰۰۰" /></FormField>}
          <p className="rent-private-note">در این مرحله فقط مبلغ پایه ذخیره می‌شود. محاسبهٔ کارمزد و مبلغ نهایی راننده پس از تعیین سیاست مالی محصول اضافه می‌شود.</p>
        </section>}

        {step === 3 && <section className="rent-panel"><div className="rent-heading"><span>۴</span><div><h2>معرفی و تصاویر</h2><p>اطلاعات عمومی آگهی را از راهنمای ورود جدا نگه دارید.</p></div></div>
          <FormField label="توضیحات عمومی آگهی"><textarea rows="5" value={data.description} onChange={event => update('description', event.target.value)} placeholder="ویژگی‌های پارکینگ و مسیر رسیدن به آن را توضیح دهید. آدرس کامل و اطلاعات تماس را اینجا ننویسید." /></FormField>
          <FormField label="راهنمای خصوصی پس از رزرو"><textarea rows="5" value={data.instructions} onChange={event => update('instructions', event.target.value)} placeholder="آدرس دقیق، روش ورود، نحوهٔ دریافت کلید یا مجوز و نکات پارک‌کردن را بنویسید." /></FormField>
          <label className="rent-upload"><input type="file" accept="image/*" multiple onChange={event => handlePhotos(event.target.files)} /><span><Icon component={PlusIcon}/><b>افزودن عکس پارکینگ</b><small>عکس‌ها برای معرفی بهتر محل نمایش داده می‌شوند.</small></span></label>
          {!!data.photos.length && <div className="rent-photo-grid">{data.photos.map((photo, index) => <figure key={photo.url}><img src={photo.url} alt={`تصویر پارکینگ ${faDigits(index + 1)}`} /><button type="button" onClick={() => removePhoto(index)} aria-label="حذف تصویر"><Icon component={XMarkIcon} size={16}/></button></figure>)}</div>}
        </section>}

        <div className="rent-wizard-actions">{step > 0 ? <button type="button" className="rent-secondary" onClick={() => setStep(step - 1)}>مرحلهٔ قبل</button> : <button type="button" className="rent-secondary" onClick={onBack}>انصراف</button>}<button type="button" className="rent-primary" onClick={continueStep}>{step === steps.length - 1 ? 'آماده‌سازی ثبت' : 'ادامه'} <Icon component={ArrowLeftIcon} size={17}/></button></div>
      </>}
    </main>
    {mapOpen && <div className="modal-backdrop" onClick={() => setMapOpen(false)}><section className="map-modal" role="dialog" aria-modal="true" aria-labelledby="map-modal-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="map-modal-title">انتخاب موقعیت</h2><p>نقشه را جابه‌جا کنید تا نشانگر روی محل پارکینگ باشد.</p></div><button type="button" className="modal-close" aria-label="بستن" onClick={() => setMapOpen(false)}><Icon component={XMarkIcon}/></button></div><div className="map-frame"><MapPicker center={position} onCenterChange={setPosition}/><div className="fixed-map-pin" aria-hidden="true"><Icon component={MapPinIcon} size={38}/><span/></div></div><button type="button" className="rent-primary map-confirm" onClick={() => { update('location', `${position[0].toFixed(5)}، ${position[1].toFixed(5)}`); setMapOpen(false); }}>تأیید موقعیت <Icon component={CheckIcon}/></button></section></div>}
  </>;
}
