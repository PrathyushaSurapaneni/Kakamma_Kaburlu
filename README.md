# Kakamma Kaburlu Website

A modern Telugu content website featuring Facebook posts integration and PDF media library management.

## Features

### 🎯 Core Functionality
- **Facebook Posts Integration**: Direct iframe embedding of Facebook posts without SDK dependencies
- **Media Library**: PDF document management with categorization and search
- **Admin Panel**: Complete content management system
- **Responsive Design**: Mobile-first approach with clean, modern UI

### 📱 Pages
- **Home Page** (`index.html`): Welcome page with hero section
- **Facebook Posts** (`facebook-posts.html`): Dynamic Facebook content display
- **Media Stories** (`media-stories.html`): PDF document library
- **Admin Panel** (`admin.html`): Content management interface

### ⚡ Key Features
- **Systematic Iframe Rendering**: 3-step process for consistent Facebook embed display
- **320px Iframe Width**: Optimized for mobile viewing
- **Fixed 500px Article Height**: Consistent card layout
- **3-Column Grid**: Desktop layout with responsive breakpoints
- **Admin Authentication**: Password-protected content management

## Technology Stack

### Frontend
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Modern styling with Flexbox and Grid layouts
- **Vanilla JavaScript**: ES6+ with modular architecture
- **No External Dependencies**: Pure web technologies

### Architecture
- **WebsiteManager**: Main application controller
- **ArticleManager**: Content and data management
- **AdminManager**: Administrative functionality

## File Structure

```
├── index.html              # Home page
├── facebook-posts.html     # Facebook content page
├── media-stories.html      # PDF library page
├── admin.html             # Admin panel
├── styles.css             # Main stylesheet
├── admin-styles.css       # Admin panel styles
├── js/
│   ├── main.js            # Main application logic
│   ├── article-system.js  # Content management system
│   └── admin.js           # Admin panel functionality
├── pdfs/                  # PDF documents storage
└── internal-header.jpg    # Hero background image
```

## Setup Instructions

### 1. Local Development
```bash
# Start local server
python3 -m http.server 8000

# Or use any other static file server
# Access at http://localhost:8000
```

### 2. Admin Access
- Click "Admin" button on any page
- Enter password: `admin123`
- Access admin panel for content management

### 3. Adding Facebook Posts
1. Go to Admin Panel → Facebook Posts tab
2. Paste Facebook post URL
3. Add title and description
4. Submit to publish

### 4. Managing PDF Documents
1. Go to Admin Panel → PDF Management tab
2. Select PDF file from dropdown
3. Add metadata (title, description, category)
4. Publish to media library

## Content Management

### Facebook Integration
- **Direct Iframe Embedding**: No Facebook SDK required
- **URL Processing**: Automatic conversion to Facebook plugins API
- **Responsive Display**: Optimized for mobile and desktop
- **View on Facebook Button**: Direct links to original posts

### PDF Management
- **File Upload**: Select from existing PDF files
- **Metadata**: Title, description, category, tags
- **Search & Filter**: Full-text search and category filtering
- **Download Links**: Direct PDF access with view options

### Article System
- **Regular Articles**: Standard blog-style content
- **Facebook Posts**: Social media integration
- **Embedded Content**: Custom embed code support
- **Draft/Publish**: Content visibility control

## Browser Support

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Features

- **Lazy Loading**: Iframes load only when needed
- **Local Storage**: Client-side data persistence
- **Minimal Dependencies**: Fast loading times
- **Optimized Images**: Compressed assets for web

## Security

- **Admin Authentication**: Password protection for admin features
- **XSS Prevention**: HTML escaping for user content
- **Content Validation**: Form input sanitization
- **Session Management**: Secure admin session handling

## Development Notes

### Iframe Systematic Rendering Process
1. **Content Processing**: Scan and extract iframe HTML
2. **Dedicated Embed Section**: Create structured embed containers
3. **URL Generation**: Use Facebook plugins API for reliable embedding

### Responsive Breakpoints
- **Desktop (1200px+)**: 3-column grid layout
- **Tablet (768px-1200px)**: 2-column grid layout
- **Mobile (under 768px)**: Single column layout

## Contributing

1. Follow existing code structure and naming conventions
2. Test on multiple browsers before submitting changes
3. Update documentation for new features
4. Maintain responsive design principles

## License

This project is part of the Kakamma Kaburlu content platform.
