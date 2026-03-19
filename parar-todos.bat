@echo off
echo ================================================
echo PARANDO TODOS OS SISTEMAS HAB
echo ================================================
echo.

echo Encerrando todos os processos Node.js...
taskkill /F /IM node.exe > nul 2>&1

if %errorlevel% equ 0 (
    echo ✅ Todos os servidores foram parados com sucesso!
) else (
    echo ℹ️  Nenhum servidor estava rodando.
)

echo.
echo ================================================
pause
