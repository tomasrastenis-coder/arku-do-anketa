# ARKU D&O anketa (BUNDA)

Vieno puslapio lietuviška anketa ARKU kredito unijos vadovaujančių asmenų civilinės atsakomybės draudimui.

- `/` – kliento anketa
- `/atsakymai` – pateiktų atsakymų peržiūra
- `GET /api/submissions` – atsakymų JSON

Duomenys saugomi Postgres (paskelbtoje programėlėje) arba vietinėje PGlite duomenų bazėje. El. pašto pranešimas siunčiamas, kai nustatyti `RESEND_API_KEY` ir `RESEND_FROM`, arba SMTP kintamieji. Webhook siunčia tik pranešimą apie naują anketą, kai nustatyti `WEBHOOK_URL` ir `WEBHOOK_SECRET`. Pilną įrašą galima gauti per `GET /api/submissions/[id]` su `Authorization: Bearer` ir `SUBMISSIONS_API_TOKEN`.

Į git nedėkite `.env`, `data/`, `.pglite/` ir tikrų klientų atsakymų.
