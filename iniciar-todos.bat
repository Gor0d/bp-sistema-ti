@echo off
echo ================================================
echo INICIANDO TODOS OS SISTEMAS HAB
echo ================================================
echo.

echo [1/5] Iniciando Portal Central (porta 4000)...
start /B /MIN cmd /c "cd Portal-HAB && npm start > nul 2>&1"
timeout /t 2 /nobreak > nul

echo [2/5] Iniciando Contratos HAB-CMAB (porta 3000)...
start /B /MIN cmd /c "cd Monitoramento-Contratos-HAB-CMAB && npm start > nul 2>&1"
timeout /t 2 /nobreak > nul

echo [3/5] Iniciando Versoes ERPs (porta 3001)...
start /B /MIN cmd /c "cd Monitoramento-Versoes-ERPs && npm start > nul 2>&1"
timeout /t 2 /nobreak > nul

echo [4/5] Iniciando Projetos (porta 3002)...
start /B /MIN cmd /c "cd Monitoramento-Projetos && npm start > nul 2>&1"
timeout /t 2 /nobreak > nul

echo [5/6] Iniciando Calendario Ferias (porta 3003)...
start /B /MIN cmd /c "cd Calendario-Ferias-TI && npm start > nul 2>&1"
timeout /t 2 /nobreak > nul

echo [6/6] Iniciando Sistema Demandas Kanban (porta 3004)...
start /B /MIN cmd /c "cd Sistema-Demandas-Kanban && npm start > nul 2>&1"

echo.
echo ================================================
echo ✅ TODOS OS SISTEMAS FORAM INICIADOS!
echo ================================================
echo.
echo 🌐 Acesse o Portal Central em: http://localhost:4000
echo.
echo 🔐 Login padrao:
echo    Email: admin@hospital.com
echo    Senha: admin123
echo.
echo 📝 Os servidores estao rodando em segundo plano.
echo    Para parar todos, execute: parar-todos.bat
echo.
start http://localhost:4000
pause
