# Starts all services: Backend API, Frontend Dev Server, and Ollama Integration

Write-Host " MedSage - Complete Health Management System" -ForegroundColor Cyan
Write-Host "Starting all services with Ollama AI Integration..." -ForegroundColor Green
Write-Host ""

# Store the main project path
$mainPath = "c:\Users\DELL\Desktop\Tanisha\MedSage"
$backendPath = "$mainPath\backend"

Write-Host " Project Path: $mainPath" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is available
Write-Host " Checking system dependencies..." -ForegroundColor Cyan
$nodeVersion = node --version
Write-Host " Node.js version: $nodeVersion" -ForegroundColor Green

Write-Host ""
Write-Host "=" * 70
Write-Host "STARTING MEDSAGE SERVICES" -ForegroundColor Yellow
Write-Host "=" * 70
Write-Host ""

# Start Backend Server
Write-Host "1️  Starting Backend API Server (port 5001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; npm run dev"
Start-Sleep -Seconds 2
Write-Host "    Backend started in new terminal" -ForegroundColor Green
Write-Host "    Watch for: ' Ollama detected - AI is now enabled'" -ForegroundColor Yellow
Write-Host ""

# Start Frontend Server
Write-Host "2  Starting Frontend Vite Dev Server (port 3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mainPath'; npm run dev"
Start-Sleep -Seconds 2
Write-Host "    Frontend started in new terminal" -ForegroundColor Green
Write-Host "    Watch for: 'VITE v6.4.1 ready in...'" -ForegroundColor Yellow
Write-Host ""

Write-Host "=" * 70
Write-Host "SERVICES STARTUP SEQUENCE COMPLETE" -ForegroundColor Green
Write-Host "=" * 70
Write-Host ""

Write-Host " Access the Application:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:3000/" -ForegroundColor Green
Write-Host "   Backend:   http://localhost:5001/" -ForegroundColor Green
Write-Host "   Browser:   Opening in 3 seconds..." -ForegroundColor Yellow
Write-Host ""

Write-Host " AI Integration Status:" -ForegroundColor Cyan
Write-Host "   Ollama Model:  llama3:latest" -ForegroundColor Green
Write-Host "   Status:        Check backend terminal for confirmation" -ForegroundColor Yellow
Write-Host ""

Write-Host " Features Enabled:" -ForegroundColor Cyan
Write-Host "    AI Chat (Luna Health Buddy)" -ForegroundColor Green
Write-Host "    AI Meal Planning" -ForegroundColor Green
Write-Host "    AI Workout Recommendations" -ForegroundColor Green
Write-Host "    Mindfulness Guidance" -ForegroundColor Green
Write-Host "    Health Insights `& Analytics" -ForegroundColor Green
Write-Host "    Women's/Men's Health Insights" -ForegroundColor Green
Write-Host "    Document Analysis" -ForegroundColor Green
Write-Host "    Goal Strategy Planning" -ForegroundColor Green
Write-Host "    + 7 more AI-powered modules" -ForegroundColor Green
Write-Host ""

Write-Host " Documentation:" -ForegroundColor Cyan
Write-Host "   See: MEDSAGE_SETUP_COMPLETE.md" -ForegroundColor Cyan
Write-Host ""

# Launch browser
Start-Sleep -Seconds 3
Start-Process "http://localhost:3000/"

Write-Host " All systems initialized!" -ForegroundColor Green
Write-Host "   Enjoy using MedSage with Ollama AI! " -ForegroundColor Green
Write-Host ""
