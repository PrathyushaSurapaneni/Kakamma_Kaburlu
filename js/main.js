/**
 * Main JavaScript file for Kakamma Kaburlu website
 * Handles UI interactions, article display, and navigation
 */

class WebsiteManager {
    constructor() {
        this.currentPage = 1;
        this.articlesPerPage = 6;
        this.isLoading = false;
        this.adminLoggedIn = false;
        this.adminPassword = 'admin123'; // Change this in production
        
        this.init();
    }

    async init() {
        this.bindEvents();
        this.setupBroadcastListener(); // Listen for updates from admin panel
        
        // Load content based on current page
        const currentPage = this.getCurrentPage();
        
        if (currentPage === 'facebook-posts') {
            await this.loadArticles();
        } else if (currentPage === 'media-articles') {
            await this.loadMediaArticles();
            this.setupMediaFilters();
        }
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('facebook-posts.html')) return 'facebook-posts';
        if (path.includes('media-stories.html')) return 'media-articles';
        return 'home';
    }

    bindEvents() {
        // Hero navigation for smooth scrolling (exclude admin and external links)
        document.querySelectorAll('.hero-nav-link[href^="#"]:not([onclick])').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const href = anchor.getAttribute('href');
                
                // Skip if href is just '#' or empty
                if (href === '#' || href.length <= 1) {
                    return;
                }
                
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Load more articles button
        const loadMoreBtn = document.getElementById('load-more');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMoreArticles());
        }

        // Modal events
        this.bindModalEvents();
    }

    setupBroadcastListener() {
        // Listen for storage events (cross-tab communication)
        window.addEventListener('storage', (e) => {
            if (e.key === 'broadcast_refresh') {
                console.log('📻 Received content update broadcast, refreshing...');
                this.handleBroadcastRefresh();
            }
        });
        
        console.log('📻 Broadcast listener setup complete');
    }

    async handleBroadcastRefresh() {
        try {
            const currentPage = this.getCurrentPage();
            
            // Force refresh the ArticleManager to get fresh data
            const manager = getArticleManager();
            if (manager && manager.forceRefresh) {
                console.log('🔄 Force refreshing ArticleManager data...');
                await manager.forceRefresh();
            }
            
            if (currentPage === 'facebook-posts') {
                console.log('🔄 Refreshing Facebook posts...');
                await this.loadArticles();
            } else if (currentPage === 'media-articles') {
                console.log('🔄 Refreshing media articles...');
                await this.loadMediaArticles();
            }
            
            console.log('✅ Content refreshed successfully');
        } catch (error) {
            console.error('❌ Error refreshing content:', error);
        }
    }

    bindModalEvents() {
        // Close modal when clicking the X
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('close')) {
                this.closeModal();
            }
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('article-modal');
            const adminModal = document.getElementById('admin-modal');
            if (e.target === modal) {
                this.closeModal();
            }
            if (e.target === adminModal) {
                this.closeAdminModal();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                this.closeAdminModal();
            }
        });
    }

    closeModal() {
        const modal = document.getElementById('article-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    closeAdminModal() {
        const modal = document.getElementById('admin-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    showLoading(show) {
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.style.display = show ? 'flex' : 'none';
        }
    }

    showError(message) {
        const articlesGrid = document.getElementById('articles-grid');
        if (articlesGrid) {
            articlesGrid.innerHTML = `
                <div class="error-message">
                    <h3>Error</h3>
                    <p>${message}</p>
                </div>
            `;
        }
    }

    async loadArticles() {
        try {
            console.log('🔄 WebsiteManager.loadArticles() starting...');
            this.showLoading(true);
            
            const manager = getArticleManager();
            console.log('📊 Article manager obtained:', manager);
            console.log('📊 Manager articles count:', manager ? manager.articles.length : 'no manager');
            
            // Wait a bit for the manager to fully initialize if needed
            if (!manager || manager.articles.length === 0) {
                console.log('⏳ Waiting for article manager to initialize...');
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            
            const articles = manager.getAllArticles(true);
            console.log('📊 Got articles for display:', articles.length);
            console.log('📊 Article details:', articles.map(a => ({ title: a.title, type: a.type, published: a.published })));
            
            this.displayArticles(articles.slice(0, this.articlesPerPage));
            
            // Show load more button if there are more articles
            const loadMoreBtn = document.getElementById('load-more');
            if (loadMoreBtn) {
                loadMoreBtn.style.display = 
                    articles.length > this.articlesPerPage ? 'block' : 'none';
            }
            
        } catch (error) {
            console.error('Error loading articles:', error);
            this.showError('Failed to load articles. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    displayArticles(articles) {
        const articlesGrid = document.getElementById('articles-grid');
        if (!articlesGrid) return;

        // Clear loading indicator but keep existing articles for "load more"
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator && this.currentPage === 1) {
            loadingIndicator.remove();
        }

        if (this.currentPage === 1) {
            articlesGrid.innerHTML = '';
        }

        if (articles.length === 0 && this.currentPage === 1) {
            articlesGrid.innerHTML = `
                <div class="no-articles-message">
                    <h3>No Articles Yet</h3>
                    <p>Check back soon for new content!</p>
                </div>
            `;
            return;
        }

        articles.forEach((article) => {
            const articleElement = this.createArticleCard(article);
            articlesGrid.appendChild(articleElement);
        });
        
        // Articles loaded with direct iframe embedding
    }

    async loadMediaArticles() {
        try {
            this.showMediaLoading(true);
            
            // Load PDF articles from localStorage (added via admin panel)
            const mediaArticles = JSON.parse(localStorage.getItem('media_articles') || '[]');
            
            // Filter only published PDFs
            const publishedPdfs = mediaArticles.filter(article => article.published !== false);
            
            // If no PDFs added yet, show sample data from actual PDFs
            if (publishedPdfs.length === 0) {
                const sampleData = [
                    {
                        id: 'sample-1',
                        title: 'America Abbayi',
                        description: 'A captivating Telugu story exploring life and experiences in America.',
                        filename: 'America Abbayi.pdf',
                        pdfSize: '2.1 MB',
                        pdfPages: '45',
                        dateAdded: new Date().toISOString(),
                        category: 'Stories',
                        published: true
                    },
                    {
                        id: 'sample-2',
                        title: 'Kalabhimani',
                        description: 'An artistic narrative showcasing Telugu literature and culture.',
                        filename: 'Kalabhimani.pdf',
                        pdfSize: '1.8 MB',
                        pdfPages: '38',
                        dateAdded: new Date().toISOString(),
                        category: 'Literature',
                        published: true
                    },
                    {
                        id: 'sample-3',
                        title: 'Gnapakam',
                        description: 'A collection of memories and reflections in Telugu.',
                        filename: 'gnapakam.pdf',
                        pdfSize: '1.5 MB',
                        pdfPages: '32',
                        dateAdded: new Date().toISOString(),
                        category: 'Articles',
                        published: true
                    },
                    {
                        id: 'sample-4',
                        title: 'Navvina Naapa Chenu',
                        description: 'A delightful collection of humorous Telugu stories.',
                        filename: 'navvina-naapa-chenu-2011.pdf',
                        pdfSize: '2.3 MB',
                        pdfPages: '52',
                        dateAdded: new Date().toISOString(),
                        category: 'Stories',
                        published: true
                    }
                ];
                this.displayMediaArticles(sampleData);
            } else {
                this.displayMediaArticles(publishedPdfs);
            }
            
        } catch (error) {
            console.error('Failed to load media stories:', error);
            this.showMediaError('Failed to load media stories. Please try again.');
        } finally {
            this.showMediaLoading(false);
        }
    }

    displayMediaArticles(pdfArticles) {
        const mediaGrid = document.getElementById('media-grid');
        if (!mediaGrid) return;

        // Clear loading indicator
        const loadingIndicator = document.getElementById('media-loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }

        // Clear existing content
        mediaGrid.innerHTML = '';

        // Show message if no PDFs exist
        if (pdfArticles.length === 0) {
            mediaGrid.innerHTML = `
                <div class="no-articles-message" style="grid-column: 1 / -1;">
                    <h3 style="color: #333; margin-bottom: 15px;">No Media Stories Yet</h3>
                    <p style="color: #666; margin-bottom: 25px;">Upload PDF files to the pdfs folder to see them here.</p>
                </div>
            `;
            return;
        }

        pdfArticles.forEach((pdf) => {
            const pdfElement = this.createPdfCard(pdf);
            mediaGrid.appendChild(pdfElement);
        });
    }

    createPdfCard(pdf) {
        const card = document.createElement('div');
        card.className = 'pdf-article-card';
        card.setAttribute('data-pdf-id', pdf.id);
        
        // Handle both admin panel format (pdfSize, pdfPages) and legacy format (size, pages)
        const size = pdf.pdfSize || pdf.size || '0 KB';
        const pages = pdf.pdfPages || pdf.pages || '0';
        const displayPages = pages.toString().includes('pages') ? pages : `${pages} pages`;
        
        card.innerHTML = `
            <div class="pdf-preview">
                📄
            </div>
            <div class="pdf-content">
                <h3 class="pdf-title">${this.escapeHtml(pdf.title)}</h3>
                <p class="pdf-description">${this.escapeHtml(pdf.description)}</p>
                <div class="pdf-meta">
                    <span class="pdf-size">${size}</span>
                    <span class="pdf-pages">${displayPages}</span>
                    ${pdf.category ? `<span class="pdf-category">${pdf.category}</span>` : ''}
                </div>
                <div class="pdf-actions">
                    <a href="pdfs/${pdf.filename}" target="_blank" class="pdf-btn pdf-view-btn">
                        👁️ View
                    </a>
                    <a href="pdfs/${pdf.filename}" download class="pdf-btn pdf-download-btn">
                        📥 Download
                    </a>
                </div>
            </div>
        `;
        
        return card;
    }

    setupMediaFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const searchInput = document.getElementById('media-search-input');
        const searchBtn = document.getElementById('media-search-btn');
        
        if (filterButtons.length > 0) {
            filterButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    // Update active state
                    filterButtons.forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    
                    // Filter content
                    this.filterMediaArticles(e.target.dataset.category);
                });
            });
        }
        
        if (searchInput && searchBtn) {
            const performSearch = () => {
                this.searchMediaArticles(searchInput.value);
            };
            
            searchBtn.addEventListener('click', performSearch);
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    performSearch();
                }
            });
        }
    }

    filterMediaArticles(category) {
        const mediaArticles = JSON.parse(localStorage.getItem('media_articles') || '[]');
        let filteredArticles = mediaArticles.filter(article => article.published !== false);
        
        if (category !== 'all') {
            filteredArticles = filteredArticles.filter(article => 
                article.category && article.category.toLowerCase() === category.toLowerCase()
            );
        }
        this.displayMediaArticles(filteredArticles);
    }

    searchMediaArticles(searchTerm) {
        const mediaArticles = JSON.parse(localStorage.getItem('media_articles') || '[]');
        const publishedArticles = mediaArticles.filter(article => article.published !== false);
        
        if (!searchTerm.trim()) {
            this.displayMediaArticles(publishedArticles);
            return;
        }
        
        const searchResults = publishedArticles.filter(article => 
            article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            article.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            article.filename.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        this.displayMediaArticles(searchResults);
    }

    showMediaLoading(show) {
        const loadingIndicator = document.getElementById('media-loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.style.display = show ? 'flex' : 'none';
        }
    }

    showMediaError(message) {
        const mediaGrid = document.getElementById('media-grid');
        if (mediaGrid) {
            mediaGrid.innerHTML = `
                <div class="error-message" style="grid-column: 1 / -1;">
                    <h3>Error</h3>
                    <p>${message}</p>
                </div>
            `;
        }
    }

    createArticleCard(article) {
        const card = document.createElement('div');
        card.className = 'article-card';
        card.setAttribute('data-article-id', article.id);

        const showDate = article.showDate !== false;
        const showContent = article.showContent !== false;
        const excerpt = showContent && article.excerpt ? article.excerpt : '';
        
        // Step 1-3: Process content and create dedicated embed section
        const embedData = this.createDedicatedEmbedSection(article);
        
        // Create card structure with systematic iframe rendering
        card.innerHTML = `
            <div class="article-content">
                <div class="article-header">
                    <h3 class="article-title">${this.escapeHtml(article.title)}</h3>
                    ${excerpt ? `<p class="article-excerpt">${this.escapeHtml(excerpt)}</p>` : ''}
                </div>
                
                ${embedData.embedSection || 
                    (article.type === 'embedded' && article.embedCode ? 
                        `<div class="embed-container" style="margin: 15px auto; padding: 10px; border-radius: 8px; background: #f8f9fa;">
                            ${article.embedCode}
                        </div>` : 
                        `<div class="article-image" style="
                            width: 100%; 
                            height: 200px; 
                            background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%); 
                            border-radius: 8px; 
                            display: flex; 
                            align-items: center; 
                            justify-content: center; 
                            color: white; 
                            font-size: 18px; 
                            margin: 10px 0;
                        ">
                            📄 Article
                        </div>`
                    )
                }
                
                <!-- Facebook Button - Show for all Facebook articles -->
                ${article.facebookUrl ? `
                    <div class="facebook-button-section">
                        <a href="${article.facebookUrl}" 
                           target="_blank" 
                           class="facebook-btn">
                            📘 View on Facebook
                        </a>
                    </div>
                ` : ''}
            </div>
        `;

        // Enhanced click handler
        card.addEventListener('click', (e) => {
            // Don't trigger if clicking on iframe, links, or interactive elements
            if (e.target.closest('iframe') || e.target.closest('a') || e.target.closest('button')) {
                return;
            }
            
            if ((article.type === 'facebook' || article.type === 'embedded') && article.facebookUrl) {
                window.open(article.facebookUrl, '_blank');
            } else {
                this.viewArticle(article.id);
            }
        });

        // Add hover effect
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-2px)';
            card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            card.style.transition = 'all 0.2s ease';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        });

        return card;
    }

    viewArticle(articleId) {
        try {
            const manager = getArticleManager();
            const article = manager.getArticle(articleId);
            
            if (!article) {
                this.showError('Article not found');
                return;
            }

            this.openArticleModal(article);
        } catch (error) {
            console.error('Error loading article:', error);
            this.showError('Error loading article');
        }
    }

    openArticleModal(article) {
        const modal = document.getElementById('article-modal');
        const modalBody = document.getElementById('article-modal-body');
        
        if (!modal || !modalBody) return;

        // Use systematic iframe processing
        const embedData = this.createDedicatedEmbedSection(article);
        const showDate = article.showDate !== false;
        
        modalBody.innerHTML = `
            <div class="modal-article">
                <div class="modal-article-header">
                    ${(article.type === 'facebook' || article.type === 'embedded') && article.facebookUrl ? 
                        `<div class="modal-facebook-embed" style="width: 100%; margin-bottom: 20px;">
                            <iframe src="${this.generateFacebookEmbedUrl(article.facebookUrl)}" 
                                    width="320" height="400" style="border:none;overflow:hidden;max-width:320px;margin:0 auto;display:block;" 
                                    scrolling="no" frameborder="0" allowfullscreen="true">
                            </iframe>
                        </div>` : 
                        `<img src="${article.imageUrl || 'https://via.placeholder.com/600x300/9b59b6/ffffff?text=Article'}" alt="${this.escapeHtml(article.title)}" class="modal-article-image">`
                    }
                    <div class="modal-article-meta">
                        <h1 class="modal-article-title">${this.escapeHtml(article.title)}</h1>
                        <div class="modal-article-info">
                            ${showDate ? `<span class="article-date">${this.formatDate(article.createdAt)}</span>` : ''}
                            <span class="article-author">By ${this.escapeHtml(article.author)}</span>
                            <span class="type-label ${article.type}">${this.getTypeLabel(article.type)}</span>
                        </div>
                        <div class="article-tags">
                            ${article.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                        </div>
                    </div>
                </div>
                <div class="modal-article-content">
                    ${embedData.cleanContent ? 
                        `<div class="article-text">${embedData.cleanContent}</div>` : 
                        `<div class="facebook-post-info" style="text-align: center; padding: 20px;">
                            <p style="color: #666; font-size: 16px;">Facebook Post Content Displayed Above</p>
                        </div>`
                    }
                    ${embedData.embedSection}
                    ${article.facebookUrl ? 
                        `<div class="article-source" style="text-align: center; margin-top: 20px;">
                            <a href="${article.facebookUrl}" target="_blank" class="btn btn-outline">View Original on Facebook</a>
                        </div>` : ''
                    }
                </div>
            </div>
        `;

        modal.style.display = 'flex';
        
        // Focus management for accessibility
        modal.focus();
    }

    // Step 1: Content Processing - Scan content for iframe HTML
    processArticleContent(content) {
        if (!content) return { cleanContent: '', iframes: [] };
        
        const iframes = [];
        const iframeRegex = /<iframe[^>]*>.*?<\/iframe>/gi;
        
        // Extract all iframes from content
        let match;
        while ((match = iframeRegex.exec(content)) !== null) {
            const iframeHtml = match[0];
            const srcMatch = iframeHtml.match(/src=['"](.*?)['"]/i);
            
            if (srcMatch) {
                iframes.push({
                    html: iframeHtml,
                    src: srcMatch[1],
                    type: this.detectIframeType(srcMatch[1])
                });
            }
        }
        
        // Remove iframes from content to get clean text
        const cleanContent = content.replace(iframeRegex, '').trim();
        
        return { cleanContent, iframes };
    }

    // Detect iframe type based on URL
    detectIframeType(url) {
        if (url.includes('facebook.com')) return 'facebook';
        if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
        if (url.includes('instagram.com')) return 'instagram';
        if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
        return 'generic';
    }

    // Step 2: Create dedicated embed section for Facebook articles
    createDedicatedEmbedSection(article) {
        const processed = this.processArticleContent(article.content);
        
        // Generate Facebook iframe if it's a Facebook article
        let embedSection = '';
        
        if ((article.type === 'facebook' || article.type === 'embedded') && article.facebookUrl) {
            const facebookIframeUrl = this.generateFacebookEmbedUrl(article.facebookUrl);
            
            embedSection = `
                <div class="dedicated-embed-section">
                    <div class="facebook-iframe-container">
                        <iframe 
                            src="${facebookIframeUrl}" 
                            width="320" 
                            height="250" 
                            style="
                                border: none; 
                                border-radius: 8px;
                                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                                background: white;
                                transform: scale(0.85);
                                transform-origin: center;
                            " 
                            scrolling="no" 
                            frameborder="0" 
                            allowfullscreen="true"
                            loading="lazy">
                        </iframe>
                    </div>
                </div>
            `;
        }
        
        // Add any detected iframes from content
        if (processed.iframes.length > 0) {
            embedSection += `
                <div class="content-embeds-section">
                    <div class="embed-header">
                        <h4>Embedded Content</h4>
                    </div>
                    ${processed.iframes.map(iframe => `
                        <div class="embed-item ${iframe.type}">
                            ${iframe.html}
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        return {
            cleanContent: processed.cleanContent,
            embedSection: embedSection
        };
    }

    // Step 3: Generate Facebook embed URLs using official plugins API
    generateFacebookEmbedUrl(facebookUrl) {
        if (!facebookUrl) return '';
        
        // If it's already a plugins URL, return as is
        if (facebookUrl.includes('plugins/post.php') || facebookUrl.includes('plugins/page.php')) {
            return facebookUrl;
        }
        
        // Generate Facebook plugins API URL
        const encodedUrl = encodeURIComponent(facebookUrl);
        const baseUrl = 'https://www.facebook.com/plugins/post.php';
        
        const params = new URLSearchParams({
            href: facebookUrl,
            show_text: 'true',
            width: '320'
        });
        
        return `${baseUrl}?${params.toString()}`;
    }

    getTypeLabel(type) {
        const labels = {
            'facebook': 'Facebook',
            'regular': 'Article',
            'embedded': 'Social Media'
        };
        return labels[type] || 'Article';
    }

    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'Unknown date';
        }
    }

    escapeHtml(text) {
        if (typeof text !== 'string') return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    loadMoreArticles() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.currentPage++;
        
        try {
            const manager = getArticleManager();
            const articles = manager.getAllArticles(true);
            
            const startIndex = (this.currentPage - 1) * this.articlesPerPage;
            const endIndex = startIndex + this.articlesPerPage;
            const pageArticles = articles.slice(startIndex, endIndex);
            
            if (pageArticles.length > 0) {
                this.displayArticles(pageArticles);
            }
            
            // Hide load more button if no more articles
            const loadMoreBtn = document.getElementById('load-more');
            if (loadMoreBtn && endIndex >= articles.length) {
                loadMoreBtn.style.display = 'none';
            }
            
        } catch (error) {
            console.error('Error loading more articles:', error);
            this.currentPage--; // Rollback on error
        } finally {
            this.isLoading = false;
        }
    }
}

// Admin functions
function showAdminLogin() {
    const modal = document.getElementById('admin-modal');
    if (modal) {
        modal.style.display = 'flex';
        const passwordInput = document.getElementById('admin-password');
        if (passwordInput) {
            passwordInput.focus();
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    adminLogin();
                }
            });
        }
    }
}

function adminLogin() {
    const passwordInput = document.getElementById('admin-password');
    const password = passwordInput?.value;
    
    if (password === 'admin123') { // Change this in production
        // Close modal
        const modal = document.getElementById('admin-modal');
        if (modal) {
            modal.style.display = 'none';
        }
        
        // Store admin login status
        sessionStorage.setItem('admin_logged_in', 'true');
        
        // Navigate to admin page in same window
        window.location.href = 'admin.html';
        
        // Clear password (though we're navigating away)
        if (passwordInput) {
            passwordInput.value = '';
        }
    } else {
        alert('Invalid password!');
        if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
        }
    }
}

function refreshWebsite() {
    if (website) {
        website.loadArticles();
        website.loadMediaArticles();
    }
}

// Initialize website when DOM is ready
let website = null;

function initializeWebsite() {
    try {
        if (!website) {
            website = new WebsiteManager();
        }
        return website;
    } catch (error) {
        console.error('Website initialization error:', error);
        // Show error on page
        const articlesGrid = document.getElementById('articles-grid');
        const mediaGrid = document.getElementById('media-grid');
        
        const errorHtml = `
            <div class="error-message">
                <h3>Loading Error</h3>
                <p>There was an error loading the website. Please refresh the page.</p>
            </div>
        `;
        
        if (articlesGrid) {
            articlesGrid.innerHTML = errorHtml;
        }
        if (mediaGrid) {
            mediaGrid.innerHTML = errorHtml;
        }
        
        return null;
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeWebsite);
} else {
    initializeWebsite();
}

// Export for global access
window.WebsiteManager = WebsiteManager;
window.showAdminLogin = showAdminLogin;
window.adminLogin = adminLogin;
window.refreshWebsite = refreshWebsite;
window.website = website;

// Global function to reload media articles (called from admin panel)
window.loadMediaArticles = function() {
    if (website) {
        website.loadMediaArticles();
    }
};
