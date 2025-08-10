// API Service for communicating with Python Flask backend
class ApiService {
    constructor() {
        this.baseURL = 'http://localhost:3001/api';
        this.isApiAvailable = false;
        this.checkApiStatus();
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
            console.log('API Status:', this.isApiAvailable ? '✅ Available' : '❌ Unavailable');
        } catch (error) {
            this.isApiAvailable = false;
            console.warn('API not available, falling back to localStorage:', error.message);
        }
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

    // Fallback methods (localStorage)
    fallbackGetArticles() {
        try {
            return JSON.parse(localStorage.getItem('facebook_articles') || '[]');
        } catch (error) {
            console.error('Failed to parse articles from localStorage:', error);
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
            articles.unshift(newArticle);
            localStorage.setItem('facebook_articles', JSON.stringify(articles));
            return newArticle;
        } catch (error) {
            console.error('Failed to create article in localStorage:', error);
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

    // Health check
    async healthCheck() {
        await this.checkApiStatus();
        return {
            apiAvailable: this.isApiAvailable,
            baseURL: this.baseURL,
            timestamp: new Date().toISOString()
        };
    }

    // Legacy method compatibility
    async addArticle(articleData) {
        return this.createArticle(articleData);
    }
}

// Export singleton instance
const apiService = new ApiService();
