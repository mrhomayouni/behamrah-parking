import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, BuildingOffice2Icon, CheckIcon, ClockIcon, CreditCardIcon, HomeIcon, MapPinIcon, PlusIcon, ReceiptPercentIcon, TruckIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline';
import LandingPage from './LandingPage.jsx';
import * as L from 'leaflet';

const toPersianDigits = value => String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
const formatPrice = value => toPersianDigits(String(value).replace(/[۰-۹٠-٩]/g, digit => { const fa = '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit); return String(fa >= 0 ? fa : '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)); }).replace(/[^0-9]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ','));

const iconMap = {
  plus: PlusIcon, pin: MapPinIcon, car: TruckIcon, clock: ClockIcon, receipt: ReceiptPercentIcon,
  garage: BuildingOffice2Icon, user: UserIcon, home: HomeIcon, card: CreditCardIcon,
  arrow: ArrowLeftIcon, back: ArrowLeftIcon, check: CheckIcon, close: XMarkIcon,
};

function Icon({ name, size = 22, className = '' }) {
  const IconComponent = iconMap[name] ?? MapPinIcon;
  return <IconComponent width={size} height={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
}

function MapPicker({ center, onCenterChange }) {
  const element = useRef(null);
  useEffect(() => {
    const map = L.map(element.current, { scrollWheelZoom: true }).setView(center, 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      maxZoom: 19,
    }).addTo(map);
    map.on('moveend', () => {
      const point = map.getCenter();
      onCenterChange([point.lat, point.lng]);
    });
    return () => map.remove();
  }, []);
  return <div ref={element} className="map-canvas" aria-label="نقشهٔ انتخاب موقعیت" />;
}

function StatusBar() {
  return <div className="status"><span>۹:۴۱</span><span className="status-icons">▮ ▮ ▰</span></div>;
}

function Header({ title, subtitle, compact = false, onAction }) {
  return <header className={`app-header ${compact ? 'compact' : ''}`}>
    <StatusBar />
    <img className="brand-logo" src={`${import.meta.env.BASE_URL}brand-logo.png`} alt="با پارکینگ" />
    {compact && <button className="header-action" aria-label="بازگشت" onClick={onAction}><Icon name="back" /></button>}
    <div className="header-copy"><h1>{title}</h1><p>{subtitle}</p></div>
  </header>;
}

function BottomNav({ active = 'home' }) {
  return <nav className="bottom-nav" aria-label="ناوبری اصلی">
    <button className={active === 'home' ? 'selected' : ''}><Icon name="home"/><span>خانه</span></button>
    <button><Icon name="receipt"/><span>سوابق</span></button>
    <button><Icon name="card"/><span>پرداخت</span></button>
    <button><Icon name="user"/><span>پروفایل</span></button>
    <div className="home-indicator" />
  </nav>;
}

function Home({ onRent }) {
  return <>
    <Header title="سلام، خوش آمدید" subtitle="برای شروع، یکی از خدمات را انتخاب کنید" />
    <main className="home-content">
      <div className="section-title"><h2>چه کاری می‌خواهید انجام دهید؟</h2><p>خدمت موردنظرتان را انتخاب کنید</p></div>
      <button className="curb-card">
        <span className="curb-icon"><Icon name="car" size={30}/></span>
        <span className="eyebrow">پارک در خیابان</span><strong>پارک حاشیه‌ای</strong><span className="card-sub">جای پارک را پیدا و رزرو کنید</span>
        <span className="pill">انتخاب محدوده <Icon name="arrow" size={15}/></span>
      </button>
      <button className="bill-card">
        <div className="bill-row"><strong>صورت‌حساب میان‌دوره:</strong><b>۳٬۸۵۶٬۰۰۰ ریال</b></div>
        <span className="pay-button">جزئیات و پرداخت <Icon name="back" size={17}/></span>
      </button>
      <div className="market-grid">
        <button className="market-card rent" onClick={onRent}>
          <span className="market-icon"><Icon name="garage" size={25}/></span><strong>اجاره پارکینگ</strong><span>پارکینگ خانه‌تان را<br/>به دیگران اجاره دهید</span><Icon className="market-arrow" name="arrow" size={17}/>
        </button>
        <button className="market-card find">
          <span className="market-icon"><Icon name="car" size={25}/></span><strong>پارک در خانه</strong><span>جای پارک نزدیکتان<br/>را پیدا و رزرو کنید</span><Icon className="market-arrow" name="arrow" size={17}/>
        </button>
      </div>
    </main>
    <BottomNav />
  </>;
}

function Field({ label, children, className = '' }) {
  return <label className={`field ${className}`}><span className="field-label">{label}</span>{children}</label>;
}

function RentPage({ onBack }) {
  const [submitted, setSubmitted] = useState(false);
  const [location, setLocation] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const [position, setPosition] = useState([35.6892, 51.3890]);
  const [times, setTimes] = useState({ start: '08:00', end: '18:00' });
  const [price, setPrice] = useState('');
  const [timeTarget, setTimeTarget] = useState(null);
  const [timeDraft, setTimeDraft] = useState('08:00');
  function openTimePicker(target) { setTimeDraft(times[target]); setTimeTarget(target); }
  function submit(e) {
    e.preventDefault();
    setSubmitted(true);
  }
  return <>
    <Header compact title="اجاره پارکینگ" subtitle="پارکینگ‌تان را برای اجاره ثبت کنید" onAction={onBack} />
    <main className="rent-content">
      <div className="section-title"><h2>مشخصات پارکینگ</h2><p>اطلاعات را وارد کنید تا آگهی شما ثبت شود</p></div>
      <form className="rent-form" onSubmit={submit}>
        <Field label="لوکیشن پارکینگ">
          <button type="button" className={`input-like location-input ${location ? 'has-value' : ''}`} onClick={() => setMapOpen(true)}>
            <span className="round-icon"><Icon name="pin" size={21}/></span><span>{location || 'انتخاب موقعیت روی نقشه'}</span><Icon name="arrow" size={17}/>
          </button>
        </Field>
        <Field label="آدرس دقیق">
          <input required placeholder="خیابان، کوچه، پلاک و واحد را وارد کنید" />
        </Field>
        <Field label="توضیحات" className="description-field">
          <textarea required placeholder="دربارهٔ پارکینگ و امکانات آن بنویسید؛ مثل سرپوشیده بودن، نگهبانی یا دسترسی آسان" />
        </Field>
        <Field label="ساعت اجاره">
          <div className="time-row"><span className="round-icon"><Icon name="clock" size={20}/></span><button type="button" className="time-select" onClick={() => openTimePicker('start')}><span>از</span><b>{toPersianDigits(times.start)}</b></button><span className="time-divider"/><button type="button" className="time-select" onClick={() => openTimePicker('end')}><span>تا</span><b>{toPersianDigits(times.end)}</b></button></div>
        </Field>
        <Field label="قیمت اجاره">
          <div className="price-row"><input required inputMode="numeric" aria-label="قیمت هر ساعت" value={price} onChange={event => setPrice(formatPrice(event.target.value))} placeholder="قیمت هر ساعت را وارد کنید"/><span>تومان / ساعت</span></div>
        </Field>
        <button className="submit-button" type="submit">ثبت پارکینگ برای اجاره <Icon name="back" size={18}/></button>
        {submitted && <p className="success-message"><Icon name="check" size={18}/> اطلاعات پارکینگ برای ثبت آماده شد.</p>}
      </form>
    </main>
    {mapOpen && <div className="modal-backdrop" onClick={() => setMapOpen(false)}>
      <section className="map-modal" role="dialog" aria-modal="true" aria-labelledby="map-modal-title" onClick={e => e.stopPropagation()}>
        <div className="modal-heading"><div><h2 id="map-modal-title">انتخاب لوکیشن</h2><p>موقعیت پارکینگ را روی نقشه مشخص کنید</p></div><button type="button" className="modal-close" aria-label="بستن" onClick={() => setMapOpen(false)}><Icon name="close" size={20}/></button></div>
        <p className="map-hint">نقشه را حرکت دهید تا نشانگر روی موقعیت پارکینگ قرار بگیرد</p>
        <div className="map-frame">
          <MapPicker center={position} onCenterChange={setPosition} />
          <div className="fixed-map-pin" aria-hidden="true"><Icon name="pin" size={38}/><span/></div>
        </div>
        <button type="button" className="submit-button map-confirm" onClick={() => { setLocation(`موقعیت انتخاب شد (${position[0].toFixed(4)}، ${position[1].toFixed(4)})`); setMapOpen(false); }}>تأیید موقعیت <Icon name="check" size={18}/></button>
      </section>
    </div>}
    {timeTarget && <div className="modal-backdrop time-backdrop" onClick={() => setTimeTarget(null)}>
      <section className="time-modal" role="dialog" aria-modal="true" aria-labelledby="time-modal-title" onClick={e => e.stopPropagation()}>
        <div className="modal-heading"><div><h2 id="time-modal-title">انتخاب ساعت {timeTarget === 'start' ? 'شروع' : 'پایان'}</h2><p>ساعت را با دقت ۱۵ دقیقه تنظیم کنید</p></div><button type="button" className="modal-close" aria-label="بستن" onClick={() => setTimeTarget(null)}><Icon name="close" size={20}/></button></div>
        <div className="time-picker-controls"><label>دقیقه<select value={timeDraft.slice(3,5)} onChange={e => setTimeDraft(`${timeDraft.slice(0,2)}:${e.target.value}`)}>{['00','15','30','45'].map(minute=><option key={minute} value={minute}>{toPersianDigits(minute)}</option>)}</select></label><span className="time-colon">:</span><label>ساعت<select value={timeDraft.slice(0,2)} onChange={e => setTimeDraft(`${e.target.value}:${timeDraft.slice(3,5)}`)}>{Array.from({length:24},(_,i)=><option key={i} value={String(i).padStart(2,'0')}>{toPersianDigits(String(i).padStart(2,'0'))}</option>)}</select></label></div>
        <div className="time-preview">{toPersianDigits(timeDraft)}</div>
        <button type="button" className="submit-button" onClick={() => { setTimes(current => ({ ...current, [timeTarget]: timeDraft })); setTimeTarget(null); }}>اعمال ساعت <Icon name="check" size={18}/></button>
      </section>
    </div>}
    <BottomNav active="rent" />
  </>;
}

function currentPage() {
  const path = window.location.hash.slice(1).replace(/\/+$/, '');
  if (path === '/rent') return 'rent';
  if (path === '/app') return 'home';
  return 'landing';
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  useEffect(() => {
    const syncPage = () => setPage(currentPage());
    window.addEventListener('popstate', syncPage);
    return () => window.removeEventListener('popstate', syncPage);
  }, []);
  function navigate(nextPage) {
    const route = nextPage === 'rent' ? '/rent' : nextPage === 'home' ? '/app' : '/';
    window.history.pushState({}, '', `${import.meta.env.BASE_URL}#${route}`);
    setPage(nextPage);
  }
  useEffect(() => { document.title = page === 'landing' ? 'باپارکینگ | پارک کردن، به همین راحتی' : page === 'rent' ? 'اجاره پارکینگ | باپارکینگ' : 'باپارکینگ'; }, [page]);
  if (page === 'landing') return <LandingPage onOpenApp={() => navigate('home')} onRent={() => navigate('rent')} />;
  return <div className="app-shell">{page === 'home' ? <Home onRent={() => navigate('rent')} /> : <RentPage onBack={() => navigate('home')} />}</div>;
}
