# S3 Mumbai Region Setup Guide
*Optimized for Indian Users - August 2025*

## 🌏 Why Asia Pacific (Mumbai) Region?

### Performance Benefits for Indian Users:
- **Latency**: ~10-50ms vs 200-300ms from US regions
- **Bandwidth**: Better connectivity through Indian ISPs
- **Compliance**: Data residency within India
- **Cost**: Competitive regional pricing

## 🚀 Step-by-Step S3 Setup

### Step 1: Create S3 Bucket
```bash
# Using AWS CLI (if installed)
aws s3 mb s3://your-kakamma-kaburlu-bucket --region ap-south-1

# Or use AWS Console:
# 1. Go to https://s3.console.aws.amazon.com/
# 2. Click "Create bucket"
# 3. Set Region to "Asia Pacific (Mumbai) ap-south-1"
# 4. Name: your-kakamma-kaburlu-bucket
```

### Step 2: Configure CORS for Web Access
```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "POST", "PUT", "DELETE", "HEAD"],
        "AllowedOrigins": [
            "http://localhost:8000",
            "http://localhost:8001", 
            "https://your-domain.com"
        ],
        "ExposeHeaders": ["ETag"]
    }
]
```

### Step 3: Set Bucket Policy (Public Read for Website)
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::your-kakamma-kaburlu-bucket/*"
        }
    ]
}
```

## 🔑 Environment Configuration

### Update your `.env` file:
```properties
# S3 Configuration (Mumbai Region)
AWS_ACCESS_KEY_ID=AKIA...your_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
S3_BUCKET_NAME=your-kakamma-kaburlu-bucket

# Flask Configuration
FLASK_ENV=production
FLASK_DEBUG=False
STORAGE_TYPE=s3
BACKUP_ENABLED=True
```

## 🏗️ Alternative Region Options (if Mumbai unavailable)

### Secondary Choices for Indian Users:
1. **Asia Pacific (Singapore)** - `ap-southeast-1`
   - Latency: ~60-80ms to India
   - Excellent connectivity to India

2. **Asia Pacific (Sydney)** - `ap-southeast-2`  
   - Latency: ~100-120ms to India
   - Good alternative option

3. **Middle East (Bahrain)** - `me-south-1`
   - Latency: ~80-100ms to India
   - Geographically closer than US/EU

## 💰 Cost Optimization Tips

### Mumbai Region Pricing (2025):
- **Storage**: ~$0.025 per GB/month
- **Requests**: ~$0.004 per 10,000 GET requests
- **Transfer**: Free within AWS, $0.09/GB to internet

### Cost Optimization:
```bash
# Use S3 Lifecycle policies for old data
# Enable S3 Intelligent Tiering
# Use CloudFront CDN for global performance
```

## 🔧 Testing Your Setup

### Verify Region Configuration:
```bash
# Test API connection
curl http://localhost:3001/api/status

# Check S3 connectivity
python3 -c "
import boto3
s3 = boto3.client('s3', region_name='ap-south-1')
try:
    s3.head_bucket(Bucket='your-bucket-name')
    print('✅ S3 Mumbai connection successful!')
except Exception as e:
    print(f'❌ Connection failed: {e}')
"
```

## 🌐 CDN Integration (Optional)

### CloudFront for Global Performance:
- Origin: Your S3 Mumbai bucket
- Edge Locations: Global (including major Indian cities)
- Benefits: Even faster access for Indian users
- Cost: Additional ~$0.085/GB for data transfer

## 📊 Expected Performance for Indian Users

### With Mumbai Region:
- **Mumbai**: 10-20ms latency
- **Delhi**: 30-40ms latency  
- **Bangalore**: 15-25ms latency
- **Chennai**: 20-30ms latency
- **Kolkata**: 40-50ms latency

### File Upload/Download Speeds:
- **Small files** (< 1MB): Near-instant
- **Images** (1-5MB): 1-3 seconds
- **Large files** (10MB+): 10-30 seconds (depending on user's connection)

## 🔒 Security Best Practices

### IAM User Setup:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::your-kakamma-kaburlu-bucket",
                "arn:aws:s3:::your-kakamma-kaburlu-bucket/*"
            ]
        }
    ]
}
```

## 🚀 Production Deployment Checklist

- [ ] S3 bucket created in `ap-south-1`
- [ ] CORS policy configured
- [ ] IAM user created with minimal permissions
- [ ] `.env` file updated with Mumbai region
- [ ] API tested with S3 connectivity
- [ ] Website tested from India
- [ ] Monitoring/logging enabled
- [ ] Backup strategy implemented

---

**Need Help?** The current system is production-ready for Mumbai region deployment! 🇮🇳
