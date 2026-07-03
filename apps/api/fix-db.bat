@echo off
echo ======================================
echo  Rapid Repair — Database Setup
echo ======================================
echo.
echo [1/2] Generating Prisma client...
call npx prisma generate
echo.
echo [2/2] Pushing database schema...
call npx prisma db push --skip-generate
echo.
echo ======================================
echo  Done! Now start the server:
echo    npm run dev
echo ======================================
