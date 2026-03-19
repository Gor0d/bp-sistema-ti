@echo off
title Controle de Acesso — Iniciando...

echo.
echo  ==========================================
echo   Controle de Acesso — Sistema Hospitalar
echo  ==========================================
echo.

:: Verifica se o Python esta disponivel
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Python nao encontrado. Verifique a instalacao.
    pause
    exit /b 1
)

:: Mata processos antigos nas portas 8000 e 5500 (se houver)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":8000 " ^| findstr LISTENING') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":5500 " ^| findstr LISTENING') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Inicia o Backend em nova janela
echo [1/2] Iniciando Backend (FastAPI)...
start "Backend - Controle de Acesso" cmd /k "cd /d "%~dp0backend" && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

:: Aguarda o backend subir
echo     Aguardando backend inicializar...
timeout /t 4 /nobreak >nul

:: Inicia o Frontend em nova janela
echo [2/2] Iniciando Frontend...
start "Frontend - Controle de Acesso" cmd /k "cd /d "%~dp0frontend" && python -m http.server 5500"

:: Aguarda o servidor de frontend subir
timeout /t 2 /nobreak >nul

:: Abre o navegador no painel
echo.
echo  Abrindo painel no navegador...
start "" "http://localhost:5500/painel.html"

echo.
echo  ==========================================
echo   Sistema iniciado com sucesso!
echo   Painel:    http://localhost:5500/painel.html
echo   API:       http://localhost:8000/docs
echo   Backend:   janela "Backend - Controle de Acesso"
echo   Frontend:  janela "Frontend - Controle de Acesso"
echo  ==========================================
echo.
echo  Para encerrar: feche as janelas do Backend e Frontend.
echo.
pause
