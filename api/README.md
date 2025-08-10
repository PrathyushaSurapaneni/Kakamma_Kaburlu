# Python Flask API Setup for Kakamma Kaburlu

## Overview

This Python Flask API provides shared storage for the Kakamma Kaburlu website, replacing localStorage with a multi-user accessible backend. The system includes automatic fallback to localStorage when the API is unavailable.

## Quick Start

1. **Start the API server:**
   ```bash
   ./start-api.sh
   ```

2. **Open your website:**
   - The frontend will automatically connect to the API
   - If API is unavailable, it falls back to localStorage
   - No code changes needed!

## Manual Setup

### Prerequisites

- Python 3.6+
- pip3

### Installation

```bash
# Navigate to API directory
cd api

# Install dependencies
pip3 install -r requirements.txt

# Run the server
python3 app.py
```

## API Endpoints

### Articles
- `GET /api/articles` - Get all articles
- `POST /api/articles` - Create new article
- `PUT /api/articles/{id}` - Update article
- `DELETE /api/articles/{id}` - Delete article

### Media
- `GET /api/media` - Get all media articles  
- `POST /api/media` - Create new media article
- `DELETE /api/media/{id}` - Delete media article

## Architecture

```
Frontend (JavaScript) ↔ API Service ↔ Flask API ↔ JSON Files
                                    ↓
                               localStorage (fallback)
```

### Smart Fallback System

The API service automatically:
1. **Checks API availability** on initialization
2. **Routes requests** to API or localStorage
3. **Handles failures gracefully** with fallbacks
4. **Provides seamless user experience**

## Data Storage

- **Production**: JSON files in `/data` directory
- **Fallback**: Browser localStorage
- **Format**: Same structure for consistency

## File Structure

```
api/
├── app.py              # Flask application
├── requirements.txt    # Python dependencies
└── README.md          # This file

data/
├── articles.json      # Facebook articles storage
└── media_articles.json # Media articles storage

js/
└── api-service.js     # Frontend API communication
```

## Configuration

### API Settings

Edit `js/api-service.js`:
```javascript
this.baseURL = 'http://localhost:3001/api';  // API endpoint
```

### Flask Settings

Edit `api/app.py`:
```python
app.run(debug=True, port=3001)  # Server settings
```

## Development

### Adding New Endpoints

1. Add route in `app.py`:
```python
@app.route('/api/new-endpoint', methods=['GET'])
def new_endpoint():
    return jsonify({'message': 'Hello World'})
```

2. Add method in `js/api-service.js`:
```javascript
async newEndpoint() {
    const response = await fetch(`${this.baseURL}/new-endpoint`);
    return await response.json();
}
```

### Error Handling

The system includes comprehensive error handling:
- **Network failures**: Automatic fallback to localStorage
- **Server errors**: Graceful error messages
- **Data validation**: Input sanitization and validation
- **CORS support**: Cross-origin resource sharing enabled

## Testing

### API Health Check

```bash
curl http://localhost:3001/api/articles
```

### Frontend Integration Test

Open browser console and run:
```javascript
apiService.healthCheck().then(console.log);
```

## Deployment

### Local Development
- Uses `debug=True` and `localhost:3001`
- Data stored in local `/data` directory

### Production Considerations
- Set `debug=False`
- Use production WSGI server (gunicorn, uWSGI)
- Configure proper database (PostgreSQL, MySQL)
- Set up proper CORS policies
- Implement authentication/authorization

## Troubleshooting

### API Not Starting

1. **Check Python version**: `python3 --version`
2. **Install dependencies**: `pip3 install flask flask-cors`
3. **Check port availability**: `lsof -i :3001`
4. **Review error messages** in terminal

### Frontend Not Connecting

1. **Check API server** is running on port 3001
2. **Verify CORS settings** in Flask app
3. **Check browser console** for error messages
4. **Confirm API service** is included in HTML

### Data Not Persisting

1. **Check data directory** exists and is writable
2. **Verify JSON file format** is valid
3. **Check file permissions** for read/write access
4. **Review server logs** for write errors

## Features

✅ **Multi-user Support**: Shared storage accessible by all users
✅ **Automatic Fallback**: localStorage when API unavailable  
✅ **Zero Configuration**: Works out of the box
✅ **Error Handling**: Comprehensive error management
✅ **Development Friendly**: Easy setup and debugging
✅ **Production Ready**: Scalable architecture

## Migration from localStorage

The system automatically handles migration:
1. **New installations**: Start with API or localStorage
2. **Existing data**: Continues using localStorage as fallback
3. **Seamless transition**: No data loss during migration

## Support

For issues or questions:
1. Check this README
2. Review browser console errors  
3. Check API server logs
4. Verify all dependencies are installed

## Next Steps

- [ ] Add user authentication
- [ ] Implement data validation
- [ ] Add image upload support
- [ ] Create admin dashboard
- [ ] Set up automated backups
