#!/bin/bash
export HOME=/root
export PATH=$PATH:/snap/bin

# Add extra memory for building the page
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile

# Install Python, nginx and Node
apt-get update -y
apt-get install -y python3.14-venv nginx
snap install node --classic --channel=22

# Download the code
git clone ${app_repo} /opt/app

# Install the backend packages
cd /opt/app/backend
python3.14 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Make a secret key for login later
export SECRET_KEY=$(openssl rand -hex 32)

# Start the API
uvicorn app.main:app --host 0.0.0.0 --port ${app_port} > uvicorn.log 2>&1 &

# Build the page
cd /opt/app/frontend
npm install
npm run build

# Put the page online
rm -rf /var/www/html/*
cp -r build/* /var/www/html/