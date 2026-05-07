#!/bin/bash

echo "==================================================="
echo "       Starting AI Study Assistant Services"
echo "==================================================="

# Check for Python
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 is not installed or not in PATH."
    exit 1
fi

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed or not in PATH."
    exit 1
fi

# Check if backend .env exists
if [ ! -f "backend/.env" ]; then
    echo "[WARNING] backend/.env not found. Copying from .env.example..."
    if [ -f "backend/.env.example" ]; then
        cp backend/.env.example backend/.env
        echo "[INFO] A template .env file was created in the backend folder."
        echo "[INFO] Please open backend/.env and fill in your API keys."
        read -p "Press Enter to continue once you have updated the .env file..."
    else
        echo "[ERROR] backend/.env.example also not found! Please create a .env file manually."
        read -p "Press Enter to continue..."
    fi
fi

# Setup Backend
echo ""
echo "[1/4] Setting up Python backend..."
cd backend
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi
source venv/bin/activate
echo "Installing backend dependencies..."
pip install -r requirements.txt
cd ..

# Setup Frontend
echo ""
echo "[2/4] Setting up React frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi
cd ..

# Start Backend and Frontend in parallel
echo ""
echo "[3/4] Starting FastAPI Backend in the background..."
(cd backend && source venv/bin/activate && python3 main.py) &
BACKEND_PID=$!

echo "[4/4] Starting Vite Frontend in the background..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "==================================================="
echo "Done! "
echo "The backend is running (PID: $BACKEND_PID)"
echo "The frontend is running on http://localhost:5173 (PID: $FRONTEND_PID)"
echo "Press Ctrl+C to stop both services."
echo "==================================================="

# Catch Ctrl+C to kill both background processes
trap "echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT

# Keep script running
wait
