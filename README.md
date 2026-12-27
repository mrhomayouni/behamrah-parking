# با پارکینگ

رابط فارسی باپارکینگ با React و Vite ساخته شده است. صفحهٔ اصلی یک لندینگ معرفی خدمات دارد؛ نمونهٔ رابط کاربری اپلیکیشن هم از مسیرهای جداگانه در دسترس است.

- `/#/` صفحهٔ معرفی باپارکینگ
- `/#/app` صفحهٔ خانهٔ اپلیکیشن
- `/#/rent` فرم ثبت پارکینگ برای اجاره
- `/#/history` سوابق پارک‌های کاربر

## انتشار در GitHub Pages

سایت به‌صورت خودکار از شاخهٔ `master` منتشر می‌شود. در تنظیمات مخزن، از بخش **Settings → Pages → Build and deployment**، گزینهٔ **GitHub Actions** را به‌عنوان منبع انتشار انتخاب کنید.

نشانی سایت: https://mrhomayouni.github.io/behamrah-parking/

## اجرا

```sh
pnpm install
pnpm dev
```

## ساخت production

```sh
pnpm build
pnpm preview
```

وابستگی‌ها شامل React، React DOM، Vite، فونت فارسی Estedad Variable، آیکون‌های Heroicons و Leaflet برای نقشه هستند.
