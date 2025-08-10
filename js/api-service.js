// API Service for communicating with Python Flask backend
class ApiService {
    constructor() {
        this.baseURL = 'http://localhost:3001/api';
        this.isApiAvailable = false;
        this.initializationPromise = this.checkApiStatus();
    }

    async checkApiStatus() {
        try {
            const response = await fetch(`${this.baseURL}/articles`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            this.isApiAvailable = response.ok;
            console.log('📡 API Status:', this.isApiAvailable ? '✅ Available' : '❌ Unavailable');
        } catch (error) {
            this.isApiAvailable = false;
            console.warn('📡 API not available, falling back to localStorage:', error.message);
        }
        return this.isApiAvailable;
    }

    async waitForInitialization() {
        return await this.initializationPromise;
    }

    // Articles API
    async getArticles() {
        if (!this.isApiAvailable) {
            return this.fallbackGetArticles();
        }

        try {
            const response = await fetch(`${this.baseURL}/articles`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to fetch articles from API:', error);
            return this.fallbackGetArticles();
        }
    }

    async createArticle(article) {
        if (!this.isApiAvailable) {
            return this.fallbackCreateArticle(article);
        }

        try {
            const response = await fetch(`${this.baseURL}/articles`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(article)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to create article via API:', error);
            return this.fallbackCreateArticle(article);
        }
    }

    async updateArticle(id, article) {
        if (!this.isApiAvailable) {
            return this.fallbackUpdateArticle(id, article);
        }

        try {
            const response = await fetch(`${this.baseURL}/articles/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(article)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to update article via API:', error);
            return this.fallbackUpdateArticle(id, article);
        }
    }

    async saveArticlesToFile(articles) {
        if (!this.isApiAvailable) {
            throw new Error('API not available');
        }

        try {
            const response = await fetch(`${this.baseURL}/articles/save-file`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(articles)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to save articles to file:', error);
            throw error;
        }
    }

    async deleteArticle(id) {
        if (!this.isApiAvailable) {
            return this.fallbackDeleteArticle(id);
        }

        try {
            const response = await fetch(`${this.baseURL}/articles/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to delete article via API:', error);
            return this.fallbackDeleteArticle(id);
        }
    }

    // Media API
    async getMediaArticles() {
        if (!this.isApiAvailable) {
            return this.fallbackGetMedia();
        }

        try {
            const response = await fetch(`${this.baseURL}/media`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to fetch media from API:', error);
            return this.fallbackGetMedia();
        }
    }

    async addMediaArticle(media) {
        if (!this.isApiAvailable) {
            return this.fallbackCreateMedia(media);
        }

        try {
            const response = await fetch(`${this.baseURL}/media`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(media)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to create media via API:', error);
            return this.fallbackCreateMedia(media);
        }
    }

    async deleteMediaArticle(id) {
        if (!this.isApiAvailable) {
            return this.fallbackDeleteMedia(id);
        }

        try {
            const response = await fetch(`${this.baseURL}/media/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Failed to delete media via API:', error);
            return this.fallbackDeleteMedia(id);
        }
    }

    // Fallback methods (localStorage) with size management
    fallbackGetArticles() {
        try {
            const data = localStorage.getItem('facebook_articles') || '[]';
            const articles = JSON.parse(data);
            
            // Check localStorage usage and warn if approaching limits
            this.checkStorageUsage('facebook_articles', data.length);
            
            return articles;
        } catch (error) {
            console.error('Failed to parse articles from localStorage:', error);
            // Attempt recovery by clearing corrupted data
            this.handleStorageCorruption('facebook_articles');
            return [];
        }
    }

    fallbackCreateArticle(article) {
        try {
            const articles = this.fallbackGetArticles();
            const newArticle = {
                ...article,
                id: this.generateId('article'),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            // Check storage capacity before adding
            const estimatedSize = JSON.stringify(newArticle).length;
            if (!this.checkStorageCapacity(estimatedSize)) {
                // Auto-cleanup old articles if storage is full
                this.performStorageCleanup(articles);
            }
            
            articles.unshift(newArticle);
            
            // Limit articles in localStorage to prevent bloat
            const maxLocalArticles = 50; // Configurable limit
            if (articles.length > maxLocalArticles) {
                articles.splice(maxLocalArticles);
                console.warn(`📦 localStorage: Trimmed to ${maxLocalArticles} articles to prevent storage issues`);
            }
            
            localStorage.setItem('facebook_articles', JSON.stringify(articles));
            return newArticle;
        } catch (error) {
            console.error('Failed to create article in localStorage:', error);
            // If storage is full, try emergency cleanup
            this.emergencyStorageCleanup();
            throw error;
        }
    }

    fallbackUpdateArticle(id, updates) {
        try {
            const articles = this.fallbackGetArticles();
            const index = articles.findIndex(article => article.id === id);
            if (index !== -1) {
                articles[index] = { ...articles[index], ...updates, updatedAt: new Date().toISOString() };
                localStorage.setItem('facebook_articles', JSON.stringify(articles));
                return articles[index];
            }
            throw new Error('Article not found');
        } catch (error) {
            console.error('Failed to update article in localStorage:', error);
            throw error;
        }
    }

    fallbackDeleteArticle(id) {
        try {
            const articles = this.fallbackGetArticles();
            const filteredArticles = articles.filter(article => article.id !== id);
            localStorage.setItem('facebook_articles', JSON.stringify(filteredArticles));
            return { success: true };
        } catch (error) {
            console.error('Failed to delete article from localStorage:', error);
            throw error;
        }
    }

    fallbackGetMedia() {
        try {
            return JSON.parse(localStorage.getItem('media_articles') || '[]');
        } catch (error) {
            console.error('Failed to parse media from localStorage:', error);
            return [];
        }
    }

    fallbackCreateMedia(media) {
        try {
            const mediaList = this.fallbackGetMedia();
            const newMedia = {
                ...media,
                id: this.generateId('media'),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            mediaList.unshift(newMedia);
            localStorage.setItem('media_articles', JSON.stringify(mediaList));
            return newMedia;
        } catch (error) {
            console.error('Failed to create media in localStorage:', error);
            throw error;
        }
    }

    fallbackDeleteMedia(id) {
        try {
            const mediaList = this.fallbackGetMedia();
            const filteredMedia = mediaList.filter(media => media.id !== id);
            localStorage.setItem('media_articles', JSON.stringify(filteredMedia));
            return { success: true };
        } catch (error) {
            console.error('Failed to delete media from localStorage:', error);
            throw error;
        }
    }

    // Utility methods
    generateId(prefix = 'item') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Storage management utilities
    checkStorageUsage(key, dataSize) {
        const totalUsage = this.getLocalStorageSize();
        const maxSize = 5 * 1024 * 1024; // 5MB typical browser limit
        const usagePercent = (totalUsage / maxSize) * 100;
        
        if (usagePercent > 80) {
            console.warn(`⚠️ localStorage usage: ${usagePercent.toFixed(1)}% (${(totalUsage/1024).toFixed(1)}KB)`);
            
            if (usagePercent > 95) {
                console.error('🚨 localStorage nearly full! Consider API server or data cleanup.');
            }
        }
    }

    checkStorageCapacity(additionalSize) {
        const currentSize = this.getLocalStorageSize();
        const maxSize = 5 * 1024 * 1024; // 5MB
        return (currentSize + additionalSize) < (maxSize * 0.9); // 90% threshold
    }

    getLocalStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return total;
    }

    performStorageCleanup(articles) {
        // Remove oldest articles (keep newest 30)
        if (articles.length > 30) {
            articles.splice(30);
            console.info('🧹 Auto-cleanup: Removed old articles to free storage space');
        }
    }

    emergencyStorageCleanup() {
        try {
            // Remove non-essential data first
            const nonEssentialKeys = ['temp_', 'cache_', 'debug_'];
            
            for (let key in localStorage) {
                if (nonEssentialKeys.some(prefix => key.startsWith(prefix))) {
                    localStorage.removeItem(key);
                }
            }
            
            console.info('🚨 Emergency cleanup: Removed temporary data');
        } catch (error) {
            console.error('Failed emergency cleanup:', error);
        }
    }

    handleStorageCorruption(key) {
        console.warn(`🔧 Attempting to recover corrupted ${key} data`);
        try {
            localStorage.removeItem(key);
            localStorage.setItem(key, '[]');
            console.info(`✅ Recovered ${key} with empty array`);
        } catch (error) {
            console.error(`❌ Failed to recover ${key}:`, error);
        }
    }

    // Health check
    async healthCheck() {
        await this.checkApiStatus();
        const storageSize = this.getLocalStorageSize();
        const maxSize = 5 * 1024 * 1024;
        
        return {
            apiAvailable: this.isApiAvailable,
            baseURL: this.baseURL,
            localStorage: {
                used: `${(storageSize/1024).toFixed(1)}KB`,
                percentage: `${((storageSize/maxSize)*100).toFixed(1)}%`,
                articlesCount: this.fallbackGetArticles().length,
                mediaCount: this.fallbackGetMedia().length
            },
            timestamp: new Date().toISOString(),
            recommendation: this.getStorageRecommendation(storageSize, maxSize)
        };
    }

    getStorageRecommendation(used, max) {
        const percentage = (used / max) * 100;
        
        if (percentage < 50) {
            return "✅ Storage healthy";
        } else if (percentage < 80) {
            return "⚠️ Consider using API server for better performance";
        } else if (percentage < 95) {
            return "🚨 Storage nearly full - API server strongly recommended";
        } else {
            return "💥 Storage critical - API server required";
        }
    }

    // Legacy method compatibility
    async addArticle(articleData) {
        return this.createArticle(articleData);
    }
}

// Export singleton instance
const apiService = new ApiService();

// Make it globally available
if (typeof window !== 'undefined') {
    window.apiService = apiService;
}

console.log('📡 API Service initialized and available globally');
