/**
 * Enhanced localStorage solution with synchronization capabilities
 * This provides a better alternative to server APIs for small-scale applications
 */

class EnhancedStorage {
    constructor() {
        this.articlesKey = 'kakamma_articles';
        this.mediaKey = 'kakamma_media';
        this.syncKey = 'kakamma_sync_data';
        this.lastSyncKey = 'kakamma_last_sync';
    }

    // Get all articles
    getArticles() {
        try {
            return JSON.parse(localStorage.getItem(this.articlesKey) || '[]');
        } catch (error) {
            console.error('Error reading articles:', error);
            return [];
        }
    }

    // Save articles
    saveArticles(articles) {
        try {
            localStorage.setItem(this.articlesKey, JSON.stringify(articles));
            this.updateSyncTimestamp();
            return true;
        } catch (error) {
            console.error('Error saving articles:', error);
            return false;
        }
    }

    // Add article
    addArticle(articleData) {
        const articles = this.getArticles();
        const newArticle = {
            ...articleData,
            id: `article_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        articles.unshift(newArticle);
        this.saveArticles(articles);
        return newArticle;
    }

    // Update article
    updateArticle(id, updateData) {
        const articles = this.getArticles();
        const articleIndex = articles.findIndex(a => a.id === id);
        
        if (articleIndex === -1) {
            return null;
        }
        
        articles[articleIndex] = {
            ...articles[articleIndex],
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        
        this.saveArticles(articles);
        return articles[articleIndex];
    }

    // Delete article
    deleteArticle(id) {
        const articles = this.getArticles();
        const filteredArticles = articles.filter(a => a.id !== id);
        
        if (filteredArticles.length !== articles.length) {
            this.saveArticles(filteredArticles);
            return true;
        }
        
        return false;
    }

    // Export all data for sharing/backup
    exportAllData() {
        const data = {
            articles: this.getArticles(),
            media: this.getMediaArticles(),
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kakamma-kaburlu-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Import data from backup
    importAllData(jsonData) {
        try {
            const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
            
            if (data.articles) {
                this.saveArticles(data.articles);
            }
            
            if (data.media) {
                this.saveMediaArticles(data.media);
            }
            
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // Media articles methods
    getMediaArticles() {
        try {
            return JSON.parse(localStorage.getItem(this.mediaKey) || '[]');
        } catch (error) {
            console.error('Error reading media articles:', error);
            return [];
        }
    }

    saveMediaArticles(media) {
        try {
            localStorage.setItem(this.mediaKey, JSON.stringify(media));
            this.updateSyncTimestamp();
            return true;
        } catch (error) {
            console.error('Error saving media articles:', error);
            return false;
        }
    }

    addMediaArticle(mediaData) {
        const media = this.getMediaArticles();
        const newMedia = {
            ...mediaData,
            id: `media_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        media.unshift(newMedia);
        this.saveMediaArticles(media);
        return newMedia;
    }

    deleteMediaArticle(id) {
        const media = this.getMediaArticles();
        const filteredMedia = media.filter(m => m.id !== id);
        
        if (filteredMedia.length !== media.length) {
            this.saveMediaArticles(filteredMedia);
            return true;
        }
        
        return false;
    }

    // Sync functionality for sharing data via URLs or QR codes
    generateShareableData() {
        const data = {
            articles: this.getArticles(),
            media: this.getMediaArticles(),
            timestamp: Date.now()
        };
        
        // Compress and encode data for URL sharing
        const compressed = JSON.stringify(data);
        const encoded = btoa(unescape(encodeURIComponent(compressed)));
        
        return encoded;
    }

    loadFromShareableData(encodedData) {
        try {
            const decoded = decodeURIComponent(escape(atob(encodedData)));
            const data = JSON.parse(decoded);
            
            if (confirm('This will replace all current data. Continue?')) {
                this.saveArticles(data.articles || []);
                this.saveMediaArticles(data.media || []);
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Error loading shareable data:', error);
            return false;
        }
    }

    // Utility methods
    updateSyncTimestamp() {
        localStorage.setItem(this.lastSyncKey, Date.now().toString());
    }

    getLastSyncTime() {
        const timestamp = localStorage.getItem(this.lastSyncKey);
        return timestamp ? new Date(parseInt(timestamp)) : null;
    }

    clearAllData() {
        if (confirm('Are you sure you want to delete ALL data? This cannot be undone!')) {
            localStorage.removeItem(this.articlesKey);
            localStorage.removeItem(this.mediaKey);
            localStorage.removeItem(this.syncKey);
            localStorage.removeItem(this.lastSyncKey);
            return true;
        }
        return false;
    }

    // Get storage usage info
    getStorageInfo() {
        const articles = this.getArticles();
        const media = this.getMediaArticles();
        
        return {
            totalArticles: articles.length,
            totalMedia: media.length,
            lastSync: this.getLastSyncTime(),
            storageUsed: this.calculateStorageSize()
        };
    }

    calculateStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith('kakamma_')) {
                total += localStorage[key].length;
            }
        }
        return `${(total / 1024).toFixed(2)} KB`;
    }
}

// Export for global use
window.EnhancedStorage = EnhancedStorage;
window.enhancedStorage = new EnhancedStorage();
