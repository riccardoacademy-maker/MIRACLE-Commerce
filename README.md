# Miracle AI Work

SaaS web con area clienti e pannello amministratore.

Funzioni:
- login e sessioni protette;
- creazione, disattivazione, reset password e limiti mensili;
- ChatGPT, Claude, Auto e Confronta;
- analisi PDF, DOCX, TXT, CSV, XLS/XLSX;
- generatore email;
- generatore PowerPoint;
- workflow AI multi-step.

Variabili ambiente richieste:
DATABASE_URL
APP_SECRET
ADMIN_EMAIL
ADMIN_PASSWORD
OPENAI_API_KEY (opzionale se usi solo Claude)
OPENAI_MODEL
ANTHROPIC_API_KEY (opzionale se usi solo OpenAI)
ANTHROPIC_MODEL

Usa PostgreSQL per DATABASE_URL. Le tabelle applicative vengono create automaticamente.
Le chiavi AI restano lato server e non vengono mostrate ai clienti.
