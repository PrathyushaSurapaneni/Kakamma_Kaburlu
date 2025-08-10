# Real-time File Tracking System

## Overview
The Kakamma Kaburlu website now includes an advanced real-time file tracking system that automatically detects changes to `articles.json` and updates the UI without requiring manual page refreshes.

## How It Works

### 1. **Dual Detection Methods**
The system uses two complementary approaches to detect file changes:

**Timestamp-based Detection (Primary)**
- Polls HTTP `Last-Modified` headers every 5 seconds
- Most efficient method when server supports proper timestamps
- Detects file modifications with second-level precision

**Content Hash Detection (Fallback)**
- Compares content hash every 15 seconds
- Works even when timestamps are unreliable
- Ensures no changes are missed

### 2. **Current Tracking Mechanisms**

#### **Admin Panel Integration**
```javascript
// When admin adds/edits articles
await articleManager.addArticle(articleData);
broadcastRefresh(); // Notifies other browser tabs
```

#### **Cross-Tab Communication**
```javascript
// Uses localStorage events for instant cross-tab updates
localStorage.setItem('broadcast_refresh', Date.now().toString());
localStorage.removeItem('broadcast_refresh'); // Triggers event
```

#### **File Watcher System** (NEW)
```javascript
// Automatic polling for external file changes
const fileWatcher = new FileWatcher();
fileWatcher.startWatching(); // Monitors articles.json continuously
```

### 3. **Real-time Update Flow**

```
External File Change → File Watcher Detects → UI Notification → Content Refresh
     ↓                      ↓                     ↓                  ↓
articles.json          Polling/Hashing      Green notification   Fresh articles
  modified               detects change     "Content updated!"    loaded to page
```

### 4. **User Experience Features**

#### **Automatic Notifications**
- Green notification appears when content updates
- Shows for 3 seconds with smooth fade animation
- Non-intrusive, positioned at top-right

#### **Seamless Updates**
- No page flicker or jarring reloads
- Maintains scroll position and user context
- Works across all pages (home, Facebook posts, media stories)

#### **Cross-Tab Synchronization**
- Changes in admin panel instantly reflect in other tabs
- All browser tabs stay synchronized automatically

## Implementation Details

### **File Watcher Class Features**

```javascript
class FileWatcher {
    // Configuration options
    pollingInterval: 5000,     // 5 seconds for timestamps
    hashCheckInterval: 15000,  // 15 seconds for content hash
    
    // Methods
    startWatching()           // Begin monitoring
    stopWatching()           // Stop monitoring
    setPollingInterval(ms)   // Adjust frequency
    getStatus()             // Debug information
    showChangeNotification() // User feedback
}
```

### **Integration Points**

1. **HTML Files**: File watcher script included in all pages
2. **WebsiteManager**: Handles broadcast refresh events
3. **ArticleManager**: Force refresh capability for clean reloads
4. **API Integration**: Works with unified Flask API endpoints

## Configuration

### **Adjusting Poll Intervals**
```javascript
// Set faster polling for development
window.fileWatcher.setPollingInterval(2000); // 2 seconds

// Check current status
console.log(window.fileWatcher.getStatus());
```

### **Debug Information**
The file watcher provides comprehensive logging:
- `📡 File Watcher system loaded`
- `🚀 Starting file watcher for real-time updates...`
- `🔄 File change detected via timestamp!`
- `📢 Article file changed, updating UI...`
- `✅ UI updated successfully`

## Use Cases

### **Scenario 1: Admin Panel Usage**
1. Admin logs in and adds new Facebook post
2. `broadcastRefresh()` immediately notifies other tabs
3. All open browser tabs show new content instantly

### **Scenario 2: External File Modification**
1. Developer/API updates `articles.json` directly
2. File watcher detects change within 5-15 seconds
3. Users see notification and updated content automatically

### **Scenario 3: Cross-Port Development**
1. Website running on port 8000
2. API running on port 3001 updates articles
3. Website detects changes through file polling
4. Content updates seamlessly

## Technical Advantages

### **Performance Optimized**
- Uses HTTP HEAD requests for efficient timestamp checks
- Content hash only calculated when needed
- Automatic cleanup on page unload

### **Reliability**
- Dual detection methods ensure no missed changes
- Graceful error handling for network issues
- Continues working even if one method fails

### **User-Friendly**
- Visual feedback for all content updates
- No disruption to user workflow
- Maintains application state during updates

### **Developer-Friendly**
- Comprehensive logging for debugging
- Configurable polling intervals
- Status monitoring capabilities

## Browser Compatibility

The file watcher system uses modern web APIs:
- **fetch()** for HTTP requests
- **localStorage events** for cross-tab communication
- **setInterval()** for polling
- **DOM manipulation** for notifications

Compatible with all modern browsers (Chrome, Firefox, Safari, Edge).

## Production Considerations

### **Server Requirements**
- Web server must send proper `Last-Modified` headers
- CORS configuration for API endpoints
- Proper caching headers for optimal performance

### **Scaling Recommendations**
- Adjust polling intervals based on content update frequency
- Consider WebSocket implementation for high-frequency updates
- Monitor server load if many clients are polling

### **Security**
- File watcher only reads public JSON files
- No sensitive information exposed in polling
- Admin panel authentication remains separate

## Troubleshooting

### **Changes Not Detected**
1. Check browser console for file watcher logs
2. Verify server sends `Last-Modified` headers
3. Test content hash detection manually

### **Performance Issues**
1. Increase polling intervals: `setPollingInterval(10000)`
2. Check network tab for excessive requests
3. Verify server response times

### **Cross-Tab Issues**
1. Ensure localStorage is enabled
2. Check for popup blockers affecting storage events
3. Test in private/incognito mode

## Future Enhancements

1. **WebSocket Integration**: Real-time server push for instant updates
2. **Offline Support**: Cache management during connectivity issues  
3. **Update Batching**: Group multiple rapid changes together
4. **User Preferences**: Allow users to enable/disable auto-updates
5. **Differential Loading**: Only load changed articles, not full refresh

## Monitoring & Analytics

```javascript
// Get detailed status information
const status = window.fileWatcher.getStatus();
console.log('File Watcher Status:', status);

// Monitor update frequency
let updateCount = 0;
window.addEventListener('storage', (e) => {
    if (e.key === 'broadcast_refresh') {
        updateCount++;
        console.log(`Content updates detected: ${updateCount}`);
    }
});
```

This real-time tracking system ensures that your Kakamma Kaburlu website stays current with the latest content, providing a seamless experience for users while maintaining excellent performance and reliability.
