# Shared Article Storage Setup

## Overview
The website now uses a shared storage system instead of localStorage, allowing all users to see the same articles posted by the admin.

## Architecture
- **Frontend**: JavaScript applications (unchanged for users)
- **API**: PHP endpoints for CRUD operations
- **Storage**: JSON files for article data

## Setup Instructions

### Option 1: PHP Server (Recommended)
If you have PHP installed:

```bash
# Navigate to your project directory
cd "/Users/a278370/Desktop/Kakamma Kaburlu"

# Start PHP development server
php -S localhost:8080
```

### Option 2: Python + PHP
If you want to use Python for serving but need PHP for API:

1. Install PHP if not available: `brew install php`
2. Run both servers:
   ```bash
   # Terminal 1: Python server for static files
   python3 -m http.server 8000
   
   # Terminal 2: PHP server for API (on different port)
   cd api
   php -S localhost:8001
   ```

3. Update API service base URL in `js/api-service.js` to point to `http://localhost:8001`

### Option 3: Docker (Advanced)
Use the provided docker-compose.yml for a complete setup.

## File Structure
```
/api/
  articles.php      # Main articles API
  media.php        # Media articles API
/data/
  articles.json    # Article storage
  media_articles.json  # Media article storage
/js/
  api-service.js   # API communication layer
```

## Features
- ✅ Shared article storage across all browsers
- ✅ Real-time updates when admin posts new content  
- ✅ Fallback to localStorage if API unavailable
- ✅ No database required - uses JSON files
- ✅ Cross-browser compatibility

## Testing
1. Start the server using one of the methods above
2. Access admin panel: `http://localhost:8080/admin.html`
3. Add a Facebook post or article
4. Open the site in another browser - you should see the same content
5. Content persists between browser sessions

## Migration
The system automatically falls back to localStorage if the API is unavailable, so existing data won't be lost during transition.
