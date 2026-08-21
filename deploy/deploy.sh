#!/bin/bash
# ==============================================================================
# EcoMed Medical Waste Platform - Debian 32-bit (i686) Automated Deploy Script
# ==============================================================================

set -e

APP_DIR="/home/server/ecomed-platform"
BACKEND_PORT=9010
FRONTEND_PORT=9011

echo "========================================================"
echo "🚀 Deploying EcoMed Waste Management Platform to Server"
echo "========================================================"

# 1. Update and install required system packages
echo "📦 1. Checking system dependencies (Python3, MariaDB, Node.js)..."
sudo apt-get update -y
sudo apt-get install -y python3 python3-pip python3-venv mariadb-server mariadb-client nodejs npm curl git

# 2. Configure MariaDB Database
echo "🗄️ 2. Configuring MariaDB Database (ecomed_db)..."
sudo systemctl enable mariadb
sudo systemctl start mariadb

sudo mariadb -e "CREATE DATABASE IF NOT EXISTS ecomed_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mariadb -e "CREATE USER IF NOT EXISTS 'root'@'localhost' IDENTIFIED BY 'root';"
sudo mariadb -e "CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY 'root';"
sudo mariadb -e "GRANT ALL PRIVILEGES ON ecomed_db.* TO 'root'@'localhost';"
sudo mariadb -e "GRANT ALL PRIVILEGES ON ecomed_db.* TO 'root'@'127.0.0.1';"
sudo mariadb -e "FLUSH PRIVILEGES;"

# 3. Setup Python Virtual Environment in Backend Directory
echo "🐍 3. Setting up Python 3 virtual environment and dependencies..."
cd "$APP_DIR/backend"
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# 4. Build Frontend Application
echo "⚛️ 4. Building React Frontend production bundle..."
cd "$APP_DIR/frontend"
npm install
VITE_API_URL="http://sw4.duckdns.org:$BACKEND_PORT/api/v1" npm run build

# 5. Install and Start Systemd Services
echo "⚙️ 5. Setting up Systemd services..."
sudo cp "$APP_DIR/deploy/ecomed-backend.service" /etc/systemd/system/
sudo cp "$APP_DIR/deploy/ecomed-frontend.service" /etc/systemd/system/

sudo systemctl daemon-reload
sudo systemctl enable ecomed-backend
sudo systemctl restart ecomed-backend
sudo systemctl enable ecomed-frontend
sudo systemctl restart ecomed-frontend

echo "========================================================"
echo "✅ Deployment completed successfully!"
echo "📡 Backend API: http://sw4.duckdns.org:$BACKEND_PORT"
echo "🌐 Frontend App: http://sw4.duckdns.org:$FRONTEND_PORT"
echo "========================================================"
