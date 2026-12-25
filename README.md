# Sovann Fashion POS និងប្រព័ន្ធបញ្ជាទិញ Facebook Live

កម្មវិធី frontend សម្រាប់ហាងសម្លៀកបំពាក់។ ទិន្នន័យជាគំរូ ហើយរក្សាទុកក្នុង `localStorage` របស់ browser។ មិនមាន backend, database ឬ Facebook API ពិតប្រាកដទេ។

## តម្រូវការ

- Node.js 20.19 ឬថ្មីជាងនេះ (Angular 21)
- npm 10 ឬថ្មីជាងនេះ

## ដំឡើង និងដំណើរការ

```bash
npm install
npm start
```

បើក `http://localhost:4200`។ Production build៖ `npm run build`។

## គណនីសាកល្បង

Demo accounts: `admin@demo.shop` (Admin), `cashier@demo.shop` (Cashier), `live@demo.shop` (Live Seller), `packer@demo.shop` (Packer)។ ពាក្យសម្ងាត់អាចទុកទទេ ឬប្រើ `demo123`។ Menu និង route ត្រូវបានកំណត់តាមតួនាទី។

## មុខងារ

- ផ្ទាំងសង្ខេប ការលក់ POS, ការបញ្ចុះតម្លៃ, គណនាប្រាក់អាប់ និងវិធីបង់ប្រាក់សាកល្បង
- Live order parser ទទួល `A01 M 2`, `A01 black L` និងលេខខ្មែរ ដូចជា `A01 M ២`
- កក់ស្តុក និង manual review សម្រាប់មតិយោបល់មិនច្បាស់
- ផលិតផល, inventory, customers/blacklist, orders, delivery និង reports
- ប្ដូរ USD/KHR និងអត្រាប្តូរ, ប៊ូតុង reset នៅ Settings

## ប្ដូរទៅ API ពិត

`src/app/models.ts` កំណត់ model សម្រាប់ Product, Customer, Order, LiveSession, Movement និង review។ `DemoStore` មាន method Observable ជាមួយ delay និង signal សម្រាប់ស្ថានភាព UI។ អាចប្ដូរ implementation ក្នុង `src/app/demo.store.ts` ទៅ `HttpClient` service ដែលហៅ REST API ដោយរក្សា types និង method signatures ដដែល។ Component មិនគួរហៅ `localStorage` ឬ `HttpClient` ដោយផ្ទាល់ទេ។

ទិន្នន័យសាកល្បងមានផលិតផល ៣០, អតិថិជន ២០, order ៥០ និង live session ៣។ រូបភាព placeholder ជា SVG ក្នុង `public/assets/products`។
