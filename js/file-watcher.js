/**
 * File Watcher System for Real-time Content Updates
 * Monitors articles.json for changes and updates the UI automatically
 */

class FileWatcher {
    constructor() {
        this.isWatching = false;
        this.pollingInterval = 5000; // Check every 5 seconds
        this.lastModified = null;
        this.intervalId = null;
        
        // Fallback polling for when file timestamp isn't available
        this.hashCheckInterval = 15000; // Check content hash every 15 seconds
        this.lastContentHash = null;
        this.hashIntervalId = null;
    }

    async startWatching() {
        if (this.isWatching) {
            console.log('📡 File watcher already running');
            return;
        }

        console.log('🚀 Starting file watcher for real-time updates...');
        this.isWatching = true;

        // Initial state
        await this.updateLastModified();
        await this.updateContentHash();

        // Start timestamp-based polling
        this.intervalId = setInterval(() => {
            this.checkForChanges();
        }, this.pollingInterval);

        // Start content-based polling as fallback
        this.hashIntervalId = setInterval(() => {
            this.checkContentChanges();
        }, this.hashCheckInterval);

        console.log('✅ File watcher started successfully');
    }

    stopWatching() {
        if (!this.isWatching) return;

        console.log('🛑 Stopping file watcher...');
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        if (this.hashIntervalId) {
            clearInterval(this.hashIntervalId);
            this.hashIntervalId = null;
        }

        this.isWatching = false;
        console.log('✅ File watcher stopped');
    }

    async updateLastModified() {
        try {
            const response = await fetch('/data/articles.json', {
                method: 'HEAD',
                cache: 'no-cache'
            });
            
            const lastModified = response.headers.get('last-modified');
            if (lastModified) {
                this.lastModified = new Date(lastModified);
                console.log('📅 Updated last modified:', this.lastModified.toISOString());
            }
        } catch (error) {
            console.warn('⚠️ Could not get file timestamp:', error.message);
        }
    }

    async updateContentHash() {
        try {
            const response = await fetch('/data/articles.json', {
                cache: 'no-cache'
            });
            
            if (response.ok) {
                const content = await response.text();
                this.lastContentHash = this.simpleHash(content);
                console.log('🔐 Updated content hash:', this.lastContentHash);
            }
        } catch (error) {
            console.warn('⚠️ Could not get content hash:', error.message);
        }
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString();
    }

    async checkForChanges() {
        try {
            const response = await fetch('/data/articles.json', {
                method: 'HEAD',
                cache: 'no-cache'
            });
            
            const lastModified = response.headers.get('last-modified');
            if (!lastModified || !this.lastModified) {
                return; // Can't compare timestamps
            }

            const fileModified = new Date(lastModified);
            
            if (fileModified > this.lastModified) {
                console.log('🔄 File change detected via timestamp!');
                console.log('Previous:', this.lastModified.toISOString());
                console.log('Current:', fileModified.toISOString());
                
                this.lastModified = fileModified;
                await this.notifyChange('timestamp');
            }
        } catch (error) {
            console.warn('⚠️ Timestamp check failed:', error.message);
        }
    }

    async checkContentChanges() {
        try {
            const response = await fetch('/data/articles.json', {
                cache: 'no-cache'
            });
            
            if (response.ok) {
                const content = await response.text();
                const currentHash = this.simpleHash(content);
                
                if (this.lastContentHash && currentHash !== this.lastContentHash) {
                    console.log('🔄 File change detected via content hash!');
                    console.log('Previous hash:', this.lastContentHash);
                    console.log('Current hash:', currentHash);
                    
                    this.lastContentHash = currentHash;
                    await this.notifyChange('content');
                }
            }
        } catch (error) {
            console.warn('⚠️ Content hash check failed:', error.message);
        }
    }

    async notifyChange(detectionMethod) {
        console.log(`📢 Article file changed (detected via ${detectionMethod}), updating UI...`);
        
        try {
            // Show user notification
            this.showChangeNotification();
            
            // Trigger refresh through existing broadcast system
            localStorage.setItem('broadcast_refresh', Date.now().toString());
            localStorage.removeItem('broadcast_refresh');
            
            // Direct refresh if we have WebsiteManager
            if (window.websiteManager && typeof window.websiteManager.handleBroadcastRefresh === 'function') {
                await window.websiteManager.handleBroadcastRefresh();
            }
            
            console.log('✅ UI updated successfully');
        } catch (error) {
            console.error('❌ Error updating UI:', error);
        }
    }

    showChangeNotification() {
        // Create or update notification
        let notification = document.getElementById('file-change-notification');
        
        if (!notification) {
            notification = document.createElement('div');
            notification.id = 'file-change-notification';
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #4CAF50;
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 10000;
                font-family: 'Segoe UI', system-ui, sans-serif;
                font-size: 14px;
                opacity: 0;
                transition: opacity 0.3s ease;
                max-width: 300px;
            `;
            document.body.appendChild(notification);
        }

        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <span>🔄</span>
                <span>Content updated automatically!</span>
            </div>
        `;

        // Show with animation
        setTimeout(() => {
            notification.style.opacity = '1';
        }, 100);

        // Hide after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Status methods for debugging
    getStatus() {
        return {
            isWatching: this.isWatching,
            pollingInterval: this.pollingInterval,
            lastModified: this.lastModified,
            lastContentHash: this.lastContentHash,
            timestampPolling: !!this.intervalId,
            contentPolling: !!this.hashIntervalId
        };
    }

    setPollingInterval(milliseconds) {
        this.pollingInterval = Math.max(1000, milliseconds); // Minimum 1 second
        
        if (this.isWatching) {
            // Restart with new interval
            this.stopWatching();
            this.startWatching();
        }
        
        console.log(`⏱️ Polling interval set to ${this.pollingInterval}ms`);
    }
}

// Global instance
window.fileWatcher = new FileWatcher();

// Auto-start on page load
document.addEventListener('DOMContentLoaded', () => {
    // Start after a brief delay to let other systems initialize
    setTimeout(() => {
        window.fileWatcher.startWatching();
    }, 2000);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.fileWatcher) {
        window.fileWatcher.stopWatching();
    }
});

console.log('📡 File Watcher system loaded');
