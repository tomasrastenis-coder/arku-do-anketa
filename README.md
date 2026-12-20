# ARKU D&O anketa (BUNDA)

Vieno puslapio lietuviška anketa ARKU kredito unijos vadovaujančių asmenų civilinės atsakomybės draudimui.

- `/` – kliento anketa
- `/atsakymai` – pateiktų atsakymų peržiūra, apsaugota administratoriaus raktu
- `GET /api/submissions` – atsakymų JSON, tik su administratoriaus raktu

Duomenys saugomi Postgres (paskelbtoje programėlėje) arba vietinėje PGlite duomenų bazėje. Webhook siunčia tik pranešimą apie naują anketą, kai nustatyti `WEBHOOK_URL` ir `WEBHOOK_SECRET`. Pateiktas anketas galima peržiūrėti `/atsakymai` prisijungus administratoriaus raktu arba gauti per `GET /api/submissions` ir `GET /api/submissions/[id]` su `Authorization: Bearer` ir `SUBMISSIONS_API_TOKEN`.

Į git nedėkite `.env`, `data/`, `.pglite/` ir tikrų klientų atsakymų.
