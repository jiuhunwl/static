/**
 * 网站统计组件 - 使用 Shadow DOM 隔离样式
 * 可在任何网页中引入，不影响宿主页面
 */
(function() {
    'use strict';

    // 等待 DOM 加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initStatsWidget);
    } else {
        initStatsWidget();
    }

    // 监听 Bootstrap 模态框显示事件，重新加载统计数据
    document.addEventListener('shown.bs.modal', function(e) {
        if (e.target && e.target.id === 'modal-stats') {
            const container = document.getElementById('umami-stats-widget');
            if (container && container.shadowRoot) {
                const shadow = container.shadowRoot;
                // 触发重新加载
                const settingsBtn = shadow.getElementById('settings-toggle');
                const timeSelector = shadow.getElementById('time-selector');
                const timeDisplay = shadow.getElementById('time-display');
                
                // 显示设置按钮和隐藏的时间选择器
                if (settingsBtn) settingsBtn.style.display = 'block';
                if (timeSelector) timeSelector.style.display = 'none';
                if (timeDisplay) timeDisplay.style.display = 'flex';
                
                // 加载默认数据
                loadStats('today', null, shadow);
            }
        }
    });

    /**
     * 初始化统计组件
     */
    function initStatsWidget() {
        // 查找或创建容器
        let container = document.getElementById('umami-stats-widget');
        if (!container) {
            container = document.createElement('div');
            container.id = 'umami-stats-widget';
            document.body.appendChild(container);
        }

        // 创建 Shadow DOM
        const shadow = container.attachShadow({mode: 'open'});

        // 注入样式
        const style = document.createElement('style');
        style.textContent = getStyles();
        shadow.appendChild(style);

        // 创建内容容器
        const wrapper = document.createElement('div');
        wrapper.className = 'umami-stats-wrapper';
        wrapper.innerHTML = getTemplate();
        shadow.appendChild(wrapper);

        // 初始化功能
        initWidgetLogic(shadow);
    }

    /**
     * 获取 HTML 模板
     */
    function getTemplate() {
        return `
            <div class="stats-widget">
                <div class="stats-header">
                    <h3 class="stats-title"><span class="title-icon">📊</span>网站统计</h3>
                    <button class="settings-btn" id="settings-toggle" title="设置时间范围">
                        <span class="settings-icon">⚙️</span>
                    </button>
                </div>
                <div class="time-selector" id="time-selector" style="display:none;">
                    <button class="time-btn active" data-range="today" title="查看今天数据">
                        <span class="btn-icon">📅</span>
                        <span class="btn-text">今天</span>
                    </button>
                    <button class="time-btn" data-range="yesterday" title="查看昨天数据">
                        <span class="btn-icon">📆</span>
                        <span class="btn-text">昨天</span>
                    </button>
                    <button class="time-btn" data-range="week" title="查看近7天数据">
                        <span class="btn-icon">📊</span>
                        <span class="btn-text">7天</span>
                    </button>
                    <button class="time-btn" data-range="month" title="查看近30天数据">
                        <span class="btn-icon">📈</span>
                        <span class="btn-text">30天</span>
                    </button>
                    <button class="time-btn" data-range="custom" title="自定义时间范围">
                        <span class="btn-icon">🔧</span>
                        <span class="btn-text">自定义</span>
                    </button>
                </div>
                <div class="time-display" id="time-display">
                    <div class="time-range-badge" id="time-range-badge" style="cursor:pointer;" title="点击修改时间">
                        <span class="time-icon">🕐</span>
                        <span class="time-text" id="stats-time-range">加载中...</span>
                        <span class="refresh-icon" id="refresh-icon" style="display:none;">↻</span>
                    </div>
                    <button class="custom-time-trigger" id="custom-time-btn" style="display:none;">
                        <span>修改时间</span>
                    </button>
                </div>
                <div class="custom-panel" id="custom-time-panel" style="display:none;">
                    <div class="panel-header">
                        <span class="panel-title">自定义时间范围</span>
                        <button class="panel-close" id="close-custom-panel">✕</button>
                    </div>
                    <div class="panel-body">
                        <div class="time-input-group">
                            <label>
                                <span class="input-label">开始时间</span>
                                <input type="datetime-local" id="custom-start">
                            </label>
                        </div>
                        <div class="time-input-group">
                            <label>
                                <span class="input-label">结束时间</span>
                                <input type="datetime-local" id="custom-end">
                            </label>
                        </div>
                    </div>
                    <div class="panel-footer">
                        <button class="btn-secondary" id="cancel-custom-time">取消</button>
                        <button class="btn-primary" id="apply-custom-time">应用</button>
                    </div>
                </div>
                <div class="stats-container" id="stats-container"></div>
            </div>
        `;
    }

    /**
     * 获取 CSS 样式 - 现代化设计
     */
    function getStyles() {
        return `
            :host {
                --primary-color: #6366f1;
                --primary-hover: #4f46e5;
                --secondary-color: #8b5cf6;
                --bg-color: #f8fafc;
                --card-bg: #ffffff;
                --text-primary: #1e293b;
                --text-secondary: #64748b;
                --border-color: #e2e8f0;
                --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
                --shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
                --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
                --radius-sm: 6px;
                --radius: 12px;
                --radius-lg: 16px;
                display: block;
                width: 100%;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            }

            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            .umami-stats-wrapper {
                width: 100%;
                max-width: 500px;
                margin: 0 auto;
                padding: 10px;
            }

            .stats-widget {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: var(--radius-lg);
                padding: 14px;
                box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);
                max-width: 800px;
                margin: 0 auto;
            }

            .stats-header {
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
                align-items: center;
                justify-content: center;
                margin-bottom: 14px;
                padding-bottom: 12px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.2);
                position: relative;
            }

            .stats-title {
                font-size: 16px;
                font-weight: 600;
                color: #ffffff;
                margin: 0;
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .title-icon {
                font-size: 18px;
            }

            .settings-btn {
                position: absolute;
                right: 0;
                top: 50%;
                transform: translateY(-50%);
                width: 32px;
                height: 32px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: rgba(255, 255, 255, 0.2);
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s ease;
            }

            .settings-btn:hover {
                background: rgba(255, 255, 255, 0.3);
                border-color: rgba(255, 255, 255, 0.5);
                transform: translateY(-50%) rotate(90deg);
            }

            .settings-icon {
                font-size: 16px;
            }

            .time-selector {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                justify-content: center;
                width: 100%;
            }

            .time-btn {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 6px 12px;
                border: 1px solid var(--border-color);
                background: var(--card-bg);
                color: var(--text-secondary);
                border-radius: var(--radius);
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: all 0.2s ease;
                white-space: nowrap;
            }

            .time-btn:hover {
                border-color: var(--primary-color);
                color: var(--primary-color);
                transform: translateY(-1px);
                box-shadow: var(--shadow);
            }

            .time-btn.active {
                background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
                color: white;
                border-color: transparent;
                box-shadow: var(--shadow);
            }

            .btn-icon {
                font-size: 13px;
            }

            .time-display {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
            }

            .time-range-badge {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 6px 14px;
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                border-radius: 20px;
                font-size: 11px;
                color: #ffffff;
                box-shadow: 0 4px 15px rgba(240, 147, 251, 0.3);
                font-weight: 500;
                transition: all 0.2s ease;
                user-select: none;
            }

            .time-range-badge:hover {
                transform: scale(1.05);
                box-shadow: 0 6px 20px rgba(240, 147, 251, 0.4);
            }

            .time-range-badge[style*="cursor:pointer"] {
                cursor: pointer;
            }

            .time-range-badge > * {
                pointer-events: none;
            }

            .time-icon {
                font-size: 12px;
            }

            .time-text {
                font-weight: 600;
                color: #ffffff;
            }

            .refresh-icon {
                font-size: 12px;
                margin-left: 6px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                animation: spin 1s linear infinite;
                transform-origin: center center;
            }

            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }

            .custom-time-trigger {
                padding: 6px 12px;
                background: var(--card-bg);
                border: 1px dashed var(--primary-color);
                color: var(--primary-color);
                border-radius: var(--radius);
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: all 0.2s ease;
            }

            .custom-time-trigger:hover {
                background: var(--primary-color);
                color: white;
                border-style: solid;
            }

            .custom-panel {
                background: var(--card-bg);
                border-radius: var(--radius);
                box-shadow: var(--shadow-lg);
                margin-bottom: 14px;
                overflow: hidden;
                animation: slideDown 0.3s ease;
            }

            @keyframes slideDown {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }

            .panel-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 16px;
                background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
                border-bottom: 1px solid var(--border-color);
            }

            .panel-title {
                font-size: 13px;
                font-weight: 600;
                color: var(--text-primary);
            }

            .panel-close {
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: none;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                border-radius: var(--radius-sm);
                font-size: 14px;
                transition: all 0.2s ease;
            }

            .panel-close:hover {
                background: rgba(0,0,0,0.05);
                color: var(--text-primary);
            }

            .panel-body {
                padding: 14px;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 12px;
            }

            .time-input-group label {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }

            .input-label {
                font-size: 11px;
                font-weight: 500;
                color: var(--text-secondary);
            }

            .time-input-group input[type="datetime-local"] {
                padding: 8px 10px;
                border: 1px solid var(--border-color);
                border-radius: var(--radius-sm);
                font-size: 12px;
                color: var(--text-primary);
                background: var(--bg-color);
                transition: all 0.2s ease;
            }

            .time-input-group input[type="datetime-local"]:focus {
                outline: none;
                border-color: var(--primary-color);
                box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
            }

            .panel-footer {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                padding: 12px 14px;
                border-top: 1px solid var(--border-color);
                background: var(--bg-color);
            }

            .btn-primary, .btn-secondary {
                padding: 7px 16px;
                border-radius: var(--radius-sm);
                font-size: 12px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
            }

            .btn-primary {
                background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
                color: white;
                border: none;
            }

            .btn-primary:hover {
                transform: translateY(-1px);
                box-shadow: var(--shadow);
            }

            .btn-secondary {
                background: var(--card-bg);
                color: var(--text-secondary);
                border: 1px solid var(--border-color);
            }

            .btn-secondary:hover {
                border-color: var(--text-primary);
                color: var(--text-primary);
            }

            .stats-container {
                width: 100%;
            }

            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: 12px;
            }

            .stat-card {
                background: #ffffff;
                padding: 16px 12px;
                border-radius: 12px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.08);
                text-align: center;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                border: 1px solid rgba(102, 126, 234, 0.1);
                position: relative;
                overflow: hidden;
            }

            .stat-card::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 3px;
                background: linear-gradient(90deg, #667eea, #764ba2);
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .stat-card:hover {
                transform: translateY(-6px);
                box-shadow: 0 8px 24px rgba(102, 126, 234, 0.2);
            }

            .stat-card:hover::before {
                opacity: 1;
            }

            .stat-card.breathing {
                animation: breathe 2s ease-in-out infinite;
            }

            @keyframes breathe {
                0%, 100% { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
                50% { box-shadow: 0 4px 16px rgba(102, 126, 234, 0.15); }
            }

            .stat-label {
                font-size: 11px;
                color: var(--text-secondary);
                margin-bottom: 8px;
                font-weight: 500;
                text-transform: uppercase;
                letter-spacing: 0.3px;
            }

            .stat-value {
                font-size: 28px;
                font-weight: 800;
                color: #667eea;
                margin-bottom: 6px;
                background: linear-gradient(135deg, #667eea, #764ba2);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }

            .stat-compare {
                font-size: 10px;
                color: var(--text-secondary);
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 3px;
            }

            .stat-compare.compare-up {
                color: #10b981;
            }

            .stat-compare.compare-down {
                color: #ef4444;
            }

            .compare-icon {
                font-size: 11px;
                font-weight: bold;
            }

            .compare-text {
                font-weight: 600;
            }

            .stat-card.skeleton {
                background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 50%, #f1f5f9 100%);
                background-size: 200% 100%;
                animation: shimmer 1.5s infinite;
            }

            @keyframes shimmer {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }

            .skeleton-label, .skeleton-value, .skeleton-compare {
                background: rgba(255,255,255,0.5);
                border-radius: 3px;
                margin: 0 auto;
            }

            .skeleton-label {
                width: 60px;
                height: 10px;
                margin-bottom: 10px;
            }

            .skeleton-value {
                width: 70px;
                height: 24px;
                margin-bottom: 8px;
            }

            .skeleton-compare {
                width: 50px;
                height: 10px;
            }

            .error-message {
                text-align: center;
                padding: 24px 16px;
                background: var(--card-bg);
                border-radius: var(--radius);
                box-shadow: var(--shadow);
                border: 1px solid #fecaca;
            }

            .error-icon {
                font-size: 32px;
                margin-bottom: 10px;
                display: block;
            }

            .error-text {
                color: #dc2626;
                font-size: 12px;
                font-weight: 500;
            }

            /* 平板适配 - 820px以下 */
            @media (max-width: 820px) {
                .umami-stats-wrapper {
                    max-width: none;
                }

                .stats-grid {
                    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
                    gap: 10px;
                }

                .stat-card {
                    padding: 12px 8px;
                }

                .stat-label {
                    font-size: 10px;
                    margin-bottom: 5px;
                }

                .stat-value {
                    font-size: 16px;
                }

                .stat-compare {
                    font-size: 9px;
                }
            }

            /* 手机适配 - 保持4列等宽 */
            @media (max-width: 640px) {
                .umami-stats-wrapper {
                    max-width: none;
                    padding: 6px;
                }

                .stats-widget {
                    padding: 10px;
                }

                .stats-header {
                    flex-direction: column;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 12px;
                    padding-bottom: 10px;
                }

                .stats-title {
                    font-size: 14px;
                }

                .settings-btn {
                    position: static;
                    transform: none;
                    width: 28px;
                    height: 28px;
                }

                .settings-btn:hover {
                    transform: rotate(90deg);
                }

                .time-selector {
                    justify-content: center;
                    gap: 4px;
                }

                .time-btn {
                    padding: 5px 8px;
                    font-size: 11px;
                }

                .btn-icon {
                    font-size: 12px;
                }

                .btn-text {
                    display: none;
                }

                .time-display {
                    justify-content: center;
                }

                .time-range-badge {
                    font-size: 10px;
                    padding: 5px 8px;
                }

                /* 手机端自适应列数 */
                .stats-grid {
                    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
                    gap: 8px;
                }

                .stat-card {
                    padding: 10px 5px;
                    border-radius: 6px;
                    min-width: 0;
                }

                .stat-label {
                    font-size: 8px;
                    margin-bottom: 4px;
                    letter-spacing: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .stat-value {
                    font-size: 13px;
                    margin-bottom: 3px;
                }

                .stat-compare {
                    font-size: 8px;
                    white-space: nowrap;
                }

                .panel-body {
                    grid-template-columns: 1fr;
                    padding: 12px;
                }
            }

            /* 小屏手机进一步缩小 */
            @media (max-width: 400px) {
                .stats-grid {
                    grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
                    gap: 6px;
                }

                .stat-card {
                    padding: 8px 4px;
                }

                .stat-label {
                    font-size: 7px;
                }

                .stat-value {
                    font-size: 12px;
                }

                .stat-compare {
                    font-size: 7px;
                }
            }
        `;
    }

    // 配置和状态
    const TIME_RANGES = {
        today: {label: '今天', unit: 'hour'},
        yesterday: {label: '昨天', unit: 'hour'},
        week: {label: '近7天', unit: 'day'},
        month: {label: '近30天', unit: 'day'}
    };

    const STATS_CONFIG = [
        {key: 'pageviews', label: '页面浏览量', icon: '👁️'},
        {key: 'visitors', label: '独立访客数', icon: '👤'},
        {key: 'visits', label: '访问次数', icon: '🔄'},
        {key: 'totaltime', label: '总访问时长', icon: '⏱️'},
        {key: 'active', label: '在线人数', icon: '🟢'}
    ];

    let customTimeConfig = null;
    let currentRange = 'today';
    let currentCustomConfig = null;
    let refreshTimer = null;
    const REFRESH_INTERVAL = 30000;

    /**
     * 初始化组件逻辑
     */
    function initWidgetLogic(shadow) {
        initCustomTimePicker(shadow);

        const settingsBtn = shadow.getElementById('settings-toggle');
        const timeSelector = shadow.getElementById('time-selector');
        const timeDisplay = shadow.getElementById('time-display');
        const timeRangeBadge = shadow.getElementById('time-range-badge');

        if (settingsBtn && timeSelector && timeDisplay) {
            settingsBtn.addEventListener('click', () => {
                const isHidden = timeSelector.style.display === 'none';
                timeSelector.style.display = isHidden ? 'flex' : 'none';
                timeDisplay.style.display = isHidden ? 'none' : 'flex';
            });
        }

        if (timeRangeBadge) {
            timeRangeBadge.addEventListener('click', (e) => {
                // console.log('时间胶囊被点击，当前模式：', currentRange, '自定义配置：', customTimeConfig);
                toggleCustomTimePanel(true, shadow);
            });
        } else {
            console.error('未找到时间胶囊元素');
        }

        shadow.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const range = btn.dataset.range;
                if (!range) return;

                if (range === 'custom') {
                    toggleCustomTimePanel(true, shadow);
                } else {
                    toggleCustomTimePanel(false, shadow);
                    currentRange = range;
                    currentCustomConfig = null;
                    loadStats(range, null, shadow);
                }
            });
        });

        loadStats('today', null, shadow);
        startAutoRefresh(shadow);
    }

    /**
     * 启动自动刷新
     */
    function startAutoRefresh(shadow) {
        if (refreshTimer) {
            clearInterval(refreshTimer);
        }

        refreshTimer = setInterval(() => {
            if (currentRange === 'custom' && currentCustomConfig) {
                loadStats('custom', currentCustomConfig, shadow);
            } else {
                loadStats(currentRange, null, shadow);
            }
        }, REFRESH_INTERVAL);
    }

    /**
     * 停止自动刷新
     */
    function stopAutoRefresh() {
        if (refreshTimer) {
            clearInterval(refreshTimer);
            refreshTimer = null;
        }
    }

    /**
     * 格式化日期
     */
    function formatDate(date) {
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${month}-${day} ${hours}:${minutes}`;
    }

    /**
     * 转换为 datetime-local 格式
     */
    function toDatetimeLocal(date) {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    /**
     * 获取时间戳范围
     */
    function getTimestampRange(range = 'today') {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let startAt, endAt;

        switch (range) {
            case 'yesterday':
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                startAt = yesterday.getTime();
                endAt = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59, 999).getTime();
                break;
            case 'week':
                const weekAgo = new Date(today);
                weekAgo.setDate(weekAgo.getDate() - 6);
                startAt = weekAgo.getTime();
                endAt = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999).getTime();
                break;
            case 'month':
                const monthAgo = new Date(today);
                monthAgo.setDate(monthAgo.getDate() - 29);
                startAt = monthAgo.getTime();
                endAt = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999).getTime();
                break;
            case 'today':
            default:
                startAt = today.getTime();
                endAt = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999).getTime();
                break;
        }

        return {
            startAt,
            endAt,
            startStr: formatDate(new Date(startAt)),
            endStr: formatDate(new Date(endAt)),
            unit: TIME_RANGES[range]?.unit || 'hour'
        };
    }

    /**
     * 显示/隐藏自定义时间面板
     */
    function toggleCustomTimePanel(show, shadow) {
        const panel = shadow.getElementById('custom-time-panel');
        const customBtn = shadow.getElementById('custom-time-btn');
        const startInput = shadow.getElementById('custom-start');
        const endInput = shadow.getElementById('custom-end');

        if (show && customTimeConfig) {
            if (startInput) startInput.value = toDatetimeLocal(new Date(customTimeConfig.startAt));
            if (endInput) endInput.value = toDatetimeLocal(new Date(customTimeConfig.endAt));
        }

        if (panel) panel.style.display = show ? 'block' : 'none';
        if (customBtn) customBtn.style.display = (show && customTimeConfig) ? 'inline-block' : 'none';
    }

    /**
     * 初始化自定义时间选择器
     */
    function initCustomTimePicker(shadow) {
        const customBtn = shadow.getElementById('custom-time-btn');
        const applyBtn = shadow.getElementById('apply-custom-time');
        const cancelBtn = shadow.getElementById('cancel-custom-time');
        const closeBtn = shadow.getElementById('close-custom-panel');
        const startInput = shadow.getElementById('custom-start');
        const endInput = shadow.getElementById('custom-end');

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const todayStr = toDatetimeLocal(today);
        const endOfDayStr = toDatetimeLocal(new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59));

        if (startInput) startInput.value = todayStr;
        if (endInput) endInput.value = endOfDayStr;

        if (customBtn) {
            customBtn.addEventListener('click', () => toggleCustomTimePanel(true, shadow));
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => toggleCustomTimePanel(false, shadow));
        }

        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                const startVal = startInput?.value;
                const endVal = endInput?.value;

                if (!startVal || !endVal) {
                    alert('请选择开始和结束时间');
                    return;
                }

                const startAt = new Date(startVal).getTime();
                const endAt = new Date(endVal).getTime();

                if (startAt >= endAt) {
                    alert('结束时间必须晚于开始时间');
                    return;
                }

                toggleCustomTimePanel(false, shadow);
                loadStats('custom', {startAt, endAt}, shadow);
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => toggleCustomTimePanel(false, shadow));
        }
    }

    /**
     * 更新时间范围显示
     */
    function updateTimeRange(startStr, endStr, isCustom, shadow) {
        const timeRangeEl = shadow.getElementById('stats-time-range');
        const customBtn = shadow.getElementById('custom-time-btn');

        if (timeRangeEl) {
            timeRangeEl.textContent = `${startStr} ~ ${endStr}`;
        }
        if (customBtn) {
            customBtn.style.display = isCustom ? 'inline-block' : 'none';
        }
    }

    /**
     * 更新按钮激活状态
     */
    function updateActiveButton(activeRange, shadow) {
        shadow.querySelectorAll('.time-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.range === activeRange);
        });
    }

    /**
     * 渲染骨架屏
     */
    function renderSkeleton(shadow) {
        const container = shadow.getElementById('stats-container');
        if (!container) return;

        container.innerHTML = `
            <div class="stats-grid">
                ${STATS_CONFIG.map(() => `
                    <div class="stat-card skeleton">
                        <div class="skeleton-label"></div>
                        <div class="skeleton-value"></div>
                        <div class="skeleton-compare"></div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * 渲染统计数据
     */
    function renderStatsData(data, shadow) {
        const container = shadow.getElementById('stats-container');
        if (!container) return;

        const comparison = data.comparison || {};

        container.innerHTML = `
            <div class="stats-grid">
                ${STATS_CONFIG.map(item => {
                    const currentValue = data[item.key] ?? 0;
                    const compareValue = comparison[item.key] ?? 0;
                    
                    let compareHtml = '';
                    if (item.key === 'active') {
                        compareHtml = '<span class="stat-compare">实时数据</span>';
                    } else if (compareValue > 0) {
                        const change = currentValue - compareValue;
                        const percent = compareValue > 0 ? ((change / compareValue) * 100).toFixed(1) : 0;
                        const isIncrease = change >= 0;
                        const icon = isIncrease ? '📈' : '📉';
                        const colorClass = isIncrease ? 'compare-up' : 'compare-down';
                        
                        compareHtml = `<span class="stat-compare ${colorClass}">
                            <span class="compare-icon">${icon}</span>
                            <span class="compare-text">${Math.abs(percent)}%</span>
                        </span>`;
                    } else {
                        compareHtml = '<span class="stat-compare">无对比数据</span>';
                    }
                    
                    return `
                        <div class="stat-card breathing">
                            <div class="stat-label">${item.icon} ${item.label}</div>
                            <div class="stat-value count-animate" data-target="${currentValue}">0</div>
                            ${compareHtml}
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        requestAnimationFrame(() => animateNumbers(shadow));
        
        // 3秒后移除呼吸效果
        setTimeout(() => {
            const cards = shadow.querySelectorAll('.stat-card');
            cards.forEach(card => card.classList.remove('breathing'));
        }, 3000);
    }

    /**
     * 数字递增动画
     */
    function animateNumbers(shadow) {
        const numberElements = shadow.querySelectorAll('.stat-value[data-target]');

        numberElements.forEach(el => {
            const target = parseInt(el.dataset.target, 10) || 0;
            if (target <= 0) {
                el.textContent = '0';
                return;
            }

            const duration = 800;
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeProgress = 1 - Math.pow(1 - progress, 4);
                const current = Math.floor(easeProgress * target);

                el.textContent = current.toLocaleString('zh-CN');

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    el.textContent = target.toLocaleString('zh-CN');
                }
            }

            requestAnimationFrame(update);
        });
    }

    /**
     * 显示错误信息
     */
    function showError(msg, shadow) {
        const container = shadow.getElementById('stats-container');
        if (!container) return;

        container.innerHTML = `
            <div class="error-message">
                <span class="error-icon">⚠️</span>
                <span class="error-text">${escapeHtml(msg)}</span>
            </div>
        `;
    }

    /**
     * HTML 转义
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 加载统计数据
     */
    async function loadStats(range = 'today', customRange = null, shadow) {
        renderSkeleton(shadow);

        let startAt, endAt, startStr, endStr, unit;

        if (range === 'custom' && customRange) {
            startAt = customRange.startAt;
            endAt = customRange.endAt;
            startStr = formatDate(new Date(startAt));
            endStr = formatDate(new Date(endAt));
            unit = 'hour';
            customTimeConfig = customRange;
        } else {
            const rangeData = getTimestampRange(range);
            startAt = rangeData.startAt;
            endAt = rangeData.endAt;
            startStr = rangeData.startStr;
            endStr = rangeData.endStr;
            unit = rangeData.unit;
        }

        updateTimeRange(startStr, endStr, range === 'custom', shadow);
        updateActiveButton(range, shadow);

        const refreshIcon = shadow.getElementById('refresh-icon');
        if (refreshIcon) refreshIcon.style.display = 'inline';

        const apiConfig = {
            url: 'https://tj.ifphp.com/api/websites/0a65a13f-5278-4346-8633-446f5ad7f870/stats',
            params: {startAt, endAt, unit, timezone: 'Asia/Shanghai'},
            headers: {
                'Accept': 'application/json',
                'x-umami-share-token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3ZWJzaXRlSWQiOiIwYTY1YTEzZi01Mjc4LTQzNDYtODYzMy00NDZmNWFkN2Y4NzAiLCJpYXQiOjE3NzIzNTg3NDZ9.RWlJFl17TmSqrxHwxtq09hzVjBa9U6uEicgt-Bvja8Y',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        };

        try {
            const data = await fetchStatsData(apiConfig);
            
            const activeData = await fetchActiveUsers();
            if (activeData && activeData.visitors !== undefined) {
                data.active = activeData.visitors;
            }
            
            renderStatsData(data, shadow);
            if (refreshIcon) refreshIcon.style.display = 'none';
        } catch (err) {
            console.error('统计数据加载错误：', err);
            showError(err.message || '数据加载失败，请检查网络或接口地址', shadow);
            if (refreshIcon) refreshIcon.style.display = 'none';
        }
    }

    /**
     * 获取在线人数
     */
    async function fetchActiveUsers() {
        const url = 'https://tj.ifphp.com/api/websites/0a65a13f-5278-4346-8633-446f5ad7f870/active';
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                'Content-Type': 'application/json',
                'Pragma': 'no-cache',
                'Referer': 'https://tj.ifphp.com/share/jDSLBoYxBmrecMZz',
                'Sec-Fetch-Dest': 'empty',
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'same-origin',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edg/146.0.0.0',
                'authorization': 'Bearer 22wh8cjmxcfJK0iiO35dQLU7BF64WSNl4/M3m3i3OrjmtRpvfaVRVVZBrXZ3UNiwWgBsQXAbi42sCCmzZUP2pl9Hl3jUjCkNpAYAR7PALHkk4rTM0CNO5coGkmAEzuyvv/eMyuOAy8cyElG5QWA7baQaP3FlarVv2AW0ST5/G9NlSg4hye5reg3pN65Xm+p0/CWdDrZwcdz6mBKy1tFe80JzxbkZEjPvi1qZwV78WTajO+8DuyIgOlhzbj8hzLm75MriTFnKLPhuTH0uZZJgdjLyT+vvkFVnKI0oGkuzkWmHNUXi5jyZ66MHI6nJcOV54ZJO822U7SIplUZhh9I3N1A9CsRpU8GIhyxWIMMpxfn2eByVA+HXFiIzIC31',
                'sec-ch-ua': '"Chromium";v="146", "Not-A.Brand";v="24", "Microsoft Edge";v="146"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Windows"',
                'x-umami-share-token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3ZWJzaXRlSWQiOiIwYTY1YTEzZi01Mjc4LTQzNDYtODYzMy00NDZmNWFkN2Y4NzAiLCJpYXQiOjE3NzQ5NDc1MzR9.rVRhZuh_C4rA_cI2Cjk6cRomrPHlJ3D-Hg_dEjsqjKo'
            }
        });

        if (!response.ok) {
            console.error('获取在线人数失败：', response.status);
            return {visitors: 0};
        }

        const data = await response.json();
        return data;
    }

    /**
     * 获取统计数据
     */
    async function fetchStatsData(config) {
        const urlParams = new URLSearchParams(config.params);
        const fullUrl = `${config.url}?${urlParams.toString()}`;

        const response = await fetch(fullUrl, {
            method: 'GET',
            headers: config.headers
        });

        if (!response.ok) {
            throw new Error(`请求失败：${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (!data || typeof data !== 'object') {
            throw new Error('返回数据格式错误');
        }

        return data;
    }

})();
