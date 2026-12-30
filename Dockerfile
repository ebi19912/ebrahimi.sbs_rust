# ---- Stage 1: Build Frontend (React + Vite + Tailwind) ----
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: Build Rust Release Binary ----
FROM rust:bookworm AS rust-builder
WORKDIR /app
COPY Cargo.toml Cargo.lock* ./
# Cache dependencies
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release || true
COPY src ./src
RUN touch src/main.rs && cargo build --release

# ---- Stage 3: Minimal Runtime + Typst CLI ----
FROM debian:bookworm-slim AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    xz-utils \
    fonts-liberation \
    fonts-dejavu \
    docker.io \
    fail2ban \
    ufw \
    && rm -rf /var/lib/apt/lists/*

# Install Typst CLI (single static binary for ultra-fast PDF generation)
ARG TYPST_VERSION=0.12.0
RUN curl -fsSL "https://github.com/typst/typst/releases/download/v${TYPST_VERSION}/typst-x86_64-unknown-linux-musl.tar.xz" \
    | tar -xJ -C /tmp \
    && mv /tmp/typst-x86_64-unknown-linux-musl/typst /usr/local/bin/typst \
    && rm -rf /tmp/typst-*

COPY --from=rust-builder /app/target/release/ebrahimi_website_rust /app/ebrahimi_website_rust
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist
COPY templates /app/templates
COPY static /app/static
COPY assets /app/assets
COPY typst /app/typst

RUN mkdir -p /app/instance /app/static/uploads /app/static/demos

ENV HOST=0.0.0.0
ENV PORT=5000
ENV RUST_LOG=ebrahimi_website_rust=info,tower_http=info

EXPOSE 5000
CMD ["/app/ebrahimi_website_rust"]
