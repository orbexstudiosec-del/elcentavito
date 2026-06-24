# El Centavito 🪙

Plataforma de juego de cartas multijugador en tiempo real.

## Stack
- **Backend**: NestJS + Socket.io + PostgreSQL + TypeORM
- **Frontend**: Next.js 14 + Tailwind CSS + Zustand
- **Auth**: JWT
- **Infra**: Docker Compose

## Inicio rápido (desarrollo)

```bash
# 1. Clonar y configurar variables de entorno
cp .env.example .env
# Edita .env con tus valores

# 2. Levantar con Docker Compose
docker compose up -d

# La app estará en:
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

## Desarrollo local (sin Docker)

### Backend
```bash
cd backend
npm install
# Asegúrate de tener PostgreSQL corriendo localmente
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/elcentavito \
JWT_SECRET=mysecret \
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:3001 \
NEXT_PUBLIC_WS_URL=http://localhost:3001 \
npm run dev
```

## Deploy en Hetzner VPS

```bash
# En el servidor
git clone <repo> && cd elcentavito
cp .env.example .env
# Editar .env con valores de producción (JWT_SECRET fuerte, contraseñas reales)
nano .env

docker compose up -d --build
```

### Nginx (recomendado para producción)
```nginx
server {
    server_name elcentavito.com www.elcentavito.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }

    location /socket.io/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    location /api/ {
        proxy_pass http://localhost:3001/;
        proxy_set_header Host $host;
    }

    location /uploads/ {
        proxy_pass http://localhost:3001/uploads/;
    }
}
```

## Crear primer admin

Registra un usuario normalmente, luego en la base de datos:
```sql
UPDATE users SET role = 'admin' WHERE email = 'tu@email.com';
```

## Reglas del juego

- Baraja de 40 cartas (sin 9s, Js, As)
- Valores: 2-8 normales · 10=10 · Q=11 · K=12
- Cada jugador aporta la apuesta mínima al pozo
- Se lanzan dados para decidir quién empieza
- En cada turno: lanza 2 dados
  - Suma = 9 → paga multa $0.01 al pozo
  - Tiene carta con ese valor → la pone en la mesa
  - No tiene → pierde turno
- Gana el primero en quedarse sin cartas

## Variables de entorno

| Variable | Descripción | Default |
|---|---|---|
| `DB_NAME` | Nombre base de datos | `elcentavito` |
| `DB_USER` | Usuario PostgreSQL | `postgres` |
| `DB_PASSWORD` | Contraseña PostgreSQL | `postgres` |
| `JWT_SECRET` | Clave secreta JWT | ⚠️ Cambiar |
| `JWT_EXPIRES_IN` | Expiración token | `7d` |
| `WITHDRAWAL_COMMISSION` | Comisión retiros | `0.10` (10%) |
| `FRONTEND_URL` | URL del frontend | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | URL API backend | `http://localhost:3001` |
| `NEXT_PUBLIC_WS_URL` | URL WebSocket | `http://localhost:3001` |
