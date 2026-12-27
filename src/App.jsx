import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, BuildingOffice2Icon, CheckIcon, ClockIcon, CreditCardIcon, HomeIcon, MapPinIcon, PlusIcon, ReceiptPercentIcon, SparklesIcon, TruckIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline';
import LandingPage from './LandingPage.jsx';
import * as L from 'leaflet';
import RentPage from './RentPage.jsx';
import FindPage from './FindPage.jsx';
import HistoryPage from './HistoryPage.jsx';
import ProfilePage from './ProfilePage.jsx';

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

function Header({ title, subtitle, compact = false, onAction }) {
  return <header className={`app-header ${compact ? 'compact' : ''}`}>
    <div className="header-topline">
      <img className="brand-logo" src={`${import.meta.env.BASE_URL}brand-logo-v3.png`} alt="با پارکینگ" />
      <span className="header-tag"><SparklesIcon aria-hidden="true"/> توقفی ساده‌تر</span>
    </div>
    {compact && <button className="header-action" aria-label="بازگشت به خانه" onClick={onAction}><Icon name="back" /></button>}
    <div className="header-copy">
      <span className="header-greeting"><i/> {compact ? 'فضای شخصی شما' : 'شروع یک توقف بهتر'}</span>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  </header>;
}

function BottomNav({ active = 'home', onHome, onHistory, onProfile }) {
  return <nav className="bottom-nav" aria-label="ناوبری اصلی">
    <button className={active === 'home' ? 'selected' : ''} onClick={onHome} aria-label="خانه"><Icon name="home"/><span>خانه</span></button>
    <button className={active === 'history' ? 'selected' : ''} onClick={onHistory} aria-label="سوابق پارک"><Icon name="receipt"/><span>سوابق</span></button>
    <button><Icon name="card"/><span>پرداخت</span></button>
    <button className={active === 'profile' ? 'selected' : ''} onClick={onProfile} aria-label="پروفایل"><Icon name="user"/><span>پروفایل</span></button>
    <div className="home-indicator" />
  </nav>;
}

function Home({ onRent, onFind, onHistory, onProfile }) {
  return <>
    <Header title="سلام، خوش آمدید" subtitle="برای شروع، یکی از خدمات را انتخاب کنید" />
    <main className="home-content">
      <div className="section-title"><h2>چه کاری می‌خواهید انجام دهید؟</h2><p>خدمت موردنظرتان را انتخاب کنید</p></div>
      <button className="curb-card">
        <span className="curb-icon"><Icon name="car" size={30}/></span>
        <span className="eyebrow">پارک در خیابان</span><strong>پارک حاشیه‌ای</strong><span className="card-sub">جای پارک را پیدا و رزرو کنید</span>
        <span className="pill">انتخاب محدوده <Icon name="arrow" size={15}/></span>
      </button>
      <button className="bill-card" onClick={onHistory} aria-label="مشاهدهٔ سوابق پارک">
        <div className="bill-row"><strong>هزینهٔ پارک‌ها:</strong><b>۳٬۸۵۶٬۰۰۰ ریال</b></div>
        <span className="pay-button">مشاهدهٔ سوابق <Icon name="back" size={17}/></span>
      </button>
      <div className="market-grid">
        <button className="market-card rent" onClick={onRent}>
          <span className="market-icon"><Icon name="garage" size={25}/></span><strong>اجاره پارکینگ</strong><span>پارکینگ خانه‌تان را<br/>به دیگران اجاره دهید</span><Icon className="market-arrow" name="arrow" size={17}/>
        </button>
        <button className="market-card find" onClick={onFind}>
          <span className="market-icon"><Icon name="car" size={25}/></span><strong>پارک در خانه</strong><span>جای پارک نزدیکتان<br/>را پیدا و رزرو کنید</span><Icon className="market-arrow" name="arrow" size={17}/>
        </button>
      </div>
    </main>
    <BottomNav onHome={() => {}} onHistory={onHistory} onProfile={onProfile} />
  </>;
}

function Field({ label, children, className = '' }) {
  return <label className={`field ${className}`}><span className="field-label">{label}</span>{children}</label>;
}

function currentPage() {
  const path = window.location.hash.slice(1).replace(/\/+$/, '');
  if (path === '/rent') return 'rent';
  if (path === '/find') return 'find';
  if (path === '/history') return 'history';
  if (path === '/profile') return 'profile';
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
    const route = nextPage === 'rent' ? '/rent' : nextPage === 'find' ? '/find' : nextPage === 'history' ? '/history' : nextPage === 'profile' ? '/profile' : nextPage === 'home' ? '/app' : '/';
    window.history.pushState({}, '', `${import.meta.env.BASE_URL}#${route}`);
    setPage(nextPage);
  }
  useEffect(() => { document.title = page === 'landing' ? 'باپارکینگ | پارک کردن، به همین راحتی' : page === 'rent' ? 'اجاره پارکینگ | باپارکینگ' : page === 'find' ? 'پیدا کردن پارکینگ | باپارکینگ' : page === 'history' ? 'سوابق پارک | باپارکینگ' : page === 'profile' ? 'پروفایل | باپارکینگ' : 'باپارکینگ'; }, [page]);
  if (page === 'landing') return <LandingPage onOpenApp={() => navigate('home')} onRent={() => navigate('rent')} />;
  return <div className="app-shell">{page === 'home' ? <Home onRent={() => navigate('rent')} onFind={() => navigate('find')} onHistory={() => navigate('history')} onProfile={() => navigate('profile')} /> : page === 'rent' ? <RentPage onBack={() => navigate('home')} /> : page === 'find' ? <FindPage onBack={() => navigate('home')} /> : page === 'history' ? <><Header compact title="سوابق پارک" subtitle="رزروها و جزئیات پارک‌های شما" onAction={() => navigate('home')} /><HistoryPage /><BottomNav active="history" onHome={() => navigate('home')} onHistory={() => navigate('history')} onProfile={() => navigate('profile')} /></> : <><Header compact title="پروفایل من" subtitle="اطلاعات حساب و خودروهای شما" onAction={() => navigate('home')} /><ProfilePage /><BottomNav active="profile" onHome={() => navigate('home')} onHistory={() => navigate('history')} onProfile={() => navigate('profile')} /></>}</div>;
}
