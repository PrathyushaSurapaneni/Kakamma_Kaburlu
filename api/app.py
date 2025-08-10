from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import time
import random
import string

# Load environment variables (optional for S3)
try:
    from dotenv import load_dotenv
    load_dotenv()
    print("✅ Environment variables loaded from .env")
except ImportError:
    print("⚠️ python-dotenv not installed, using system environment variables")
    pass

# Try to import S3 storage for production use
try:
    from s3_storage import S3StorageManager
    S3_AVAILABLE = True
    print("✅ S3 storage available for production use")
except ImportError:
    print("⚠️ S3 storage not available (missing boto3 or s3_storage.py)")
    S3_AVAILABLE = False

app = Flask(__name__)
CORS(app)

# Smart storage detection
# Priority: 1) Environment variable 2) S3 if available and configured 3) Local files
STORAGE_TYPE = os.getenv('STORAGE_TYPE', 'auto')
USE_S3 = False

if STORAGE_TYPE == 'auto':
    # Auto-detect: Use S3 if available and AWS credentials are set
    if S3_AVAILABLE and os.getenv('AWS_ACCESS_KEY_ID') and os.getenv('AWS_SECRET_ACCESS_KEY'):
        USE_S3 = True
        print("🚀 Auto-detected: Using S3 storage (production mode)")
    else:
        USE_S3 = False
        print("🚀 Auto-detected: Using local file storage (development mode)")
elif STORAGE_TYPE == 's3':
    USE_S3 = S3_AVAILABLE and True
    print("🚀 Forced: Using S3 storage")
else:
    USE_S3 = False
    print("🚀 Forced: Using local file storage")

# Initialize storage backend
if USE_S3:
    try:
        storage = S3StorageManager()
        BACKEND_TYPE = "S3"
        print("✅ S3 storage initialized successfully")
    except Exception as e:
        print(f"❌ S3 initialization failed: {e}")
        print("🔄 Falling back to local file storage")
        USE_S3 = False
        BACKEND_TYPE = "Local File"
else:
    storage = None
    BACKEND_TYPE = "Local File"

def generate_id(prefix='article'):
    """Generate unique ID"""
    timestamp = str(int(time.time()))
    random_str = ''.join(random.choices(string.ascii_letters + string.digits, k=9))
    return f"{prefix}_{timestamp}_{random_str}"

def get_local_file_path():
    """Get the path to the local articles.json file"""
    return os.path.join(os.path.dirname(__file__), '..', 'data', 'articles.json')

def load_articles_local():
    """Load articles from local JSON file"""
    try:
        data_file = get_local_file_path()
        if os.path.exists(data_file):
            with open(data_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        return []
    except Exception as e:
        print(f"Error loading local articles: {e}")
        return []

def save_articles_local(articles):
    """Save articles to local JSON file"""
    try:
        data_file = get_local_file_path()
        os.makedirs(os.path.dirname(data_file), exist_ok=True)
        with open(data_file, 'w', encoding='utf-8') as f:
            json.dump(articles, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"Error saving local articles: {e}")
        return False

@app.route('/api/articles', methods=['GET'])
def get_articles():
    try:
        if USE_S3:
            # Use S3 storage
            articles = storage.get_all_articles()
            return jsonify(articles), 200
        else:
            # Use local file storage
            articles = load_articles_local()
            return jsonify(articles), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/articles', methods=['POST'])
def create_article():
    try:
        new_article = request.json
        
        # Add metadata
        new_article['id'] = generate_id('article')
        new_article['createdAt'] = time.strftime('%Y-%m-%dT%H:%M:%S.%fZ')
        new_article['updatedAt'] = new_article['createdAt']
        
        if USE_S3:
            # Use S3 storage
            created_article = storage.create_article(new_article)
            return jsonify(created_article), 201
        else:
            # Use local file storage
            articles = load_articles_local()
            articles.insert(0, new_article)  # Add to beginning
            
            if save_articles_local(articles):
                return jsonify(new_article), 201
            else:
                return jsonify({'error': 'Failed to save article'}), 500
                
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/articles/<article_id>', methods=['DELETE'])
def delete_article(article_id):
    try:
        if USE_S3:
            # Use S3 storage
            deleted = storage.delete_article(article_id)
            if deleted:
                return jsonify({
                    'message': 'Article deleted successfully',
                    'deleted_id': article_id
                }), 200
            else:
                return jsonify({'error': 'Article not found'}), 404
        else:
            # Use local file storage
            articles = load_articles_local()
            
            # Find and remove the article
            article_to_delete = None
            for i, article in enumerate(articles):
                if article.get('id') == article_id:
                    article_to_delete = articles.pop(i)
                    break
            
            if not article_to_delete:
                return jsonify({'error': 'Article not found'}), 404
            
            if save_articles_local(articles):
                return jsonify({
                    'message': 'Article deleted successfully',
                    'deleted_article': article_to_delete,
                    'remaining_count': len(articles)
                }), 200
            else:
                return jsonify({'error': 'Failed to save changes'}), 500
                
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/articles/<article_id>', methods=['PUT'])
def update_article(article_id):
    try:
        update_data = request.json
        update_data['updatedAt'] = time.strftime('%Y-%m-%dT%H:%M:%S.%fZ')
        
        if USE_S3:
            # Use S3 storage
            updated_article = storage.update_article(article_id, update_data)
            if updated_article:
                return jsonify(updated_article), 200
            else:
                return jsonify({'error': 'Article not found'}), 404
        else:
            # Use local file storage
            articles = load_articles_local()
            
            # Find and update the article
            for i, article in enumerate(articles):
                if article.get('id') == article_id:
                    articles[i].update(update_data)
                    articles[i]['id'] = article_id  # Preserve ID
                    
                    if save_articles_local(articles):
                        return jsonify(articles[i]), 200
                    else:
                        return jsonify({'error': 'Failed to save changes'}), 500
            
            return jsonify({'error': 'Article not found'}), 404
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/articles/save-file', methods=['POST'])
def save_articles_to_file():
    """Save articles to local file (useful for S3 -> local sync)"""
    try:
        articles_data = request.json
        if not isinstance(articles_data, list):
            return jsonify({'error': 'Expected array of articles'}), 400
        
        if save_articles_local(articles_data):
            return jsonify({
                'message': f'Saved {len(articles_data)} articles to local file',
                'count': len(articles_data)
            }), 200
        else:
            return jsonify({'error': 'Failed to save articles to file'}), 500
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/status')
def status():
    try:
        if USE_S3:
            # S3 status
            try:
                articles = storage.get_all_articles()
                article_count = len(articles)
                health = 'ok'
                backend_info = f"S3 Bucket: {storage.bucket_name}"
            except Exception as e:
                article_count = 0
                health = 'error'
                backend_info = f"S3 Error: {str(e)}"
        else:
            # Local file status
            try:
                data_file = get_local_file_path()
                articles = load_articles_local()
                article_count = len(articles)
                health = 'ok'
                backend_info = f"Local file: {data_file}"
            except Exception as e:
                article_count = 0
                health = 'error'
                backend_info = f"File Error: {str(e)}"
        
        return jsonify({
            'storage': {
                'backend': BACKEND_TYPE,
                'details': backend_info,
                'health': health
            },
            'total_articles': article_count,
            'server_status': 'running',
            's3_available': S3_AVAILABLE,
            'using_s3': USE_S3
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🚀 Unified API Server Starting")
    print("="*50)
    print(f"📦 Backend: {BACKEND_TYPE}")
    print(f"🔧 S3 Available: {S3_AVAILABLE}")
    print(f"☁️ Using S3: {USE_S3}")
    
    if USE_S3:
        print(f"🪣 S3 Bucket: {storage.bucket_name if storage else 'Not configured'}")
    else:
        print(f"📁 Local File: {get_local_file_path()}")
    
    print("="*50)
    print("📡 Running on http://127.0.0.1:3001")
    print("="*50)
    
    app.run(debug=True, port=3001)
