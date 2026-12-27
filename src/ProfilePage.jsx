import { useEffect, useState } from 'react';
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon, CreditCardIcon, PencilSquareIcon, ShieldCheckIcon, TruckIcon, UserCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import './profile.css';

const initialProfile = { name: 'مریم احمدی', phone: '۰۹۱۲ ۳۴۵ ۶۷۸۹', email: 'maryam.ahmadi@email.com' };
const initialVehicles = [{ id: 1, title: 'خودروی من', digitsRight: '۲۱', letter: 'الف', digitsLeft: '۳۴۵', region: '۶۸', primary: true }];
const plateLetters = ['الف', 'ب', 'پ', 'ت', 'ث', 'ج', 'چ', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'ژ', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ک', 'گ', 'ل', 'م', 'ن', 'و', 'ه', 'ی'];

function IranPlate({ vehicle }) {
  return <div className="iran-plate" aria-label={`پلاک ${vehicle.digitsRight} ${vehicle.letter} ${vehicle.digitsLeft} ایران ${vehicle.region}`}>
    <span className="plate-country"><i /><b>IR<br />IRAN</b></span>
    <span className="plate-number plate-two">{vehicle.digitsRight || '••'}</span>
    <span className="plate-letter">{vehicle.letter || 'الف'}</span>
    <span className="plate-number plate-three">{vehicle.digitsLeft || '•••'}</span>
    <span className="plate-region"><small>ایران</small><b>{vehicle.region || '••'}</b></span>
  </div>;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const [editing, setEditing] = useState(false);
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [vehicleDraft, setVehicleDraft] = useState({ title: '', digitsRight: '', letter: 'الف', digitsLeft: '', region: '' });
  const [showLetters, setShowLetters] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!addingVehicle) return undefined;
    const closeOnEscape = event => { if (event.key === 'Escape') setAddingVehicle(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [addingVehicle]);

  function saveProfile(event) {
    event.preventDefault();
    setProfile(draft);
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  }

  function startEditing() {
    setDraft(profile);
    setEditing(true);
  }

  function addVehicle(event) {
    event.preventDefault();
    setVehicles([...vehicles, { ...vehicleDraft, id: Date.now(), title: vehicleDraft.title.trim() || 'خودرو', primary: vehicles.length === 0 }]);
    setVehicleDraft({ title: '', digitsRight: '', letter: 'الف', digitsLeft: '', region: '' });
    setAddingVehicle(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  }

  return <main className="profile-content">
    <section className="profile-card">
      <div className="profile-avatar"><UserCircleIcon /></div>
      <div className="profile-identity"><span className="profile-member">عضو باپارکینگ</span><h2>{profile.name}</h2><p>{profile.phone}</p></div>
      <button className="profile-edit" onClick={editing ? () => setEditing(false) : startEditing} aria-label={editing ? 'بستن ویرایش' : 'ویرایش پروفایل'}>
        {editing ? <ArrowLeftIcon /> : <PencilSquareIcon />}
      </button>
    </section>

    {saved && <p className="profile-saved"><CheckIcon /> تغییرات ذخیره شد</p>}

    {editing ? <form className="profile-edit-form" onSubmit={saveProfile}>
      <div className="profile-section-heading"><div><span>حساب کاربری</span><h3>ویرایش اطلاعات</h3></div></div>
      <label className="profile-input"><span>نام و نام خانوادگی</span><input value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} required /></label>
      <label className="profile-input"><span>شمارهٔ همراه</span><input value={draft.phone} onChange={event => setDraft({ ...draft, phone: event.target.value })} inputMode="tel" required /></label>
      <label className="profile-input"><span>ایمیل</span><input value={draft.email} onChange={event => setDraft({ ...draft, email: event.target.value })} type="email" dir="ltr" /></label>
      <button className="profile-save" type="submit"><CheckIcon /> ذخیرهٔ تغییرات</button>
    </form> : <>
      <section className="profile-details">
        <div className="profile-section-heading"><div><span>اطلاعات شخصی</span><h3>حساب کاربری</h3></div><button onClick={startEditing}>ویرایش</button></div>
        <div className="profile-info-row"><span className="profile-info-icon violet"><UserCircleIcon /></span><div><span>نام و نام خانوادگی</span><strong>{profile.name}</strong></div></div>
        <div className="profile-info-row"><span className="profile-info-icon blue"><CreditCardIcon /></span><div><span>شمارهٔ همراه</span><strong dir="ltr">{profile.phone}</strong></div></div>
        <div className="profile-info-row"><span className="profile-info-icon green"><ShieldCheckIcon /></span><div><span>ایمیل</span><strong dir="ltr">{profile.email}</strong></div></div>
      </section>

      <section className="profile-details profile-vehicle">
        <div className="profile-section-heading"><div><span>برای رزرو سریع‌تر</span><h3>خودروهای من</h3></div><button type="button" onClick={() => setAddingVehicle(true)}>+ افزودن خودرو</button></div>
        {vehicles.length ? vehicles.map(vehicle => <div className="vehicle-item" key={vehicle.id}><div className="vehicle-item-heading"><span className="profile-info-icon violet"><TruckIcon /></span><strong>{vehicle.title}</strong>{vehicle.primary && <span className="profile-default">خودروی اصلی</span>}</div><IranPlate vehicle={vehicle} /></div>) : <p className="profile-empty-vehicles">هنوز خودرویی ثبت نکرده‌اید.</p>}
      </section>

    </>}
    {addingVehicle && <div className="vehicle-modal-backdrop" onClick={() => setAddingVehicle(false)}>
      <section className="vehicle-modal" role="dialog" aria-modal="true" aria-labelledby="vehicle-modal-title" onClick={event => event.stopPropagation()}>
        <div className="vehicle-modal-heading"><div><span>خودروهای من</span><h2 id="vehicle-modal-title">افزودن خودرو</h2></div><button type="button" onClick={() => setAddingVehicle(false)} aria-label="بستن مدال"><XMarkIcon /></button></div>
        <form className="vehicle-add-form" onSubmit={addVehicle}>
          <label className="profile-input"><span>عنوان خودرو (اختیاری)</span><input value={vehicleDraft.title} onChange={event => setVehicleDraft({ ...vehicleDraft, title: event.target.value })} placeholder="مثلاً خودروی شخصی" /></label>
          <span className="plate-form-label">مشخصات پلاک</span>
          <div className="iran-plate-inputs" dir="ltr">
            <label><span>دو رقم</span><input value={vehicleDraft.digitsRight} onChange={event => setVehicleDraft({ ...vehicleDraft, digitsRight: event.target.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(0, 2) })} inputMode="numeric" minLength={2} maxLength={2} placeholder="۲۱" required /></label>
            <div className="plate-letter-picker"><span>حرف</span><button className="plate-letter-trigger" type="button" aria-expanded={showLetters} onClick={() => setShowLetters(!showLetters)}>{vehicleDraft.letter}<ChevronDownIcon aria-hidden="true" /></button></div>
            <label><span>سه رقم</span><input value={vehicleDraft.digitsLeft} onChange={event => setVehicleDraft({ ...vehicleDraft, digitsLeft: event.target.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(0, 3) })} inputMode="numeric" minLength={3} maxLength={3} placeholder="۳۴۵" required /></label>
            <label><span>کد ایران</span><input value={vehicleDraft.region} onChange={event => setVehicleDraft({ ...vehicleDraft, region: event.target.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(0, 2) })} inputMode="numeric" minLength={2} maxLength={2} placeholder="۶۸" required /></label>
          </div>
          {showLetters && <div className="plate-letter-grid" role="radiogroup" aria-label="انتخاب حرف پلاک">{plateLetters.map(letter => <button key={letter} type="button" role="radio" aria-checked={vehicleDraft.letter === letter} className={vehicleDraft.letter === letter ? 'chosen' : ''} onClick={() => { setVehicleDraft({ ...vehicleDraft, letter }); setShowLetters(false); }}>{letter}</button>)}</div>}
          <div className="iran-plate preview-plate"><span className="plate-country"><i /><b>IR<br />IRAN</b></span><span className="plate-number plate-two">{vehicleDraft.digitsRight || '••'}</span><span className="plate-letter">{vehicleDraft.letter}</span><span className="plate-number plate-three">{vehicleDraft.digitsLeft || '•••'}</span><span className="plate-region"><small>ایران</small><b>{vehicleDraft.region || '••'}</b></span></div>
          <button className="profile-save" type="submit"><CheckIcon /> ثبت خودرو</button>
        </form>
      </section>
    </div>}
  </main>;
}
