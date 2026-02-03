/**
 * GitHub 热门项目展示 - 应用逻辑
 */

// 分类关键词映射
const CATEGORY_KEYWORDS = {
    ai: ['ai', 'llm', 'model', 'gpt', 'claude', 'agent', 'ml', 'machine learning', 'deep learning', 'neural', 'transformer', 'hunyuan', 'mimo', 'qwen', 'gemini', 'codex', 'reasoning', 'vision', 'nlp', 'embedding'],
    devtools: ['cli', 'tool', 'editor', 'ide', 'workflow', 'dev', 'terminal', 'shell', 'debug', 'lint', 'build', 'compile', 'mcp', 'sdk', 'api', 'git'],
    web: ['web', 'frontend', 'react', 'vue', 'next', 'vite', 'html', 'css', 'javascript', 'typescript', 'node', 'browser', 'http', 'rest', 'graphql'],
    mobile: ['ios', 'android', 'mobile', 'app', 'swift', 'kotlin', 'flutter', 'react native', 'phone', 'tablet'],
    security: ['security', 'cve', 'exploit', 'pentest', 'vulnerability', 'hack', 'crypto', 'auth', 'encryption'],
    game: ['game', 'minecraft', 'unity', 'unreal', 'gaming', 'steam', 'godot', '3d', 'graphics'],
    data: ['data', 'analytics', 'database', 'sql', 'etl', 'pipeline', 'warehouse', 'spark', 'kafka'],
    design: ['ui', 'ux', 'design', 'animation', 'figma', 'sketch', 'motion', 'visual', 'css', 'style']
};

// 分类显示名称
const CATEGORY_NAMES = {
    ai: '🤖 AI/ML',
    devtools: '🛠️ 开发工具',
    web: '🌐 Web开发',
    mobile: '📱 移动端',
    security: '🔒 安全',
    game: '🎮 游戏',
    data: '📊 数据',
    design: '🎨 设计',
    other: '⚙️ 其他'
};

// 状态
let allProjects = [];
let filteredProjects = [];
let currentCategory = 'all';
let currentLanguage = 'all';
let currentSort = 'stars';
let searchQuery = '';

// DOM 元素
const searchInput = document.getElementById('searchInput');
const clearBtn = document.getElementById('clearBtn');
const projectsGrid = document.getElementById('projectsGrid');
const loadingEl = document.getElementById('loading');
const noResultsEl = document.getElementById('noResults');
const resetBtn = document.getElementById('resetBtn');
const filteredCountEl = document.getElementById('filteredCount');
const categoryFilters = document.getElementById('categoryFilters');
const languageFilters = document.getElementById('languageFilters');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initProjects();
    initEventListeners();
});

/**
 * 初始化项目数据
 */
function initProjects() {
    // 处理项目数据，添加分类
    allProjects = PROJECTS_DATA.map(project => ({
        ...project,
        category: categorizeProject(project)
    }));

    // 生成语言筛选按钮
    generateLanguageFilters();

    // 应用初始筛选
    applyFilters();

    // 隐藏加载状态
    loadingEl.style.display = 'none';
}

/**
 * 对项目进行分类
 */
function categorizeProject(project) {
    const text = `${project.name} ${project.description || ''}`.toLowerCase();

    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(keyword => text.includes(keyword))) {
            return category;
        }
    }

    return 'other';
}

/**
 * 生成语言筛选按钮
 */
function generateLanguageFilters() {
    // 统计语言
    const languageCounts = {};
    allProjects.forEach(project => {
        const lang = project.language || '未知';
        languageCounts[lang] = (languageCounts[lang] || 0) + 1;
    });

    // 按数量排序，取前10个
    const topLanguages = Object.entries(languageCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    // 生成按钮
    topLanguages.forEach(([lang, count]) => {
        const btn = document.createElement('button');
        btn.className = 'filter-tag';
        btn.dataset.language = lang;
        btn.textContent = `${lang} (${count})`;
        languageFilters.appendChild(btn);
    });
}

/**
 * 初始化事件监听
 */
function initEventListeners() {
    // 搜索输入
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        clearBtn.style.display = searchQuery ? 'block' : 'none';
        applyFilters();
    });

    // 清除搜索
    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearBtn.style.display = 'none';
        applyFilters();
    });

    // 重置按钮
    resetBtn.addEventListener('click', resetFilters);

    // 分类筛选
    categoryFilters.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tag')) {
            categoryFilters.querySelectorAll('.filter-tag').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.dataset.category;
            applyFilters();
        }
    });

    // 语言筛选
    languageFilters.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tag')) {
            languageFilters.querySelectorAll('.filter-tag').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            currentLanguage = e.target.dataset.language;
            applyFilters();
        }
    });

    // 排序
    document.querySelectorAll('[data-sort]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-sort]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentSort = btn.dataset.sort;
            applyFilters();
        });
    });
}

/**
 * 应用筛选和排序
 */
function applyFilters() {
    // 筛选
    filteredProjects = allProjects.filter(project => {
        // 搜索
        if (searchQuery) {
            const text = `${project.name} ${project.description || ''} ${project.owner}`.toLowerCase();
            if (!text.includes(searchQuery)) return false;
        }

        // 分类
        if (currentCategory !== 'all' && project.category !== currentCategory) {
            return false;
        }

        // 语言
        if (currentLanguage !== 'all') {
            const lang = project.language || '未知';
            if (lang !== currentLanguage) return false;
        }

        return true;
    });

    // 排序
    filteredProjects.sort((a, b) => {
        switch (currentSort) {
            case 'stars':
                return b.stars - a.stars;
            case 'date':
                return new Date(b.created_at) - new Date(a.created_at);
            case 'name':
                return a.name.localeCompare(b.name);
            default:
                return 0;
        }
    });

    // 渲染
    renderProjects();
}

/**
 * 渲染项目卡片
 */
function renderProjects() {
    // 更新计数
    filteredCountEl.textContent = filteredProjects.length;

    // 显示/隐藏无结果
    if (filteredProjects.length === 0) {
        projectsGrid.innerHTML = '';
        noResultsEl.style.display = 'block';
        return;
    }

    noResultsEl.style.display = 'none';

    // 生成卡片HTML
    const html = filteredProjects.map((project, index) => `
        <article class="project-card" style="animation-delay: ${index * 0.03}s">
            <div class="card-header">
                <img src="${project.avatar_url}" alt="${project.owner}" class="owner-avatar" loading="lazy">
                <div class="card-title-group">
                    <h2 class="project-name">
                        <a href="${project.html_url}" target="_blank" rel="noopener">${project.name}</a>
                    </h2>
                    <span class="owner-name">${project.owner}</span>
                </div>
            </div>
            <p class="project-description">${project.description || '暂无描述'}</p>
            <div class="card-tags">
                <span class="tag tag-category">${CATEGORY_NAMES[project.category]}</span>
                ${project.language ? `<span class="tag tag-language">${project.language}</span>` : ''}
            </div>
            <div class="card-footer">
                <div class="card-stats">
                    <span class="card-stat stars">⭐ ${formatNumber(project.stars)}</span>
                </div>
                <span class="card-date">📅 ${formatDate(project.created_at)}</span>
            </div>
        </article>
    `).join('');

    projectsGrid.innerHTML = html;
}

/**
 * 重置所有筛选
 */
function resetFilters() {
    // 重置状态
    searchQuery = '';
    currentCategory = 'all';
    currentLanguage = 'all';
    currentSort = 'stars';

    // 重置UI
    searchInput.value = '';
    clearBtn.style.display = 'none';

    document.querySelectorAll('.filter-tag').forEach(btn => btn.classList.remove('active'));
    categoryFilters.querySelector('[data-category="all"]').classList.add('active');
    languageFilters.querySelector('[data-language="all"]').classList.add('active');
    document.querySelector('[data-sort="stars"]').classList.add('active');

    // 重新应用
    applyFilters();
}

/**
 * 格式化数字
 */
function formatNumber(num) {
    if (num >= 10000) {
        return (num / 1000).toFixed(1) + 'k';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

/**
 * 格式化日期
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
