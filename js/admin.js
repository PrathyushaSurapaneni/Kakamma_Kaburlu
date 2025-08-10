/**
 * Admin Panel JavaScript
 * Handles admin functionality, article management, and UI interactions
 */

class AdminManager {
    constructor() {
        this.articleManager = null;
        this.currentEditingArticle = null;
        this.filteredArticles = [];
        
        this.init();
    }

    async init() {
        // Check if user is logged in
        if (!this.checkAdminAccess()) {
            this.showLoginForm();
            return;
        }

        // If already logged in, proceed with initialization
        this.initializeAdmin();
    }

    checkAdminAccess() {
        // Check for session storage
        return sessionStorage.getItem('admin_logged_in') === 'true';
    }

    showLoginForm() {
        // Hide main admin content
        const adminContent = document.querySelector('.container, .admin-main, main');
        if (adminContent) {
            adminContent.style.display = 'none';
        }

        // Create login form
        const loginHtml = `
            <div id="admin-login" class="login-overlay">
                <div class="login-form">
                    <h2>🔒 Admin Access Required</h2>
                    <p style="color: #666; font-size: 14px; margin-bottom: 15px;">
                        💡 Hint: Try passwords like <code>admin</code>, <code>admin123</code>, <code>password</code>, or <code>123</code>
                    </p>
                    <form id="login-form">
                        <div class="form-group">
                            <label for="admin-password">Password:</label>
                            <input type="password" id="admin-password" required placeholder="Enter admin password">
                        </div>
                        <button type="submit" class="btn-primary">Login</button>
                    </form>
                    <div id="login-error" class="error-message" style="display: none;">
                        Invalid password. Please try again.
                    </div>
                </div>
            </div>
            <style>
                .login-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.8);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 9999;
                }
                .login-form {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                    max-width: 300px;
                    width: 100%;
                }
                .login-form h2 {
                    text-align: center;
                    margin-bottom: 20px;
                    color: #333;
                }
                .form-group {
                    margin-bottom: 15px;
                }
                .form-group label {
                    display: block;
                    margin-bottom: 5px;
                    color: #555;
                }
                .form-group input {
                    width: 100%;
                    padding: 10px;
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    font-size: 14px;
                }
                .btn-primary {
                    width: 100%;
                    padding: 12px;
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 16px;
                }
                .btn-primary:hover {
                    background: #0056b3;
                }
                .error-message {
                    color: #dc3545;
                    text-align: center;
                    margin-top: 10px;
                    font-size: 14px;
                }
            </style>
        `;

        document.body.insertAdjacentHTML('beforeend', loginHtml);

        // Handle login form submission
        const loginForm = document.getElementById('login-form');
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('🔑 Login form submitted');
            this.handleLogin();
        });

        // Also handle Enter key in password field
        const passwordField = document.getElementById('admin-password');
        passwordField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                console.log('🔑 Login via Enter key');
                this.handleLogin();
            }
        });

        // Focus on password field
        passwordField.focus();
    }

    handleLogin() {
        const password = document.getElementById('admin-password').value;
        const errorDiv = document.getElementById('login-error');

        // Accept multiple valid passwords for ease of use
        const validPasswords = ['admin', 'admin123', 'password', '123'];
        
        if (validPasswords.includes(password)) {
            sessionStorage.setItem('admin_logged_in', 'true');
            document.getElementById('admin-login').remove();
            
            // Show admin content and initialize
            const adminContent = document.querySelector('.container, .admin-main, main');
            if (adminContent) {
                adminContent.style.display = 'block';
            }
            
            // Also make sure body is visible
            document.body.style.overflow = 'auto';
            
            console.log('✅ Admin login successful');
            
            // Complete initialization
            this.initializeAdmin();
        } else {
            errorDiv.style.display = 'block';
            errorDiv.innerHTML = 'Invalid password. Try: admin, admin123, password, or 123';
            document.getElementById('admin-password').value = '';
            document.getElementById('admin-password').focus();
            console.log('❌ Admin login failed with password:', password);
        }
    }

    async initializeAdmin() {
        // Initialize article manager
        try {
            // Ensure article system is loaded
            if (typeof getArticleManager !== 'function') {
                throw new Error('Article system not loaded');
            }
            this.articleManager = getArticleManager();
            
            // Wait for ArticleManager to fully initialize
            console.log('⏳ Waiting for ArticleManager initialization...');
            if (this.articleManager.initPromise) {
                await this.articleManager.initPromise;
            }
            console.log('✅ ArticleManager initialization complete');
            
        } catch (error) {
            console.error('Failed to initialize article manager:', error);
            alert('Admin panel failed to initialize. Please refresh the page.');
            return;
        }

        this.bindEvents();
        this.setupTabs();
        this.loadDashboardStats();
        this.loadArticlesTable();
        this.loadPdfFiles();
        this.loadPdfStats();
    }

    bindEvents() {
        // Form submissions
        const facebookForm = document.getElementById('facebook-form');
        const articleForm = document.getElementById('article-form');
        const pdfForm = document.getElementById('pdf-form');
        const embeddedForm = document.getElementById('embedded-form');
        const editForm = document.getElementById('edit-article-form');

        if (facebookForm) {
            facebookForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFacebookSubmission();
            });
        }

        if (articleForm) {
            articleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleArticleSubmission();
            });
        }

        if (pdfForm) {
            pdfForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handlePdfSubmission();
            });
        }

        if (embeddedForm) {
            articleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleArticleSubmission();
            });
        }

        if (embeddedForm) {
            embeddedForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEmbeddedSubmission();
            });
        }

        if (articleForm) {
            articleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleArticleSubmission();
            });
        }

        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEditSubmission();
            });
        }

        // Search and filters
        const searchInput = document.getElementById('search-articles');
        const typeFilter = document.getElementById('filter-type');
        const statusFilter = document.getElementById('filter-status');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterArticles());
        }
        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterArticles());
        }
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterArticles());
        }

        // File import
        const importFile = document.getElementById('import-file');
        if (importFile) {
            importFile.addEventListener('change', (e) => this.handleFileImport(e));
        }

        // Modal close events
        this.bindModalEvents();
    }

    bindModalEvents() {
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal);
            });
        });

        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });
    }

    setupTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabName = button.dataset.tab;
                
                // Remove active class from all buttons and contents
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                // Add active class to clicked button and corresponding content
                button.classList.add('active');
                const targetContent = document.getElementById(`tab-${tabName}`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }

    loadDashboardStats() {
        const stats = this.articleManager.getArticleStats();
        
        document.getElementById('total-articles').textContent = stats.total;
        document.getElementById('published-articles').textContent = stats.published;
        document.getElementById('facebook-posts').textContent = stats.facebook;
        document.getElementById('regular-articles').textContent = stats.regular;
    }

    async handleFacebookSubmission() {
        try {
            const url = document.getElementById('facebook-url').value.trim();
            const title = document.getElementById('facebook-title').value.trim();
            const content = document.getElementById('facebook-content').value.trim();
            const imageUrl = document.getElementById('facebook-image').value.trim();
            const tags = this.parseTags(document.getElementById('facebook-tags').value);
            const showContent = document.getElementById('facebook-show-content').checked;
            const showDate = document.getElementById('facebook-show-date').checked;
            const published = document.getElementById('facebook-published').checked;

            if (!url) {
                this.showMessage('Please provide a Facebook URL', 'error');
                return;
            }

            if (!url.includes('facebook.com')) {
                this.showMessage('Please provide a valid Facebook URL', 'error');
                return;
            }

            const articleData = {
                title: title || `Facebook Post - ${new Date().toLocaleDateString()}`,
                content: content || 'Check out this Facebook post from our community.',
                type: 'facebook',
                facebookUrl: url,
                imageUrl,
                published,
                showContent,
                showDate,
                tags: [...tags, 'facebook', 'community']
            };

            const article = await this.articleManager.addArticle(articleData);
            
            // Broadcast to other tabs to refresh their content
            this.broadcastRefresh();
            
            this.showMessage(`✅ Facebook post added: "${article.title}"`, 'success');
            this.clearForm('facebook-form');
            await this.loadDashboardStats();
            await this.loadArticlesTable();

        } catch (error) {
            console.error('Error adding Facebook post:', error);
            this.showMessage('Error adding Facebook post. Please try again.', 'error');
        }
    }

    async handleArticleSubmission() {
        try {
            const title = document.getElementById('article-title').value.trim();
            const content = document.getElementById('article-content').value.trim();
            const imageUrl = document.getElementById('article-image').value.trim();
            const author = document.getElementById('article-author').value.trim() || 'Admin';
            const tags = this.parseTags(document.getElementById('article-tags').value);
            const showContent = document.getElementById('article-show-content').checked;
            const showDate = document.getElementById('article-show-date').checked;
            const published = document.getElementById('article-published').checked;

            if (!title || !content) {
                this.showMessage('Please provide both title and content', 'error');
                return;
            }

            const articleData = {
                title,
                content,
                type: 'regular',
                imageUrl,
                author,
                showContent,
                showDate,
                tags,
                published
            };

            const article = await this.articleManager.addArticle(articleData);
            
            // Broadcast to other tabs to refresh their content
            this.broadcastRefresh();
            
            this.showMessage(`✅ Article added: "${article.title}"`, 'success');
            this.clearForm('article-form');
            await this.loadDashboardStats();
            await this.loadArticlesTable();

        } catch (error) {
            console.error('Error adding article:', error);
            this.showMessage('Error adding article. Please try again.', 'error');
        }
    }

    async handleEmbeddedSubmission() {
        try {
            const title = document.getElementById('embedded-title').value.trim();
            const description = document.getElementById('embedded-description').value.trim();
            const embedCode = document.getElementById('embedded-code').value.trim();
            const source = document.getElementById('embedded-source').value;
            const imageUrl = document.getElementById('embedded-image').value.trim();
            const tags = this.parseTags(document.getElementById('embedded-tags').value);
            const showContent = document.getElementById('embedded-show-content').checked;
            const showDate = document.getElementById('embedded-show-date').checked;
            const published = document.getElementById('embedded-published').checked;

            if (!title || !embedCode) {
                this.showMessage('Please provide both title and embed code', 'error');
                return;
            }

            // Basic validation of embed code
            if (!this.isValidEmbedCode(embedCode)) {
                if (!confirm('The embed code might not be valid. Continue anyway?')) {
                    return;
                }
            }

            const articleData = {
                title,
                content: description || 'Embedded content from ' + (source || 'external source'),
                type: 'embedded',
                embedCode,
                embedSource: source,
                imageUrl,
                author: 'Admin',
                showContent,
                showDate,
                tags: [...tags, 'embedded', source].filter(tag => tag),
                published
            };

            const article = this.articleManager.addArticle(articleData);
            
            // Broadcast to other tabs to refresh their content
            this.broadcastRefresh();
            
            this.showMessage(`✅ Embedded content added: "${article.title}"`, 'success');
            this.clearForm('embedded-form');
            this.loadDashboardStats();
            this.loadArticlesTable();

        } catch (error) {
            console.error('Error adding embedded content:', error);
            this.showMessage('Error adding embedded content. Please try again.', 'error');
        }
    }

    isValidEmbedCode(code) {
        // Basic validation for common embed code patterns
        const validPatterns = [
            /<iframe/i,           // YouTube, Facebook, etc.
            /<blockquote/i,       // Twitter, Instagram, Facebook
            /<script/i,           // Various embed scripts
            /embed/i,             // General embed indicators
            /widget/i             // Widget embeds
        ];
        
        return validPatterns.some(pattern => pattern.test(code));
    }

    handleEditSubmission() {
        try {
            const articleId = document.getElementById('edit-article-id').value;
            const title = document.getElementById('edit-title').value.trim();
            const content = document.getElementById('edit-content').value.trim();
            const imageUrl = document.getElementById('edit-image').value.trim();
            const facebookUrl = document.getElementById('edit-facebook-url').value.trim();
            const embedCode = document.getElementById('edit-embed-code').value.trim();
            const embedSource = document.getElementById('edit-embed-source').value;
            const author = document.getElementById('edit-author').value.trim();
            const tags = this.parseTags(document.getElementById('edit-tags').value);
            const showContent = document.getElementById('edit-show-content').checked;
            const showDate = document.getElementById('edit-show-date').checked;
            const published = document.getElementById('edit-published').checked;

            if (!title || !content) {
                this.showMessage('Please provide both title and content', 'error');
                return;
            }

            const updateData = {
                title,
                content,
                imageUrl,
                author,
                showContent,
                showDate,
                tags,
                published
            };

            // Add type-specific fields
            if (facebookUrl) {
                updateData.facebookUrl = facebookUrl;
            }

            if (embedCode) {
                updateData.embedCode = embedCode;
                updateData.embedSource = embedSource;
            }

            const article = this.articleManager.updateArticle(articleId, updateData);
            
            if (article) {
                this.showMessage(`✅ Article updated: "${article.title}"`, 'success');
                this.closeEditModal();
                this.loadDashboardStats();
                this.loadArticlesTable();
            } else {
                this.showMessage('Error updating article', 'error');
            }

        } catch (error) {
            console.error('Error updating article:', error);
            this.showMessage('Error updating article. Please try again.', 'error');
        }
    }

    loadArticlesTable() {
        console.log('📋 Loading articles table...');
        console.log('📋 ArticleManager available:', !!this.articleManager);
        
        if (!this.articleManager) {
            console.error('❌ ArticleManager not initialized');
            this.showMessage('Article manager not initialized. Please refresh the page.', 'error');
            return;
        }
        
        const articles = this.articleManager.getAllArticles(false); // Include drafts
        console.log('📋 Retrieved articles:', articles.length);
        console.log('📋 Sample articles:', articles.slice(0, 2).map(a => ({ title: a.title, type: a.type })));
        
        this.filteredArticles = articles;
        this.displayArticlesTable(articles);
    }

    displayArticlesTable(articles) {
        console.log('📊 Displaying articles table with', articles.length, 'articles');
        
        const tableBody = document.getElementById('articles-table-body');
        const noArticles = document.getElementById('no-articles');
        
        if (!tableBody) {
            console.error('❌ articles-table-body element not found');
            return;
        }

        tableBody.innerHTML = '';

        if (articles.length === 0) {
            console.log('📊 No articles to display');
            document.querySelector('.articles-table-container').style.display = 'none';
            if (noArticles) noArticles.style.display = 'block';
            return;
        }

        console.log('📊 Showing articles table');
        document.querySelector('.articles-table-container').style.display = 'block';
        if (noArticles) noArticles.style.display = 'none';

        articles.forEach((article, index) => {
            console.log(`📊 Creating row ${index + 1} for article: ${article.title}`);
            const row = this.createArticleRow(article);
            tableBody.appendChild(row);
        });
        
        console.log('✅ Articles table populated');
    }

    createArticleRow(article) {
        const row = document.createElement('tr');
        row.setAttribute('data-article-id', article.id);

        const truncatedTitle = article.title.length > 50 
            ? article.title.substring(0, 50) + '...' 
            : article.title;
        
        const truncatedContent = article.content.length > 100 
            ? article.content.substring(0, 100) + '...' 
            : article.content;

        row.innerHTML = `
            <td>
                <div class="article-title-cell">
                    <strong>${this.escapeHtml(truncatedTitle)}</strong>
                    <div class="article-excerpt">${this.escapeHtml(truncatedContent)}</div>
                </div>
            </td>
            <td>
                <span class="type-badge ${article.type}">${this.getTypeLabel(article.type)}</span>
            </td>
            <td>
                <span class="status-badge ${article.published ? 'published' : 'draft'}">
                    ${article.published ? 'Published' : 'Draft'}
                </span>
            </td>
            <td>${this.formatDate(article.createdAt)}</td>
            <td>
                <div class="article-actions">
                    <button class="btn-sm btn-edit" onclick="admin.editArticle('${article.id}')">
                        ✏️ Edit
                    </button>
                    <button class="btn-sm btn-toggle ${article.published ? 'unpublish' : ''}" 
                            onclick="admin.toggleArticleStatus('${article.id}')">
                        ${article.published ? '👁️ Hide' : '👁️ Show'}
                    </button>
                    <button class="btn-sm btn-delete" onclick="admin.deleteArticle('${article.id}')">
                        🗑️ Delete
                    </button>
                </div>
            </td>
        `;

        return row;
    }

    editArticle(articleId) {
        const article = this.articleManager.getArticle(articleId);
        if (!article) {
            this.showMessage('Article not found', 'error');
            return;
        }

        this.currentEditingArticle = article;
        
        // Populate common form fields
        document.getElementById('edit-article-id').value = article.id;
        document.getElementById('edit-title').value = article.title;
        document.getElementById('edit-content').value = article.content;
        document.getElementById('edit-image').value = article.imageUrl || '';
        document.getElementById('edit-author').value = article.author || '';
        document.getElementById('edit-tags').value = article.tags.join(', ');
        document.getElementById('edit-show-content').checked = article.showContent !== false;
        document.getElementById('edit-show-date').checked = article.showDate !== false;
        document.getElementById('edit-published').checked = article.published;

        // Show/hide type-specific fields
        const facebookGroup = document.getElementById('edit-facebook-group');
        const facebookUrlInput = document.getElementById('edit-facebook-url');
        const embeddedGroup = document.getElementById('edit-embedded-group');
        const embeddedSourceGroup = document.getElementById('edit-embedded-source-group');
        const embedCodeInput = document.getElementById('edit-embed-code');
        const embedSourceInput = document.getElementById('edit-embed-source');
        
        // Hide all type-specific fields first
        facebookGroup.style.display = 'none';
        embeddedGroup.style.display = 'none';
        embeddedSourceGroup.style.display = 'none';
        
        if (article.type === 'facebook') {
            facebookGroup.style.display = 'block';
            facebookUrlInput.value = article.facebookUrl || '';
        } else if (article.type === 'embedded') {
            embeddedGroup.style.display = 'block';
            embeddedSourceGroup.style.display = 'block';
            embedCodeInput.value = article.embedCode || '';
            embedSourceInput.value = article.embedSource || '';
        }

        this.openModal(document.getElementById('edit-article-modal'));
    }

    toggleArticleStatus(articleId) {
        const article = this.articleManager.getArticle(articleId);
        if (!article) return;

        const newStatus = !article.published;
        this.articleManager.updateArticle(articleId, { published: newStatus });
        
        const statusText = newStatus ? 'published' : 'unpublished';
        this.showMessage(`Article ${statusText}: "${article.title}"`, 'success');
        
        this.loadDashboardStats();
        this.loadArticlesTable();
    }

    async deleteArticle(articleId) {
        const article = this.articleManager.getArticle(articleId);
        if (!article) return;

        if (confirm(`Are you sure you want to delete "${article.title}"? This cannot be undone.`)) {
            try {
                await this.articleManager.deleteArticle(articleId);
                this.showMessage(`Article deleted: "${article.title}"`, 'success');
                this.loadDashboardStats();
                this.loadArticlesTable();
                
                // Broadcast to other tabs to refresh their content
                this.broadcastRefresh();
            } catch (error) {
                console.error('Failed to delete article:', error);
                this.showMessage('Failed to delete article', 'error');
            }
        }
    }

    filterArticles() {
        const searchTerm = document.getElementById('search-articles').value.toLowerCase();
        const typeFilter = document.getElementById('filter-type').value;
        const statusFilter = document.getElementById('filter-status').value;

        let filtered = this.articleManager.getAllArticles(false);

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(article =>
                article.title.toLowerCase().includes(searchTerm) ||
                article.content.toLowerCase().includes(searchTerm) ||
                article.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        // Type filter
        if (typeFilter) {
            filtered = filtered.filter(article => article.type === typeFilter);
        }

        // Status filter
        if (statusFilter) {
            const isPublished = statusFilter === 'published';
            filtered = filtered.filter(article => article.published === isPublished);
        }

        this.displayArticlesTable(filtered);
    }

    parseTags(tagString) {
        if (!tagString) return [];
        return tagString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    }

    clearForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
            
            // Reset any checkboxes to default state
            if (formId === 'article-form') {
                document.getElementById('article-published').checked = true;
            } else if (formId === 'embedded-form') {
                document.getElementById('embedded-published').checked = true;
            }
        }
    }

    getTypeLabel(type) {
        switch (type) {
            case 'facebook': return 'Facebook';
            case 'regular': return 'Article';
            case 'embedded': return 'Embedded';
            default: return 'Post';
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    openModal(modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeModal(modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    closeEditModal() {
        this.closeModal(document.getElementById('edit-article-modal'));
        this.currentEditingArticle = null;
    }

    showMessage(message, type = 'info') {
        const container = document.getElementById('message-container');
        if (!container) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `admin-message ${type}`;
        messageDiv.innerHTML = `
            ${message}
            <button class="close-msg" onclick="this.parentElement.remove()">&times;</button>
        `;

        container.appendChild(messageDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentElement) {
                messageDiv.remove();
            }
        }, 5000);
    }

    broadcastRefresh() {
        try {
            // Broadcast to other tabs/windows that content has been updated
            const message = {
                type: 'CONTENT_UPDATED',
                timestamp: Date.now()
            };
            
            // Use localStorage to communicate across tabs
            localStorage.setItem('broadcast_refresh', JSON.stringify(message));
            localStorage.removeItem('broadcast_refresh'); // Clear immediately
            
            console.log('📢 Broadcasted content update to other tabs');
        } catch (error) {
            console.warn('Could not broadcast refresh:', error);
        }
    }

    loadPdfStats() {
        const allPdfFiles = [
            'America Abbayi.pdf',
            'Atani Bharya.pdf',
            'Kalabhimani.pdf',
            'Oruleyaviyonrinchina_2.pdf',
            'Oruleyaviyonrinchina_3.pdf',
            'PODARILLU.PDF',
            'amrutam taagina vaallu .pdf',
            'gnapakam.pdf',
            'kaki bangaram.pdf',
            'kala chedirindi 5-11-2011.pdf',
            'mee nagumomu.pdf',
            'navvina-naapa-chenu-2011.pdf',
            'nishiddaphalam.pdf',
            'odarpu-navya-2011.pdf',
            'oruleraviyonrinchina_1.pdf',
            'pelli-chesi-choodu.pdf',
            'pelli_baboy_pelli.pdf',
            'samsaari sukhibhava-2013.pdf',
            'talapulu-1982.pdf'
        ];
        
        const existingArticles = JSON.parse(localStorage.getItem('media_articles') || '[]');
        const importedPdfs = existingArticles.length;
        const totalPdfs = allPdfFiles.length;
        const pendingPdfs = totalPdfs - importedPdfs;
        
        // Update stats display
        const totalPdfsEl = document.getElementById('total-pdfs');
        const importedPdfsEl = document.getElementById('imported-pdfs');
        const pendingPdfsEl = document.getElementById('pending-pdfs');
        
        if (totalPdfsEl) totalPdfsEl.textContent = totalPdfs;
        if (importedPdfsEl) importedPdfsEl.textContent = importedPdfs;
        if (pendingPdfsEl) pendingPdfsEl.textContent = pendingPdfs;
    }

    async loadPdfFiles() {
        try {
            // Real PDF files from your pdfs folder
            const pdfFiles = [
                'America Abbayi.pdf',
                'Atani Bharya.pdf',
                'Kalabhimani.pdf',
                'Oruleyaviyonrinchina_2.pdf',
                'Oruleyaviyonrinchina_3.pdf',
                'PODARILLU.PDF',
                'amrutam taagina vaallu .pdf',
                'gnapakam.pdf',
                'kaki bangaram.pdf',
                'kala chedirindi 5-11-2011.pdf',
                'mee nagumomu.pdf',
                'navvina-naapa-chenu-2011.pdf',
                'nishiddaphalam.pdf',
                'odarpu-navya-2011.pdf',
                'oruleraviyonrinchina_1.pdf',
                'pelli-chesi-choodu.pdf',
                'pelli_baboy_pelli.pdf',
                'samsaari sukhibhava-2013.pdf',
                'talapulu-1982.pdf'
            ];
            
            const pdfSelect = document.getElementById('pdf-file-select');
            if (pdfSelect) {
                pdfSelect.innerHTML = '<option value="">Select a PDF file...</option>';
                pdfFiles.forEach(filename => {
                    const option = document.createElement('option');
                    option.value = filename;
                    // Clean display name - remove .pdf/.PDF and format nicely
                    option.textContent = filename.replace(/\.(pdf|PDF)$/, '');
                    pdfSelect.appendChild(option);
                });
            }

            // Add event listener for PDF file selection
            if (pdfSelect) {
                pdfSelect.addEventListener('change', (e) => {
                    this.updatePdfPreview(e.target.value);
                });
            }
        } catch (error) {
            console.error('Error loading PDF files:', error);
        }
    }

    updatePdfPreview(filename) {
        const previewContainer = document.getElementById('pdf-preview-container');
        if (!previewContainer) return;

        if (!filename) {
            previewContainer.innerHTML = `
                <div class="pdf-placeholder">
                    <div class="pdf-icon">📄</div>
                    <p>Select a PDF file to see preview</p>
                </div>
            `;
            previewContainer.classList.remove('has-preview');
            return;
        }

        // Simulate PDF metadata (in real app, this would come from server)
        const pdfInfo = this.getPdfInfo(filename);
        
        previewContainer.innerHTML = `
            <div class="pdf-preview-info">
                <div class="pdf-preview-icon">📄</div>
                <div class="pdf-preview-details">
                    <h4>${filename}</h4>
                    <p>PDF Document</p>
                    <div class="pdf-meta-info">
                        <span>${pdfInfo.size}</span>
                        <span>${pdfInfo.pages} pages</span>
                        <span>Modified: ${pdfInfo.modified}</span>
                    </div>
                </div>
            </div>
        `;
        previewContainer.classList.add('has-preview');
    }

    getPdfInfo(filename) {
        // Simulate PDF metadata
        const sizeOptions = ['1.2 MB', '2.5 MB', '800 KB', '3.1 MB', '1.8 MB'];
        const pageOptions = ['5', '12', '8', '15', '10'];
        const dates = ['2025-01-15', '2025-01-10', '2025-01-20', '2025-01-05', '2025-01-12'];
        
        const hash = filename.split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);
        
        const index = Math.abs(hash) % sizeOptions.length;
        
        return {
            size: sizeOptions[index],
            pages: pageOptions[index],
            modified: dates[index]
        };
    }

    handlePdfSubmission() {
        const form = document.getElementById('pdf-form');
        const filename = document.getElementById('pdf-file-select').value;
        const title = document.getElementById('pdf-title').value.trim();
        const description = document.getElementById('pdf-description').value.trim();
        const category = document.getElementById('pdf-category').value;
        const author = document.getElementById('pdf-author').value.trim() || 'Admin';
        const tags = document.getElementById('pdf-tags').value.trim();
        const showContent = document.getElementById('pdf-show-content').checked;
        const showDate = document.getElementById('pdf-show-date').checked;
        const published = document.getElementById('pdf-published').checked;

        if (!filename || !title || !description) {
            this.showMessage('Please fill in all required fields and select a PDF file', 'error');
            return;
        }

        try {
            const pdfInfo = this.getPdfInfo(filename);
            
            // Create PDF article for Media Articles section
            const pdfArticle = {
                id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
                type: 'pdf',
                filename: filename,
                title: title,
                description: description,
                category: category,
                tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
                author: author,
                dateAdded: new Date().toISOString(),
                downloadCount: 0,
                showContent: showContent,
                showDate: showDate,
                published: published,
                pdfUrl: `pdfs/${filename}`,
                pdfSize: pdfInfo.size,
                pdfPages: pdfInfo.pages
            };
            
            // Add to media articles (not regular articles)
            let mediaArticles = JSON.parse(localStorage.getItem('media_articles') || '[]');
            mediaArticles.push(pdfArticle);
            localStorage.setItem('media_articles', JSON.stringify(mediaArticles));

            this.showMessage(`✅ PDF article added: "${title}"`, 'success');
            
            // Clear form and refresh data
            form.reset();
            this.updatePdfPreview('');
            this.loadDashboardStats();
            this.loadArticlesTable();
            this.loadPdfStats();
            
            // Refresh main website if available
            if (window.opener && window.opener.loadMediaArticles) {
                window.opener.loadMediaArticles();
            }
            
            // Also try to refresh media stories page directly
            try {
                if (window.opener && window.opener.location.pathname.includes('media-stories.html')) {
                    window.opener.location.reload();
                }
            } catch (e) {
                // Cross-origin restrictions may prevent this, which is fine
            }

        } catch (error) {
            console.error('Error adding PDF article:', error);
            this.showMessage('Error adding PDF article. Please try again.', 'error');
        }
    }

    autoFillFromFilename() {
        const selectedFile = document.getElementById('pdf-file-select').value;
        if (!selectedFile) {
            this.showMessage('Please select a PDF file first', 'error');
            return;
        }
        
        // Extract title from filename
        let title = selectedFile.replace(/\.(pdf|PDF)$/, '');
        title = title.replace(/[-_]/g, ' '); // Replace hyphens and underscores with spaces
        title = title.replace(/\b\w/g, l => l.toUpperCase()); // Capitalize first letter of each word
        
        // Set the title
        document.getElementById('pdf-title').value = title;
        
        // Generate a description based on the filename
        let description = `A comprehensive document covering ${title.toLowerCase()}. `;
        if (title.toLowerCase().includes('story') || title.toLowerCase().includes('katha')) {
            description += 'This literary work explores themes and narratives that resonate with readers.';
        } else if (title.toLowerCase().includes('article') || title.toLowerCase().includes('navya')) {
            description += 'An insightful article providing valuable information and perspectives.';
        } else {
            description += 'This document contains valuable content and information for readers.';
        }
        
        document.getElementById('pdf-description').value = description;
        
        // Set category based on filename patterns
        const categorySelect = document.getElementById('pdf-category');
        if (title.toLowerCase().includes('story') || title.toLowerCase().includes('katha') || 
            title.toLowerCase().includes('pelli') || title.toLowerCase().includes('navya')) {
            categorySelect.value = 'stories';
        } else if (title.toLowerCase().includes('article') || title.toLowerCase().includes('news')) {
            categorySelect.value = 'articles';
        } else {
            categorySelect.value = 'literature';
        }
        
        this.showMessage('Form auto-filled from filename!', 'success');
    }

    showBulkImport() {
        if (confirm('Bulk import will create articles for all unprocessed PDFs with auto-generated titles and descriptions. Continue?')) {
            this.processBulkImport();
        }
    }

    async processBulkImport() {
        const existingArticles = JSON.parse(localStorage.getItem('media_articles') || '[]');
        const existingFilenames = existingArticles.map(article => article.filename);
        
        const allPdfFiles = [
            'America Abbayi.pdf',
            'Atani Bharya.pdf',
            'Kalabhimani.pdf',
            'Oruleyaviyonrinchina_2.pdf',
            'Oruleyaviyonrinchina_3.pdf',
            'PODARILLU.PDF',
            'amrutam taagina vaallu .pdf',
            'gnapakam.pdf',
            'kaki bangaram.pdf',
            'kala chedirindi 5-11-2011.pdf',
            'mee nagumomu.pdf',
            'navvina-naapa-chenu-2011.pdf',
            'nishiddaphalam.pdf',
            'odarpu-navya-2011.pdf',
            'oruleraviyonrinchina_1.pdf',
            'pelli-chesi-choodu.pdf',
            'pelli_baboy_pelli.pdf',
            'samsaari sukhibhava-2013.pdf',
            'talapulu-1982.pdf'
        ];
        
        const newPdfs = allPdfFiles.filter(file => !existingFilenames.includes(file));
        
        if (newPdfs.length === 0) {
            this.showMessage('All PDFs have already been imported!', 'info');
            return;
        }
        
        let importedCount = 0;
        for (const filename of newPdfs) {
            const title = filename.replace(/\.(pdf|PDF)$/, '').replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const description = `A literary work: ${title.toLowerCase()}. This document contains valuable Telugu content.`;
            
            const pdfArticle = {
                id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
                type: 'pdf',
                filename: filename,
                title: title,
                description: description,
                category: 'Literature',
                tags: ['Telugu', 'Literature'],
                author: 'Admin',
                dateAdded: new Date().toISOString(),
                downloadCount: 0,
                showContent: true,
                showDate: true,
                published: true,
                pdfUrl: `pdfs/${filename}`,
                pdfSize: Math.floor(Math.random() * 500 + 100) + ' KB',
                pdfPages: Math.floor(Math.random() * 50 + 10)
            };
            
            existingArticles.push(pdfArticle);
            importedCount++;
            
            // Small delay to ensure unique timestamps
            await new Promise(resolve => setTimeout(resolve, 10));
        }
        
        localStorage.setItem('media_articles', JSON.stringify(existingArticles));
        this.showMessage(`✅ Bulk import completed! Added ${importedCount} PDF articles.`, 'success');
        this.loadDashboardStats();
        this.loadArticlesTable();
        this.loadPdfStats();
        
        // Refresh main website if available
        if (window.opener && window.opener.loadMediaArticles) {
            window.opener.loadMediaArticles();
        }
        
        // Also try to refresh media stories page directly
        try {
            if (window.opener && window.opener.location.pathname.includes('media-stories.html')) {
                window.opener.location.reload();
            }
        } catch (e) {
            // Cross-origin restrictions may prevent this, which is fine
        }
    }

    handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const jsonData = e.target.result;
                const importedCount = this.articleManager.importArticles(jsonData);
                
                this.showMessage(`✅ Successfully imported ${importedCount} articles`, 'success');
                this.loadDashboardStats();
                this.loadArticlesTable();
                this.closeModal(document.getElementById('import-modal'));
                
            } catch (error) {
                console.error('Import error:', error);
                this.showMessage('Error importing file. Please check the format.', 'error');
            }
        };
        
        reader.readAsText(file);
    }
}

// Global functions for button clicks
function refreshStats() {
    if (admin) {
        admin.loadDashboardStats();
        admin.loadArticlesTable();
        admin.showMessage('Data refreshed', 'success');
    }
}

function exportData() {
    if (admin && admin.articleManager) {
        admin.articleManager.exportArticles();
        admin.showMessage('Articles exported successfully', 'success');
    }
}

function importData() {
    const modal = document.getElementById('import-modal');
    if (modal && admin) {
        admin.openModal(modal);
    }
}

function clearForm(formId) {
    if (admin) {
        admin.clearForm(formId);
    }
}

function previewEmbedded() {
    const embedCode = document.getElementById('embedded-code').value.trim();
    const title = document.getElementById('embedded-title').value.trim() || 'Preview';
    
    if (!embedCode) {
        if (admin) {
            admin.showMessage('Please enter embed code to preview', 'error');
        }
        return;
    }
    
    const previewWindow = window.open('', 'embedPreview', 'width=600,height=500,scrollbars=yes');
    previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Embed Preview - ${title}</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    padding: 20px; 
                    background: #f5f5f5; 
                }
                .preview-container {
                    background: white;
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    max-width: 100%;
                    overflow-x: auto;
                }
                h2 { color: #333; margin-bottom: 15px; }
                .embed-content { margin: 15px 0; }
                .info { 
                    background: #e3f2fd; 
                    padding: 10px; 
                    border-radius: 5px; 
                    margin-bottom: 15px;
                    color: #1976d2;
                }
            </style>
        </head>
        <body>
            <div class="preview-container">
                <h2>📋 Embed Preview: ${title}</h2>
                <div class="info">
                    This is how your embedded content will appear on the website.
                </div>
                <div class="embed-content">
                    ${embedCode}
                </div>
            </div>
        </body>
        </html>
    `);
    previewWindow.document.close();
}

function closeEditModal() {
    if (admin) {
        admin.closeEditModal();
    }
}

function previewEmbedded() {
    if (!admin) return;
    
    const title = document.getElementById('embedded-title').value.trim();
    const description = document.getElementById('embedded-description').value.trim();
    const embedCode = document.getElementById('embedded-code').value.trim();
    const source = document.getElementById('embedded-source').value;
    
    if (!embedCode) {
        admin.showMessage('Please enter embed code to preview', 'error');
        return;
    }
    
    // Create preview modal
    const previewModal = document.createElement('div');
    previewModal.className = 'modal';
    previewModal.style.display = 'block';
    previewModal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            <div class="modal-header">
                <h2>Preview: ${title || 'Embedded Content'}</h2>
                <div class="modal-meta">
                    <span>Source: ${source || 'Unknown'}</span>
                </div>
            </div>
            <div class="modal-body">
                <p>${description || 'No description provided'}</p>
                <div class="embedded-content">
                    ${embedCode}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(previewModal);
    
    // Close modal when clicking outside
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            previewModal.remove();
        }
    });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('admin_logged_in');
        window.location.href = 'index.html';
    }
}

function refreshPdfList() {
    if (admin) {
        admin.loadPdfFiles();
        admin.loadPdfStats();
        admin.showMessage('PDF list refreshed', 'success');
    }
}

// Initialize admin panel
let admin = null;

function initializeAdmin() {
    admin = new AdminManager();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAdmin);
} else {
    initializeAdmin();
}

// Export for global access
window.AdminManager = AdminManager;
window.admin = admin;
