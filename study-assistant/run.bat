@echo off
echo ===================================================
echo        Starting AI Study Assistant Services
echo ===================================================

:: Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH.
    pause
    exit /b
)

:: Check for Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b
)

:: Check if backend .env exists
if not exist "backend\.env" (
    echo [WARNING] backend\.env not found. Copying from .env.example...
    if exist "backend\.env.example" (
        copy "backend\.env.example" "backend\.env"
        echo [INFO] A template .env file was created in the backend folder.
        echo [INFO] Please open backend\.env and fill in your API keys before continuing.
        pause
    ) else (
        echo [ERROR] backend\.env.example also not found! Please create a .env file manually.
        pause
    )
)

:: Setup Backend
echo.
echo [1/4] Setting up Python backend...
cd backend
if not exist "venv\Scripts\activate" (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
echo Installing backend dependencies...
pip install -r requirements.txt
cd ..

:: Setup Frontend
echo.
echo [2/4] Setting up React frontend...
cd frontend
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
)
cd ..

:: Start Backend
echo.
echo [3/4] Starting FastAPI Backend...
start "AI Study Assistant - Backend" cmd /k "cd backend && call venv\Scripts\activate && python main.py"

:: Start Frontend
echo.
echo [4/4] Starting Vite Frontend...
start "AI Study Assistant - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo Done! 
echo The backend should be running on http://localhost:8000
echo The frontend should be running on http://localhost:5173
echo ===================================================
