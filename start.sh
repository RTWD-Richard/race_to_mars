#!/bin/bash

# Mission: Mars - Development Startup Script

echo "🚀 Starting Mission: Mars Development Environment..."
echo ""

# Kill any existing processes on ports 8080 and 8888
echo "Checking for existing processes..."
lsof -ti:8080 | xargs kill -9 2>/dev/null
lsof -ti:8888 | xargs kill -9 2>/dev/null
lsof -ti:3000 | xargs kill -9 2>/dev/null

# Add Turso to PATH
export PATH="/Users/RichThorne/.turso:$PATH"

# Start Turso dev server in background
echo "Starting Turso database server on port 8080..."
turso dev --db-file dev.db --port 8080 > /dev/null 2>&1 &
TURSO_PID=$!

# Wait for Turso to start
sleep 2

# Check if Turso started successfully
if ! ps -p $TURSO_PID > /dev/null; then
    echo "❌ Failed to start Turso database server"
    exit 1
fi

echo "✅ Turso database server started (PID: $TURSO_PID)"
echo ""

# Start Netlify dev server
echo "Starting Netlify dev server on port 8888..."
echo ""
echo "📝 In development mode, OTP codes will be printed to the console"
echo "🌐 Application will be available at: http://localhost:8888"
echo ""

netlify dev

# Cleanup on exit
echo ""
echo "Shutting down servers..."
kill $TURSO_PID 2>/dev/null
echo "✅ Servers stopped"
