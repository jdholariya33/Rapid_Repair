@echo off
echo ============================================
echo  Rapid Repair - First-time Setup
echo ============================================

echo.
echo [1/5] Copying .env file...
if not exist .env (
    copy .env.example .env
    echo     .env created. Edit it with your real keys before production.
) else (
    echo     .env already exists, skipping.
)

echo.
echo [2/5] Installing root dependencies...
call npm install

echo.
echo [3/5] Installing API dependencies...
cd apps\api
call npm install
cd ..\..

echo.
echo [4/5] Installing Web dependencies...
cd apps\web
call npm install
cd ..\..

echo.
echo [5/5] Starting Docker (PostgreSQL + Redis)...
cd infra
docker-compose up -d
cd ..

echo.
echo Waiting for database to be ready...
timeout /t 8 /nobreak > nul

echo.
echo [DB] Generating Prisma client...
cd apps\api
call npx prisma generate
echo.
echo [DB] Running database migrations...
call npx prisma migrate dev --name init
cd ..\..

echo.
echo ============================================
echo  Setup complete!
echo.
echo  Run the app:
echo    Terminal 1: cd apps\api  ^&^& npm run dev
echo    Terminal 2: cd apps\web  ^&^& npm run dev
echo.
echo  Then open: http://localhost:5173
echo ============================================
