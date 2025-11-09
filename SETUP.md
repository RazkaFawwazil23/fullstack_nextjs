# Event Booking Platform - Setup Instructions

## 1. Setup PostgreSQL Database

### Install PostgreSQL 17:
```powershell
winget install -e --id PostgreSQL.PostgreSQL.17
```

### Buat database dan user:
```powershell
# Set path ke psql (sesuaikan dengan versi yang terinstall)
$PSQL = "C:\Program Files\PostgreSQL\17\bin\psql.exe"

# Buat database
& $PSQL -U postgres -h localhost -c "CREATE DATABASE belajar_next;"

# Buat user aplikasi
& $PSQL -U postgres -h localhost -c "CREATE USER belajar_user WITH PASSWORD 'password123';"

# Grant privileges
& $PSQL -U postgres -h localhost -d belajar_next -c "GRANT ALL PRIVILEGES ON DATABASE belajar_next TO belajar_user;"

# PostgreSQL 15+ memerlukan grant schema
& $PSQL -U postgres -h localhost -d belajar_next -c "GRANT ALL ON SCHEMA public TO belajar_user;"
& $PSQL -U postgres -h localhost -d belajar_next -c "ALTER DATABASE belajar_next OWNER TO belajar_user;"
```

## 2. Update .env file

Ganti password di `.env` sesuai dengan yang kamu buat (default: password123):

```env
DATABASE_URL="postgresql://belajar_user:password123@localhost:5432/belajar_next?schema=public"
```

Generate NEXTAUTH_SECRET:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Paste hasilnya ke NEXTAUTH_SECRET di .env

## 3. Run Prisma Migrations

```powershell
npx prisma generate
npx prisma migrate dev --name init
```

## 4. (Optional) Seed Database dengan Data Demo

```powershell
npx prisma db seed
```

## 5. Start Development Server

```powershell
npm run dev
```

Buka http://localhost:3000

## Troubleshooting

### Error: Authentication failed
- Pastikan password di DATABASE_URL sama dengan yang dibuat saat CREATE USER
- Cek PostgreSQL service running: `Get-Service postgresql*`
- Start service: `Start-Service postgresql-x64-17`

### Error: Permission denied for schema public
- Jalankan grant schema commands di atas
- PostgreSQL 15+ memerlukan explicit grant untuk schema public
