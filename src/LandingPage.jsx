import { ArrowDownIcon, ArrowLeftIcon, ArrowUpLeftIcon, BuildingOffice2Icon, CheckBadgeIcon, ClockIcon, HomeIcon, MapPinIcon, ShieldCheckIcon, SparklesIcon, TruckIcon } from '@heroicons/react/24/outline';

export default function LandingPage({ onOpenApp, onRent }) {
  const baseUrl = import.meta.env.BASE_URL;
  return <div className="landing" dir="rtl">
    <nav className="landing-nav">
      <a className="landing-brand" href={baseUrl} aria-label="باپارکینگ، صفحهٔ اصلی"><img src={`${baseUrl}brand-logo.png`} alt=""/><span>با<span>پارکینگ</span></span></a>
      <div className="landing-links"><a href="#services">خدمات ما</a><a href="#how">چطور کار می‌کند؟</a><a href="#owners">برای مالکان</a></div>
      <button className="nav-cta" onClick={onOpenApp}>ورود به برنامه <ArrowLeftIcon/></button>
    </nav>

    <main>
      <section className="landing-hero">
        <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
        <div className="hero-copy">
          <div className="hero-badge"><SparklesIcon/> شهر، جای پارک بیشتری دارد</div>
          <h1>پارک کردن،<br/><span>به همین راحتی.</span></h1>
          <p>جای پارک پیدا کن، با خیال راحت رزرو کن؛ یا پارکینگ خالی‌ات را به یک فرصت خوب تبدیل کن.</p>
          <div className="hero-actions"><button className="primary-cta" onClick={onOpenApp}>شروع تجربهٔ باپارکینگ <ArrowLeftIcon/></button><a className="text-cta" href="#how">بیشتر آشنا شو <ArrowDownIcon/></a></div>
          <div className="hero-proof"><div className="proof-avatars"><span>م</span><span>ع</span><span>ن</span></div><div><strong>یک راه هوشمند برای شهر شلوغ</strong><small>پیدا کردن جا، بدون دور زدن‌های بی‌پایان</small></div></div>
        </div>
        <div className="hero-art" aria-label="پیش‌نمایش تجربهٔ پیدا کردن پارکینگ">
          <div className="art-glow"/><div className="floating-label label-top"><span className="live-dot"/> جای پارک پیدا شد <b>همین نزدیکی</b></div>
          <div className="phone-mock"><div className="phone-notch"/><div className="phone-screen"><div className="mock-top"><span>سلام، خوش آمدید</span><span className="mock-avatar">ب</span></div><div className="mock-map"><div className="map-road road-a"/><div className="map-road road-b"/><div className="map-road road-c"/><div className="map-block block-a"/><div className="map-block block-b"/><div className="map-block block-c"/><div className="mock-pin pin-a"><MapPinIcon/></div><div className="mock-pin pin-b"><MapPinIcon/></div><div className="mock-center"><span/></div><div className="map-tag">محدودهٔ شما</div></div><div className="mock-result"><div className="result-icon"><BuildingOffice2Icon/></div><div><b>پارکینگ آفتاب</b><span><MapPinIcon/> ۳ دقیقه پیاده‌روی</span></div><strong>۲۵<span>هزار / ساعت</span></strong></div><div className="mock-result second-result"><div className="result-icon green"><HomeIcon/></div><div><b>پارکینگ خانه</b><span><CheckBadgeIcon/> رزرو آسان</span></div><strong>۳۲<span>هزار / ساعت</span></strong></div><div className="mock-bottom"><span/><span/><span/></div></div></div>
          <div className="floating-label label-bottom"><div className="float-icon"><ShieldCheckIcon/></div><div><b>با خیال راحت</b><span>انتخاب آگاهانه، رزرو ساده</span></div></div>
          <div className="art-sparkle sparkle-a">✳</div><div className="art-sparkle sparkle-b">✦</div>
        </div>
        <a className="scroll-cue" href="#services"><span/>اسکرول کن و کشف کن</a>
      </section>

      <section className="trust-strip"><div><span className="trust-icon"><MapPinIcon/></span><b>نزدیک‌تر به مقصد</b><small>جای پارک در محدودهٔ خودت</small></div><i/><div><span className="trust-icon"><ClockIcon/></span><b>کمتر در مسیر</b><small>وقتت را برای دور زدن نگذار</small></div><i/><div><span className="trust-icon"><ShieldCheckIcon/></span><b>رزرو مطمئن</b><small>شفاف و ساده از شروع تا پایان</small></div></section>

      <section id="services" className="services-section">
        <div className="section-heading"><span>یک اپلیکیشن، چند راه حل</span><h2>برای هر توقفی،<br/><em>یک جای درست.</em></h2><p>از خیابان تا پارکینگ خانه؛ راه ساده‌تر پارک کردن را انتخاب کن.</p></div>
        <div className="service-cards">
          <article className="service-card street-card"><div className="service-topline"><span>۰۱ / پارک در شهر</span><span className="service-icon"><TruckIcon/></span></div><div className="service-illustration street-illustration"><div className="sun-dot"/><div className="street-building building-one"/><div className="street-building building-two"/><div className="street-building building-three"/><div className="street-line"/><div className="street-car"><TruckIcon/></div><div className="street-pin"><MapPinIcon/></div></div><h3>پارک حاشیه‌ای</h3><p>محدودهٔ مناسب را پیدا کن و برای رسیدن به مقصد، مسیرت را بهتر برنامه‌ریزی کن.</p><button onClick={onOpenApp}>پیدا کردن جای پارک <ArrowLeftIcon/></button></article>
          <article className="service-card home-card"><div className="service-topline"><span>۰۲ / پارک در خانه</span><span className="service-icon"><HomeIcon/></span></div><div className="service-illustration home-illustration"><div className="home-window window-one"/><div className="home-window window-two"/><div className="home-roof"/><div className="home-house"><div className="garage-door"><span/><span/><span/></div></div><div className="home-plant plant-one">✳</div><div className="home-plant plant-two">✳</div><div className="home-label"><MapPinIcon/> جای پارک خالی</div></div><h3>پارک در خانه</h3><p>پارکینگ‌های اطرافت را ببین، گزینهٔ مناسب را انتخاب کن و با خیال آسوده پارک کن.</p><button onClick={onOpenApp}>دیدن پارکینگ‌ها <ArrowLeftIcon/></button></article>
          <article className="service-card rent-card" id="owners"><div className="service-topline"><span>۰۳ / درآمد از فضای خالی</span><span className="service-icon"><BuildingOffice2Icon/></span></div><div className="service-illustration rent-illustration"><div className="rent-sun">✦</div><div className="rent-coin coin-one">ریال</div><div className="rent-coin coin-two">+</div><div className="rent-garage"><div className="garage-roof"/><div className="garage-body"><div className="garage-shutter"/><div className="garage-car"><TruckIcon/></div></div></div><div className="rent-spark">✳</div></div><h3>اجارهٔ پارکینگ</h3><p>پارکینگ خالی‌ات را معرفی کن، ساعت و قیمت را مشخص کن و از فضای بلااستفاده درآمد بساز.</p><button onClick={onRent}>ثبت پارکینگ من <ArrowLeftIcon/></button></article>
        </div>
      </section>

      <section id="how" className="how-section"><div className="how-intro"><span>شروعش ساده است</span><h2>سه قدم تا<br/>یک توقف بهتر.</h2><p>باپارکینگ کمک می‌کند به‌جای گشتن، زودتر به مقصدت برسی.</p><button onClick={onOpenApp}>بزن بریم <ArrowLeftIcon/></button></div><div className="steps"><div className="step"><span className="step-num">۱</span><div className="step-icon"><MapPinIcon/></div><h3>محدوده را انتخاب کن</h3><p>نزدیک مقصد یا مسیرت را مشخص کن.</p></div><div className="step-connector">←</div><div className="step"><span className="step-num">۲</span><div className="step-icon"><SparklesIcon/></div><h3>گزینه‌ها را ببین</h3><p>پارکینگ مناسب را با اطلاعات روشن پیدا کن.</p></div><div className="step-connector">←</div><div className="step"><span className="step-num">۳</span><div className="step-icon"><CheckBadgeIcon/></div><h3>با خیال راحت پارک کن</h3><p>انتخابت را انجام بده و به کارت برس.</p></div></div></section>

      <section className="closing-cta"><div className="closing-orb orb-left"/><div className="closing-orb orb-right"/><div className="closing-content"><span><SparklesIcon/> شهر جای بهتری برای توقف می‌شود</span><h2>جای پارک بعدی‌ات،<br/>شاید همین نزدیکی باشد.</h2><p>باپارکینگ را باز کن و راه ساده‌تر را تجربه کن.</p><button onClick={onOpenApp}>شروع کن <ArrowLeftIcon/></button></div><div className="closing-road"><div className="closing-car"><TruckIcon/></div><span className="road-dash"/></div></section>
    </main>
    <footer className="landing-footer"><a className="landing-brand" href={baseUrl}><img src={`${baseUrl}brand-logo.png`} alt=""/><span>با<span>پارکینگ</span></span></a><span>یک توقف بهتر، برای شهری روان‌تر.</span><div><a href="#services">خدمات</a><a href="#how">راهنما</a><button onClick={onOpenApp}>ورود به برنامه <ArrowUpLeftIcon/></button></div><small>© باپارکینگ</small></footer>
  </div>;
}
