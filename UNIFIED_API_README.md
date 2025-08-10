# Unified API Documentation

## Overview
The Kakamma Kaburlu website now uses a **unified API** (`api/app.py`) that automatically chooses the best storage backend:

- **Development Mode**: Local JSON files (`data/articles.json`)  
- **Production Mode**: AWS S3 (when configured)

## How It Works

### Automatic Detection
The API automatically detects which storage to use:

1. **S3 Storage** (Production) - Used when:
   - AWS credentials are configured (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`)
   - S3 storage module is available
   
2. **Local File Storage** (Development) - Used when:
   - No AWS credentials found
   - S3 not available or disabled
   - Perfect for local development and cross-port sharing

### Storage Locations

**Local Development:**
- File: `/data/articles.json`
- Shared across all website ports (8000, 8001, 8002, etc.)
- Real-time updates via broadcast system

**Production (S3):**
- AWS S3 bucket
- Configured via environment variables
- Scalable cloud storage

## Quick Start

### 1. Start the API Server
```bash
cd api
python3 app.py
```

The API will automatically:
- Detect available storage options
- Show configuration in startup logs
- Run on `http://127.0.0.1:3001`

### 2. Start the Website
```bash
python3 -m http.server 8000
```

### 3. Test Everything
- Visit: `http://localhost:8000`
- Admin: `http://localhost:8000/admin.html`
- API Status: `http://127.0.0.1:3001/api/status`

## API Endpoints

### Core Endpoints
- `GET /api/articles` - Get all articles
- `POST /api/articles` - Create new article  
- `PUT /api/articles/<id>` - Update article
- `DELETE /api/articles/<id>` - Delete article
- `GET /api/status` - System status & storage info

### Special Endpoints
- `POST /api/articles/save-file` - Force save to local file (useful for S3→local sync)

## Features

### ✅ What Works Now
- **Smart Storage Detection** - Automatically chooses best backend
- **Cross-Port Data Sharing** - Articles shared between ports via JSON file  
- **Real-Time Updates** - Changes broadcast across tabs/windows
- **Admin Panel** - Full CRUD operations (Create, Read, Update, Delete)
- **Facebook Post Integration** - Embedded Facebook posts
- **Dual Mode Support** - Works in both development and production

### 🚀 Architecture Benefits
- **Single API File** - No more confusion between multiple API files
- **Zero Configuration** - Works out of the box for development
- **Production Ready** - Easy S3 upgrade when needed
- **Fallback System** - Graceful degradation if S3 fails
- **Clear Logging** - Shows exactly which storage is being used

## Configuration

### Development (Default)
No configuration needed! Just run `python3 app.py`

### Production (S3)
Create `api/.env` file:
```bash
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_DEFAULT_REGION=ap-south-1
BUCKET_NAME=your-bucket-name
STORAGE_TYPE=s3
```

## Troubleshooting

### Check API Status
```bash
curl http://127.0.0.1:3001/api/status
```

This shows:
- Current storage backend
- Number of articles
- Storage health status
- S3 availability

### Common Issues

**API Not Starting:**
- Check if port 3001 is free: `lsof -i :3001`
- Install dependencies: `pip install flask flask-cors`

**Articles Not Syncing:**
- Check `data/articles.json` exists and is readable
- Verify API is running and accessible
- Check browser console for JavaScript errors

**S3 Issues:**
- Verify AWS credentials in `.env`
- Check S3 bucket permissions
- API will automatically fallback to local files

## File Structure
```
api/
├── app.py              # Unified API (replaces old app.py & simple_app.py)
├── s3_storage.py       # S3 storage class (for production)
└── .env                # Environment config (optional)

data/
└── articles.json       # Local storage file (auto-created)
```

## Migration Notes

**From Old Setup:**
- ✅ Old `simple_app.py` functionality merged into `app.py`
- ✅ S3 production features preserved  
- ✅ All existing data preserved in `data/articles.json`
- ✅ Same API endpoints and behavior
- ✅ Real-time sync and admin panel unchanged

The website will work exactly the same, but with a cleaner, more reliable backend!
