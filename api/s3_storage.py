import boto3
import json
from datetime import datetime
from botocore.exceptions import ClientError

class S3StorageManager:
    """
    S3-based storage manager for Kakamma Kaburlu articles and media
    Provides reliable, scalable cloud storage with automatic backups
    """
    
    def __init__(self, bucket_name, aws_region='us-east-1', aws_access_key=None, aws_secret_key=None):
        self.bucket_name = bucket_name
        self.aws_region = aws_region
        
        # Initialize S3 client
        session_kwargs = {'region_name': aws_region}
        if aws_access_key and aws_secret_key:
            session_kwargs.update({
                'aws_access_key_id': aws_access_key,
                'aws_secret_access_key': aws_secret_key
            })
        
        session = boto3.Session(**session_kwargs)
        self.s3_client = session.client('s3')
        
        # File paths in S3
        self.articles_key = 'data/articles.json'
        self.media_key = 'data/media_articles.json'
        self.backup_prefix = 'backups/'
        
        # Initialize bucket and files
        self.initialize_storage()
    
    def initialize_storage(self):
        """Initialize S3 bucket and create initial files if needed"""
        try:
            # Check if bucket exists, create if not
            self.s3_client.head_bucket(Bucket=self.bucket_name)
            print(f"✅ S3 bucket '{self.bucket_name}' is accessible")
        except ClientError as e:
            error_code = int(e.response['Error']['Code'])
            if error_code == 404:
                try:
                    self.s3_client.create_bucket(
                        Bucket=self.bucket_name,
                        CreateBucketConfiguration={'LocationConstraint': self.aws_region} if self.aws_region != 'us-east-1' else {}
                    )
                    print(f"✅ Created S3 bucket: {self.bucket_name}")
                except ClientError as create_error:
                    print(f"❌ Failed to create bucket: {create_error}")
                    raise
            else:
                print(f"❌ S3 access error: {e}")
                raise
        
        # Initialize data files
        self._initialize_file(self.articles_key, [])
        self._initialize_file(self.media_key, [])
    
    def _initialize_file(self, key, default_content):
        """Initialize a JSON file in S3 if it doesn't exist"""
        try:
            self.s3_client.head_object(Bucket=self.bucket_name, Key=key)
        except ClientError as e:
            if int(e.response['Error']['Code']) == 404:
                # File doesn't exist, create it
                self._write_json_to_s3(key, default_content)
                print(f"✅ Initialized {key}")
    
    def _read_json_from_s3(self, key):
        """Read and parse JSON file from S3"""
        try:
            response = self.s3_client.get_object(Bucket=self.bucket_name, Key=key)
            content = response['Body'].read().decode('utf-8')
            return json.loads(content)
        except ClientError as e:
            error_code = int(e.response['Error']['Code'])
            if error_code == 404:
                print(f"⚠️ File not found: {key}, returning empty list")
                return []
            else:
                print(f"❌ S3 read error for {key}: {e}")
                raise
        except json.JSONDecodeError as e:
            print(f"❌ JSON decode error for {key}: {e}")
            return []
    
    def _write_json_to_s3(self, key, data):
        """Write JSON data to S3"""
        try:
            json_content = json.dumps(data, indent=2, ensure_ascii=False)
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=json_content,
                ContentType='application/json',
                Metadata={
                    'last-modified': datetime.now().isoformat(),
                    'source': 'kakamma-kaburlu-api'
                }
            )
            return True
        except ClientError as e:
            print(f"❌ S3 write error for {key}: {e}")
            return False
        except Exception as e:
            print(f"❌ Unexpected error writing {key}: {e}")
            return False
    
    def create_backup(self, key, data):
        """Create a timestamped backup of data"""
        try:
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            backup_key = f"{self.backup_prefix}{key.replace('/', '_')}_{timestamp}"
            
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=backup_key,
                Body=json.dumps(data, indent=2),
                ContentType='application/json',
                Metadata={
                    'backup-of': key,
                    'created': datetime.now().isoformat(),
                    'type': 'automatic-backup'
                }
            )
            print(f"📦 Backup created: {backup_key}")
            return True
        except Exception as e:
            print(f"⚠️ Backup failed: {e}")
            return False
    
    # Article operations
    def get_articles(self):
        """Get all articles from S3"""
        return self._read_json_from_s3(self.articles_key)
    
    def save_articles(self, articles):
        """Save articles to S3 with automatic backup"""
        # Create backup before saving
        current_articles = self.get_articles()
        if current_articles and len(current_articles) > 0:
            self.create_backup(self.articles_key, current_articles)
        
        return self._write_json_to_s3(self.articles_key, articles)
    
    def add_article(self, article):
        """Add a new article"""
        articles = self.get_articles()
        
        # Add metadata
        article['id'] = self.generate_id('article')
        article['createdAt'] = datetime.now().isoformat()
        article['updatedAt'] = datetime.now().isoformat()
        
        articles.insert(0, article)
        
        if self.save_articles(articles):
            return article
        else:
            raise Exception("Failed to save article to S3")
    
    def update_article(self, article_id, updates):
        """Update an existing article"""
        articles = self.get_articles()
        
        for i, article in enumerate(articles):
            if article.get('id') == article_id:
                articles[i].update(updates)
                articles[i]['updatedAt'] = datetime.now().isoformat()
                
                if self.save_articles(articles):
                    return articles[i]
                else:
                    raise Exception("Failed to update article in S3")
        
        raise Exception("Article not found")
    
    def delete_article(self, article_id):
        """Delete an article"""
        articles = self.get_articles()
        original_count = len(articles)
        
        articles = [a for a in articles if a.get('id') != article_id]
        
        if len(articles) == original_count:
            raise Exception("Article not found")
        
        if self.save_articles(articles):
            return {'success': True, 'deleted_count': 1}
        else:
            raise Exception("Failed to delete article from S3")
    
    # Media operations
    def get_media(self):
        """Get all media articles from S3"""
        return self._read_json_from_s3(self.media_key)
    
    def save_media(self, media):
        """Save media articles to S3 with automatic backup"""
        current_media = self.get_media()
        if current_media and len(current_media) > 0:
            self.create_backup(self.media_key, current_media)
        
        return self._write_json_to_s3(self.media_key, media)
    
    def add_media(self, media_item):
        """Add a new media article"""
        media = self.get_media()
        
        media_item['id'] = self.generate_id('media')
        media_item['createdAt'] = datetime.now().isoformat()
        media_item['updatedAt'] = datetime.now().isoformat()
        
        media.insert(0, media_item)
        
        if self.save_media(media):
            return media_item
        else:
            raise Exception("Failed to save media to S3")
    
    def delete_media(self, media_id):
        """Delete a media article"""
        media = self.get_media()
        original_count = len(media)
        
        media = [m for m in media if m.get('id') != media_id]
        
        if len(media) == original_count:
            raise Exception("Media not found")
        
        if self.save_media(media):
            return {'success': True, 'deleted_count': 1}
        else:
            raise Exception("Failed to delete media from S3")
    
    # Utility methods
    def generate_id(self, prefix='item'):
        """Generate unique ID"""
        import random
        import string
        timestamp = int(datetime.now().timestamp() * 1000)
        random_suffix = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
        return f"{prefix}_{timestamp}_{random_suffix}"
    
    def get_storage_stats(self):
        """Get storage statistics"""
        try:
            articles = self.get_articles()
            media = self.get_media()
            
            # Calculate storage usage
            articles_size = len(json.dumps(articles).encode('utf-8'))
            media_size = len(json.dumps(media).encode('utf-8'))
            
            return {
                'articles_count': len(articles),
                'media_count': len(media),
                'articles_size_kb': round(articles_size / 1024, 2),
                'media_size_kb': round(media_size / 1024, 2),
                'total_size_kb': round((articles_size + media_size) / 1024, 2),
                'bucket': self.bucket_name,
                'region': self.aws_region,
                'last_check': datetime.now().isoformat()
            }
        except Exception as e:
            return {'error': str(e)}
    
    def health_check(self):
        """Comprehensive health check"""
        try:
            # Test bucket access
            self.s3_client.head_bucket(Bucket=self.bucket_name)
            
            # Test read operations
            articles = self.get_articles()
            media = self.get_media()
            
            return {
                'status': 'healthy',
                'bucket_accessible': True,
                'articles_readable': True,
                'media_readable': True,
                'articles_count': len(articles),
                'media_count': len(media),
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            return {
                'status': 'unhealthy',
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
