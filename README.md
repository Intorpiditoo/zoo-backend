# Zoo Backend

API REST per gestire uno zoo: animali, recinti, custodi e adozioni, con login a token JWT.
È scritta in TypeScript con Express e Prisma, gira in Docker e si pubblica da sola con una
pipeline CI/CD che separa staging e produzione.

## Il mio lavoro

Il progetto è nato nei moduli di Backend e DevOps dell'ITS, da un percorso guidato del
docente: le guide nella cartella [`README/`](README/) e in [`00-INIZIA-DA-QUI.md`](00-INIZIA-DA-QUI.md)
sono il materiale di partenza. Le prime versioni erano due repository separati, Pluto
(Express) e Pluto_V2 (TypeScript e Prisma), poi confluiti qui.

Tra giugno e luglio 2026 ho scritto i 63 commit di questo repository:

- **Progettazione:** architettura a livelli (route, controller, service, repository) secondo
  i principi SOLID, con le adozioni degli animali e i custodi con ricerca per nome e turno.
- **TypeScript:** conversione da JavaScript e tipizzazione di modelli e servizi.
- **Database:** schema Prisma con 5 tabelle, 8 migrazioni e un seed con dati di esempio.
- **Sicurezza:** login con JWT (scadenza 15 minuti, controlli su issuer, audience e id del
  token), refresh token, password salvate con bcrypt.
- **Docker:** immagine con health check; all'avvio applica le migrazioni e carica il seed.
- **CI/CD:** pipeline Gitea Actions che costruisce l'immagine, la versiona, la pubblica su due
  registry e fa il deploy su staging o produzione in base al branch.
- **Osservabilità:** log strutturati con pino e metriche Prometheus.

## Tecnologie

Node.js, Express, TypeScript, Prisma, SQLite, JWT, bcrypt, Docker, Gitea Actions,
Docker Hub, Render, pino, Prometheus.

## Avvio in locale

Serve Node.js 20 o più recente.

```bash
npm install
cp .env.example .env        # poi imposta JWT_SECRET nel file .env
npm run migrate             # crea il database SQLite in prisma/dev.db
npm run seed                # carica i dati di esempio
npm run dev                 # avvia l'API su http://localhost:3000
```

Il seed crea due utenti di prova: `admin` / `admin123` (ruolo admin) e `user` / `user123`.
Sono credenziali dimostrative, da non usare fuori dal computer di sviluppo.

## Avvio con Docker

```bash
docker build -t zoo-backend .
docker run -p 3000:3000 \
  -e DATABASE_URL=file:/app/prisma/dev.db \
  -e JWT_SECRET=una-stringa-lunga-e-casuale \
  zoo-backend
```

L'immagine parte con `NODE_ENV=production`: in questa modalità le rotte `/api/animals` sono
disattivate da un feature flag. Per provarle usa l'avvio in locale.

Il file `docker-compose.yml` è quello usato nello stack del corso e richiede la rete Docker
`gitea-net`.

## Come provarla

1. Fai il login e copia l'`accessToken` dalla risposta:

   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}'
   ```

2. Usa il token nelle altre chiamate:

   ```bash
   curl http://localhost:3000/api/keepers -H "Authorization: Bearer <accessToken>"
   ```

## Endpoint

Tutte le rotte sotto `/api`, tranne quelle di login, richiedono l'header
`Authorization: Bearer <token>`.

| Risorsa | Rotte |
| --- | --- |
| Autenticazione | `POST /api/auth/login`, `POST /api/auth/refresh` |
| Animali | `GET /api/animals`, `GET /api/animals/:id`, `GET /api/animals/:id/razione`, `POST`, `PUT /:id`, `DELETE /:id` |
| Recinti | `GET /api/enclosures`, `GET /api/enclosures/:id`, `GET /api/enclosures/name/:name`, `POST`, `PUT /:id`, `DELETE /:id` |
| Custodi | `GET /api/keepers`, `GET /api/keepers/:id`, `GET /api/keepers/name/:name`, `GET /api/keepers/shift/:shift`, `POST`, `PUT /:id`, `DELETE /:id` |
| Adozioni | `GET /api/adoptions`, `GET /api/adoptions/:id`, `POST /api/adoptions` |
| Servizio | `GET /health` (stato e ambiente), `GET /metrics` (metriche Prometheus) |

## Database

Lo schema è in [`prisma/schema.prisma`](prisma/schema.prisma):

- **Enclosure** (recinto) 1 → N **Animal**: se un recinto viene cancellato, i suoi animali
  restano senza recinto.
- **Keeper** (custode) 1 → N **Animal**: stessa regola se si cancella un custode.
- **Animal** 1 → N **Adoption**: se un animale viene cancellato, si cancellano anche le sue
  adozioni.
- **User**: utenti per il login, con username unico, ruolo e refresh token.

Ogni modifica allo schema è una migrazione in [`prisma/migrations`](prisma/migrations).

## Pipeline CI/CD

La pipeline è in [`.gitea/workflows/deploy.yml`](.gitea/workflows/deploy.yml) e girava sul
server Gitea del corso. Su GitHub non parte, perché GitHub legge solo `.github/workflows`.

A ogni push su `main` (produzione) o `develop` (staging):

1. costruisce l'immagine Docker per `linux/amd64`;
2. la etichetta con la versione, la versione più lo SHA corto del commit, e `latest`;
3. la pubblica sul registry di Gitea e su Docker Hub;
4. avvia il deploy su Render e, dopo l'avvio, controlla `/health`;
5. aggiorna il `docker-compose.yml` dello stack locale dell'ambiente giusto.

Le credenziali (Docker Hub, registry, hook di Render) sono nei secret del repository e non
nel codice.

## Struttura

```
src/
  routes/         URL e middleware di ogni risorsa
  controllers/    lettura della richiesta HTTP e risposta
  services/       regole di business (adozioni, diete, login)
  repositories/   accesso al database con Prisma
  models/         classi del dominio
  middleware/     autenticazione, errori, feature flag
  app.ts          composizione di tutte le dipendenze
  server.ts       avvio e chiusura ordinata del server
prisma/           schema, migrazioni e seed
```

## Possibili miglioramenti

- `GET /api/animals/adults` è registrata dopo `GET /api/animals/:id`, quindi Express la
  tratta come un id e non la raggiunge mai: va spostata prima.
- Aggiungere test automatici e portare la pipeline su GitHub Actions.
