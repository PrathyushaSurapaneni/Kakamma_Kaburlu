#!/bin/bash

# Flask API Setup and Startup Script
# This script will install dependencies and start the Python Flask API server

cd "$(dirname "$0")"

echo "🚀 Setting up Python Flask API for Kakamma Kaburlu"

# Check if python3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3 first."
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip3 first."
    exit 1
fi

echo "✅ Python 3 and pip3 are installed"

# Install Flask dependencies
echo "📦 Installing Flask dependencies..."
cd api

# Check if .env exists, if not copy from example
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo "📄 Creating .env from example..."
        cp .env.example .env
        echo "⚠️  Please edit api/.env with your AWS credentials before using S3 storage"
    fi
fi

pip3 install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies. Trying with --user flag..."
    pip3 install --user -r requirements.txt
fi

echo "✅ Dependencies installed successfully!"

# Create data directory if it doesn't exist (for local fallback)
echo "📁 Setting up data directory..."
mkdir -p ../data

# Check storage configuration
if [ -f .env ]; then
    STORAGE_TYPE=$(grep "STORAGE_TYPE=" .env | cut -d '=' -f2)
    if [ "$STORAGE_TYPE" = "s3" ]; then
        echo "🌐 S3 storage mode detected"
        S3_BUCKET=$(grep "S3_BUCKET_NAME=" .env | cut -d '=' -f2)
        if [ -n "$S3_BUCKET" ] && [ "$S3_BUCKET" != "your-kakamma-kaburlu-bucket" ]; then
            echo "📦 S3 Bucket: $S3_BUCKET"
        else
            echo "⚠️  S3 bucket not configured. Will fallback to local storage."
            echo "💡 Edit api/.env to configure S3 storage"
        fi
    else
        echo "📁 Local file storage mode"
    fi
else
    echo "📁 Using local file storage (no .env configuration)"
fi

echo ""
echo "🌟 Starting Flask API server..."
echo "📍 API will be available at: http://localhost:3001"
echo "🔗 Frontend will connect automatically with fallback to localStorage"
echo ""
echo "🔧 Storage endpoints:"
echo "   • GET  /api/storage/status    - Check storage system status"
echo "   • GET  /api/articles          - Get all articles"
echo "   • POST /api/articles          - Create new article"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 app.py
