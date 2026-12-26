# ភ្ជាប់ Facebook Live ទៅ POS

## តម្រូវការ

- Node.js ដែលគាំទ្រ `--env-file` (Node.js 20.6 ឡើងទៅ)
- Meta Developer App ដែលបានបន្ថែម Graph API
- Page access token ដែលមានសិទ្ធិអាន Page និង comment
- លេខ Live video ID ពី URL របស់ Live video

## កំណត់ token នៅលើ server

1. បង្កើត Meta Developer App ហើយបន្ថែម Facebook Login និង Graph API។
2. សម្រាប់ Page របស់អ្នក ស្នើសុំ `pages_show_list`, `pages_read_engagement` និង `pages_read_user_content`។ ការប្រើក្រៅ App Roles អាចត្រូវការសិទ្ធិ Advanced Access និង App Review ពី Meta។
3. ប្រើ Graph API Explorer ដើម្បីជ្រើស App និងយក **Page access token** របស់ Page ដែលអ្នកគ្រប់គ្រង។ កុំដាក់ token ក្នុង Angular ឬផ្ញើវាតាម chat។
4. ចម្លង `.env.facebook.example` ទៅ `.env.facebook` រួចដាក់ token ក្នុង `FACEBOOK_PAGE_ACCESS_TOKEN`។ ឯកសារនេះត្រូវបាន ignore ដោយ Git។
5. បើក terminal មួយក្នុង project ហើយរត់ `npm run start:facebook-api`។
6. បើក terminal មួយទៀត ហើយរត់ `npm start`។
7. ចូល Live orders ហើយដាក់ numeric Live video ID ដែលមាននៅ URL របស់ Facebook Live រួចចុច **Connect comments**។ ប្រព័ន្ធនឹងស្នើ comments រៀងរាល់ 4 វិនាទី។

## របៀបរក Live video ID

បើ URL មានទម្រង់ `https://www.facebook.com/watch/live/?v=123456789012345` នោះ ID គឺ `123456789012345`។ ប្រើតែ ID ជាលេខក្នុង POS។

មតិយោបល់ចូលក្នុង Live orders ហើយចុច **Create order** លើ comment ដើម្បីឲ្យ parser និងការកក់ស្តុកដំណើរការ។ Comment ដែលដូចគ្នាត្រូវបានគ្រប់គ្រងដោយ duplicate guard ដែលមានក្នុង POS។

## សុវត្ថិភាព និងកំណត់ចំណាំ

- Facebook access token ត្រូវបានប្រើតែនៅក្នុង Node server ហើយមិនត្រូវបានផ្ញើទៅ browser។
- API service នេះសម្រាប់ local development។ មុន deploy ត្រូវដាក់ server ក្រោយ HTTPS, កំណត់ origin ពិតក្នុង `FACEBOOK_WEB_ORIGIN`, បន្ថែម authentication/rate limiting និងគ្រប់គ្រង token ក្នុង secret manager។
- Facebook Graph API អាចបដិសេធការអាន comments ប្រសិនបើ token, Page role ឬ App permissions មិនត្រឹមត្រូវ។ អាន error ដែលបង្ហាញក្នុង Live panel ហើយពិនិត្យ App Review/permissions នៅ Meta Developer Dashboard។
