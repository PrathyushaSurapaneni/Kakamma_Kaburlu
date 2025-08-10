/**
 * Article System - Manages articles and Facebook posts
 * Handles CRUD operations, storage, and display
 */

class Article {
    constructor(data) {
        this.id = data.id || this.generateId();
        this.title = data.title || '';
        this.content = data.content || '';
        this.excerpt = data.excerpt || this.generateExcerpt(data.content);
        this.type = data.type || 'regular'; // 'regular', 'facebook', or 'embedded'
        this.imageUrl = data.imageUrl || '';
        this.facebookUrl = data.facebookUrl || '';
        this.facebookPostId = data.facebookPostId || '';
        this.embedCode = data.embedCode || ''; // For embedded content
        this.embedSource = data.embedSource || ''; // Platform source (instagram, twitter, etc.)
        this.author = data.author || 'Admin';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
        this.published = data.published !== undefined ? data.published : true;
        this.showContent = data.showContent !== undefined ? data.showContent : true; // New option to show/hide content
        this.showDate = data.showDate !== undefined ? data.showDate : true; // New option to show/hide date
        this.tags = data.tags || [];
    }

    generateId() {
        return 'article_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateExcerpt(content, maxLength = 150) {
        if (!content) return '';
        const text = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    extractFacebookPostId(url) {
        if (!url) return '';
        
        // Extract post ID from various Facebook URL formats
        const patterns = [
            /posts\/(\d+)/,
            /posts\/pfbid[\w]+/,
            /permalink\/(\d+)/,
            /story_fbid=(\d+)/
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1] || match[0];
        }
        
        return url; // Return original if no pattern matches
    }

    update(data) {
        Object.keys(data).forEach(key => {
            if (key !== 'id' && key !== 'createdAt') {
                this[key] = data[key];
            }
        });
        this.updatedAt = new Date().toISOString();
        if (this.type === 'facebook' && this.facebookUrl) {
            this.facebookPostId = this.extractFacebookPostId(this.facebookUrl);
        }
    }

    toJSON() {
        return {
            id: this.id,
            title: this.title,
            content: this.content,
            excerpt: this.excerpt,
            type: this.type,
            imageUrl: this.imageUrl,
            facebookUrl: this.facebookUrl,
            facebookPostId: this.facebookPostId,
            embedCode: this.embedCode,
            embedSource: this.embedSource,
            author: this.author,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            published: this.published,
            showContent: this.showContent,
            showDate: this.showDate,
            tags: this.tags
        };
    }
}

class ArticleManager {
    constructor() {
        this.articles = [];
        this.storageKey = 'kakamma_articles'; // Keep for fallback/migration
        this.useAPI = true; // Flag to use API instead of localStorage
        this.isInitialized = false;
        this.initPromise = this.init();
    }

    async init() {
        if (this.isInitialized) {
            return; // Already initialized
        }
        
        console.log('🚀 ArticleManager init starting...');
        
        // Wait for API service to initialize if available
        if (this.useAPI && window.apiService) {
            console.log('📡 Waiting for API service initialization...');
            await window.apiService.waitForInitialization();
            console.log('📡 API service initialization complete:', window.apiService.isApiAvailable);
        }
        
        // Always try to load from articles.json first (shared file)
        const fileLoaded = await this.loadFromFile();
        console.log('📄 File loading result:', fileLoaded);
        
        // Fallback to API if file loading fails
        if (this.articles.length === 0 && this.useAPI && window.apiService && window.apiService.isApiAvailable) {
            console.log('📡 Trying API fallback...');
            await this.loadFromAPI();
        }
        
        // Final fallback to localStorage
        if (this.articles.length === 0) {
            console.log('💾 Trying localStorage fallback...');
            this.loadFromStorage();
        }
        
        // Add default Facebook post if no articles exist
        if (this.articles.length === 0) {
            console.log('➕ Adding default Facebook posts...');
            this.addDefaultFacebookPost();
        }
        
        console.log('✅ ArticleManager init complete. Total articles:', this.articles.length);
        console.log('📊 Article types:', this.articles.map(a => ({ title: a.title, type: a.type, published: a.published })));
        this.isInitialized = true;
    }

    addDefaultFacebookPost() {
        const defaultPosts = [
            {
                title: 'Featured Facebook Post',
                content: 'This is our featured Facebook post from the community. Stay connected with us for more updates and engaging content.',
                type: 'facebook',
                facebookUrl: 'https://www.facebook.com/ramadevi.jasty.9/posts/pfbid02JZfYVSr8uY5Cvod1WsSNMeL8AX46TWiN8kNiMgYK9pc1K8ugYBrw13VkS5pRQhVRl',
                author: 'Community',
                tags: ['featured', 'community'],
                imageUrl: 'https://via.placeholder.com/300x200/9b59b6/white?text=Featured+Post'
            },
            {
                title: 'Community Updates',
                content: 'Latest updates from our Telugu literary community. Join us for discussions about literature, culture, and stories that matter to our community.',
                type: 'facebook',
                facebookUrl: 'https://www.facebook.com/ramadevi.jasty.9/posts/pfbid034SNSf3ZpgnGz1pQcAGMn828icyqEGRoBmDAae4D6sN1KF83UMT1v6xXEt68k8t8xl',
                author: 'Admin',
                tags: ['community', 'updates', 'telugu'],
                showContent: true,
                showDate: true
            },
            {
                title: 'Literary Discussion',
                content: 'Join our ongoing discussion about contemporary Telugu literature and its impact on modern society. Share your thoughts and perspectives.',
                type: 'regular',
                author: 'Literary Team',
                tags: ['literature', 'discussion', 'telugu'],
                imageUrl: 'https://via.placeholder.com/300x200/8e44ad/white?text=Literature'
            }
        ];
        
        defaultPosts.forEach(postData => {
            const post = new Article(postData);
            this.articles.push(post);
        });
        
        this.saveToStorage();
        console.log('✅ Default Facebook posts added');
    }

    async loadFromFile() {
        try {
            console.log('🔄 Attempting to load from articles.json...');
            const response = await fetch('./data/articles.json');
            console.log('📡 Fetch response status:', response.status, response.ok);
            
            if (response.ok) {
                const data = await response.json();
                console.log('📄 Raw data from articles.json:', data);
                this.articles = data.map(item => new Article(item));
                console.log(`📄 Loaded ${this.articles.length} articles from articles.json`);
                console.log('📄 Articles loaded:', this.articles.map(a => ({ id: a.id, title: a.title, type: a.type })));
                return true;
            } else {
                console.log('📄 articles.json not found, will create new one');
                return false;
            }
        } catch (error) {
            console.log('📄 Could not load articles.json:', error.message);
            return false;
        }
    }

    async loadFromAPI() {
        try {
            if (!window.apiService) {
                console.warn('API Service not available, falling back to localStorage');
                this.loadFromStorage();
                return;
            }
            
            const articlesData = await window.apiService.getArticles();
            this.articles = articlesData.map(data => new Article(data));
            console.log(`📡 Loaded ${this.articles.length} articles from API`);
        } catch (error) {
            console.error('❌ Error loading articles from API:', error);
            console.log('📦 Falling back to localStorage');
            this.loadFromStorage();
        }
    }

    loadFromStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                this.articles = data.map(item => new Article(item));
                console.log(`📚 Loaded ${this.articles.length} articles from storage`);
            }
        } catch (error) {
            console.error('❌ Error loading articles from storage:', error);
            this.articles = [];
        }
    }

    async saveToStorage() {
        try {
            const data = this.articles.map(article => article.toJSON());
            
            // Primary: Save to articles.json (shared across all ports)
            await this.saveToFile(data);
            
            // Backup: Also save to localStorage for quick access
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            
            console.log(`💾 Saved ${this.articles.length} articles to articles.json & localStorage`);
        } catch (error) {
            console.error('❌ Error saving articles:', error);
        }
    }

    async saveToFile(data) {
        try {
            // For static file serving, we need to write to the actual file
            // This will require the Flask API to be running
            if (window.apiService) {
                await window.apiService.saveArticlesToFile(data);
            } else {
                // Direct file write (when API not available)
                console.log('⚠️ API not available - articles saved to localStorage only');
                console.log('📝 To persist across ports, please start the Flask API server');
            }
        } catch (error) {
            console.log('📄 Could not save to articles.json, using localStorage only:', error.message);
        }
    }

    async addArticle(articleData) {
        if (this.useAPI && window.apiService && window.apiService.isApiAvailable) {
            try {
                console.log('🔄 Adding article via API:', articleData.title);
                const savedArticle = await window.apiService.addArticle(articleData);
                const article = new Article(savedArticle);
                this.articles.unshift(article); // Add to beginning of local array
                console.log(`✅ Added article via API: "${article.title}"`);
                
                // Try to save to file as well for immediate cross-port access
                try {
                    await this.saveToFile();
                    console.log('💾 Article also saved to articles.json file');
                } catch (fileError) {
                    console.warn('⚠️ Could not save to file:', fileError.message);
                }
                
                return article;
            } catch (error) {
                console.error('❌ Error saving article via API:', error);
                console.log('📦 Falling back to localStorage');
            }
        } else {
            console.log('📡 API not available, using localStorage only');
        }
        
        // Fallback to localStorage
        const article = new Article(articleData);
        this.articles.unshift(article);
        this.saveToStorage();
        console.log(`✅ Added article to localStorage: "${article.title}"`);
        return article;
    }

    addFacebookPost(url, title = '', content = '', imageUrl = '') {
        // Generate title if not provided
        if (!title) {
            title = 'Facebook Post - ' + new Date().toLocaleDateString();
        }

        // Generate content if not provided
        if (!content) {
            content = 'Check out this interesting post from our Facebook community.';
        }

        const postData = {
            title,
            content,
            type: 'facebook',
            facebookUrl: url,
            imageUrl,
            tags: ['facebook', 'community']
        };

        return this.addArticle(postData);
    }

    addEmbeddedContent(title, description = '', embedCode = '', source = '', imageUrl = '', tags = []) {
        // Generate title if not provided
        if (!title) {
            title = 'Embedded Content - ' + new Date().toLocaleDateString();
        }

        // Generate content if not provided
        if (!description) {
            description = 'Check out this embedded content from our community.';
        }

        const embedData = {
            title,
            content: description,
            type: 'embedded',
            embedCode,
            embedSource: source,
            imageUrl,
            tags: [...tags, 'embedded', source].filter(tag => tag)
        };

        return this.addArticle(embedData);
    }

    getArticle(id) {
        return this.articles.find(article => article.id === id);
    }

    getAllArticles(publishedOnly = true) {
        const articles = publishedOnly 
            ? this.articles.filter(article => article.published)
            : this.articles;
        
        return articles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    getArticlesByType(type, publishedOnly = true) {
        return this.getAllArticles(publishedOnly).filter(article => article.type === type);
    }

    async updateArticle(id, updateData) {
        const article = this.getArticle(id);
        if (!article) {
            console.error(`❌ Article not found: ${id}`);
            return null;
        }

        if (this.useAPI && window.apiService) {
            try {
                const updatedArticle = await window.apiService.updateArticle(id, updateData);
                article.update(updateData);
                console.log(`✅ Updated article via API: "${article.title}"`);
                return article;
            } catch (error) {
                console.error('❌ Error updating article via API:', error);
                console.log('📦 Falling back to localStorage');
            }
        }
        
        // Fallback to localStorage
        article.update(updateData);
        this.saveToStorage();
        console.log(`✅ Updated article in localStorage: "${article.title}"`);
        return article;
    }

    async deleteArticle(id) {
        const index = this.articles.findIndex(article => article.id === id);
        if (index === -1) {
            console.error(`❌ Article not found: ${id}`);
            return false;
        }

        const deletedArticle = this.articles[index];

        if (this.useAPI && window.apiService) {
            try {
                await window.apiService.deleteArticle(id);
                this.articles.splice(index, 1);
                console.log(`🗑️ Deleted article via API: "${deletedArticle.title}"`);
                return true;
            } catch (error) {
                console.error('❌ Error deleting article via API:', error);
                console.log('📦 Falling back to localStorage');
            }
        }
        
        // Fallback to localStorage
        this.articles.splice(index, 1);
        this.saveToStorage();
        console.log(`🗑️ Deleted article from localStorage: "${deletedArticle.title}"`);
        return true;
    }

    searchArticles(query, publishedOnly = true) {
        const articles = this.getAllArticles(publishedOnly);
        const lowerQuery = query.toLowerCase();
        
        return articles.filter(article => 
            article.title.toLowerCase().includes(lowerQuery) ||
            article.content.toLowerCase().includes(lowerQuery) ||
            article.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
    }

    getArticleStats() {
        const total = this.articles.length;
        const published = this.articles.filter(a => a.published).length;
        const facebook = this.articles.filter(a => a.type === 'facebook').length;
        const regular = this.articles.filter(a => a.type === 'regular').length;

        return {
            total,
            published,
            draft: total - published,
            facebook,
            regular
        };
    }

    exportArticles() {
        const data = {
            exported: new Date().toISOString(),
            version: '1.0',
            articles: this.articles.map(article => article.toJSON())
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { 
            type: 'application/json' 
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kakamma-articles-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('📤 Articles exported successfully');
    }

    importArticles(jsonData) {
        try {
            const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
            
            if (data.articles && Array.isArray(data.articles)) {
                const importedArticles = data.articles.map(item => new Article(item));
                
                // Merge with existing articles (avoid duplicates by ID)
                const existingIds = new Set(this.articles.map(a => a.id));
                const newArticles = importedArticles.filter(a => !existingIds.has(a.id));
                
                this.articles = [...this.articles, ...newArticles];
                this.saveToStorage();
                
                console.log(`📥 Imported ${newArticles.length} new articles`);
                return newArticles.length;
            } else {
                throw new Error('Invalid import data format');
            }
        } catch (error) {
            console.error('❌ Error importing articles:', error);
            throw error;
        }
    }

    async forceRefresh() {
        console.log('🔄 Force refreshing articles from backend...');
        
        // Reset initialization flag to force reload
        this.isInitialized = false;
        this.articles = [];
        
        // Re-initialize to load fresh data
        await this.init();
        
        console.log('✅ Force refresh complete. Articles loaded:', this.articles.length);
        return this.articles;
    }

    clearAllArticles() {
        this.articles = [];
        this.saveToStorage();
        console.log('🗑️ All articles cleared');
    }
}

// Global article manager instance
let articleManager = null;

// Initialize article manager
function initializeArticleManager() {
    if (!articleManager) {
        articleManager = new ArticleManager();
        console.log('🚀 Article Manager initialized');
    }
    return articleManager;
}

// Get article manager instance
function getArticleManager() {
    return articleManager || initializeArticleManager();
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeArticleManager);
} else {
    initializeArticleManager();
}

// Export for use in other scripts
window.ArticleManager = ArticleManager;
window.Article = Article;
window.getArticleManager = getArticleManager;
