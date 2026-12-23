# ebrahimi.sbs — Rust Rewrite (Axum + SQLite FTS5 + MiniJinja + Typst)

Complete Rust rewrite of [ebrahimi.sbs](https://ebrahimi.sbs), engineered for minimal memory footprint (~20–40 MB RAM vs ~755 MiB Python/Gunicorn), tiny Docker image (~70 MB vs ~3.73 GB with PyTorch/CUDA), and effortless migration to a new server.

## Architecture Decisions

| Layer | Legacy (Python) | New (Rust) |
|---|---|---|
| **Web Framework** | Flask + Gunicorn | **Axum 0.7 + Tokio** |
| **Database** | SQLAlchemy + SQLite | **SQLx + SQLite (100% schema-compatible with existing `database.db`)** |
| **Frontend** | React 19 + Vite + Tailwind 4 | Kept as-is (`frontend/dist`), served directly by Axum |
| **Admin / Blog Templates** | Jinja2 | **MiniJinja** (with Flask-compatible `url_for()` helper) |
| **RAG / AI Knowledge** | PyTorch + LangChain + ChromaDB | **SQLite FTS5 + BM25** (zero extra RAM, instant indexing) |
| **PDF Resume / Cover Letter** | `xhtml2pdf` | **Typst** (`typst/` templates, ultra-fast Rust PDF engine) |
| **Server Metrics** | `psutil` | **`sysinfo`** |
| **Auth** | Flask-Login + bcrypt | **HMAC-signed HttpOnly cookies + bcrypt + math CAPTCHA** |

## Quick Start (Local)

```bash
cp .env.example .env
cargo run
```

Open `http://127.0.0.1:5000` (portfolio) or `http://127.0.0.1:5000/login` (default seed admin: `admin` / `123` — change immediately in production!).

## Build Frontend

```bash
cd frontend
npm install
npm run build
```

## Deploy to a New Server with Docker

```bash
cp .env.example .env
# Edit .env with a strong SESSION_SECRET and your OPENROUTER_API_KEY
# Copy existing database.db into ./instance/database.db
# Copy existing static/uploads and static/demos
# Place Cloudflare Origin CA cert/key in ./certs/cert.pem and ./certs/key.pem
docker compose up -d --build
```

## Migrating Existing Data from `ebrahimi.sbs`

1. Take a hot consistent SQLite backup on the old server:
   ```python
   import sqlite3
   s = sqlite3.connect('/var/www/ebrahimi_website/instance/database.db')
   d = sqlite3.connect('/tmp/database_clean_migration.db')
   s.backup(d)
   d.close(); s.close()
   ```
2. Transfer `database_clean_migration.db` → `./instance/database.db` on the new server.
3. Transfer `static/uploads/` and `static/demos/`.
4. Start the container — schema auto-migration and FTS5 indexing run automatically at boot!
