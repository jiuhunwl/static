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
                    <div class="time-selector">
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
                            <span class="btn-icon">⚙️</span>
                            <span class="btn-text">自定义</span>
                        </button>
                    </div>
                    <div class="time-display">
                        <div class="time-range-badge">
                            <span class="time-icon">🕐</span>
                            <span class="time-text" id="stats-time-range">加载中...</span>
                        </div>
                        <button class="custom-time-trigger" id="custom-time-btn" style="display:none;">
                            <span>修改时间</span>
                        </button>
                    </div>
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
                max-width: 1200px;
                margin: 0 auto;
                padding: 16px;
            }

            .stats-widget {
                background: var(--bg-color);
                border-radius: var(--radius-lg);
                padding: 20px;
            }

            .stats-header {
                display: flex;
                flex-wrap: wrap;
                gap: 16px;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 20px;
                padding-bottom: 16px;
                border-bottom: 1px solid var(--border-color);
            }

            .time-selector {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
            }

            .time-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 8px 16px;
                border: 1px solid var(--border-color);
                background: var(--card-bg);
                color: var(--text-secondary);
                border-radius: var(--radius);
                cursor: pointer;
                font-size: 14px;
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
                font-size: 16px;
            }

            .time-display {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .time-range-badge {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 10px 16px;
                background: var(--card-bg);
                border: 1px solid var(--border-color);
                border-radius: var(--radius);
                font-size: 13px;
                color: var(--text-secondary);
                box-shadow: var(--shadow-sm);
            }

            .time-icon {
                font-size: 14px;
            }

            .time-text {
                font-weight: 500;
                color: var(--text-primary);
            }

            .custom-time-trigger {
                padding: 8px 14px;
                background: var(--card-bg);
                border: 1px dashed var(--primary-color);
                color: var(--primary-color);
                border-radius: var(--radius);
                cursor: pointer;
                font-size: 13px;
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
                margin-bottom: 20px;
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
                padding: 16px 20px;
                background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
                border-bottom: 1px solid var(--border-color);
            }

            .panel-title {
                font-size: 15px;
                font-weight: 600;
                color: var(--text-primary);
            }

            .panel-close {
                width: 28px;
                height: 28px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: none;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                border-radius: var(--radius-sm);
                font-size: 16px;
                transition: all 0.2s ease;
            }

            .panel-close:hover {
                background: rgba(0,0,0,0.05);
                color: var(--text-primary);
            }

            .panel-body {
                padding: 20px;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 16px;
            }

            .time-input-group label {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }

            .input-label {
                font-size: 13px;
                font-weight: 500;
                color: var(--text-secondary);
            }

            .time-input-group input[type="datetime-local"] {
                padding: 10px 12px;
                border: 1px solid var(--border-color);
                border-radius: var(--radius-sm);
                font-size: 14px;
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
                gap: 12px;
                padding: 16px 20px;
                border-top: 1px solid var(--border-color);
                background: var(--bg-color);
            }

            .btn-primary, .btn-secondary {
                padding: 10px 20px;
                border-radius: var(--radius-sm);
                font-size: 14px;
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
                grid-template-columns: repeat(4, 1fr);
                gap: 16px;
            }

            .stat-card {
                background: var(--card-bg);
                padding: 24px 20px;
                border-radius: var(--radius);
                box-shadow: var(--shadow-sm);
                text-align: center;
                transition: all 0.3s ease;
                border: 1px solid var(--border-color);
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
                background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .stat-card:hover {
                transform: translateY(-4px);
                box-shadow: var(--shadow-lg);
            }

            .stat-card:hover::before {
                opacity: 1;
            }

            .stat-label {
                font-size: 13px;
                color: var(--text-secondary);
                margin-bottom: 12px;
                font-weight: 500;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .stat-value {
                font-size: 32px;
                font-weight: 700;
                color: var(--text-primary);
                margin-bottom: 8px;
                background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }

            .stat-compare {
                font-size: 12px;
                color: var(--text-secondary);
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 4px;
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
                border-radius: 4px;
                margin: 0 auto;
            }

            .skeleton-label {
                width: 80px;
                height: 14px;
                margin-bottom: 16px;
            }

            .skeleton-value {
                width: 100px;
                height: 36px;
                margin-bottom: 12px;
            }

            .skeleton-compare {
                width: 60px;
                height: 12px;
            }

            .error-message {
                text-align: center;
                padding: 40px 24px;
                background: var(--card-bg);
                border-radius: var(--radius);
                box-shadow: var(--shadow);
                border: 1px solid #fecaca;
            }

            .error-icon {
                font-size: 48px;
                margin-bottom: 16px;
                display: block;
            }

            .error-text {
                color: #dc2626;
                font-size: 15px;
                font-weight: 500;
            }

            /* 平板适配 - 820px以下 */
            @media (max-width: 820px) {
                .stats-grid {
                    grid-template-columns: repeat(4, 1fr);
                    gap: 12px;
                }

                .stat-card {
                    padding: 16px 10px;
                }

                .stat-label {
                    font-size: 11px;
                    margin-bottom: 8px;
                }

                .stat-value {
                    font-size: 18px;
                }

                .stat-compare {
                    font-size: 10px;
                }
            }

            /* 手机适配 - 保持4列等比例缩小 */
            @media (max-width: 640px) {
                .umami-stats-wrapper {
                    padding: 8px;
                }

                .stats-widget {
                    padding: 12px;
                }

                .stats-header {
                    flex-direction: column;
                    align-items: stretch;
                    gap: 12px;
                    margin-bottom: 16px;
                    padding-bottom: 12px;
                }

                .time-selector {
                    justify-content: center;
                    gap: 6px;
                }

                .time-btn {
                    padding: 6px 10px;
                    font-size: 12px;
                }

                .btn-icon {
                    font-size: 14px;
                }

                .btn-text {
                    display: none;
                }

                .time-display {
                    justify-content: center;
                }

                .time-range-badge {
                    font-size: 11px;
                    padding: 6px 10px;
                }

                /* 手机端保持4列，但等比例缩小 */
                .stats-grid {
                    grid-template-columns: repeat(4, 1fr);
                    gap: 8px;
                }

                .stat-card {
                    padding: 12px 6px;
                    border-radius: 8px;
                    min-width: 0;
                }

                .stat-label {
                    font-size: 9px;
                    margin-bottom: 6px;
                    letter-spacing: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .stat-value {
                    font-size: 15px;
                    margin-bottom: 4px;
                }

                .stat-compare {
                    font-size: 9px;
                    white-space: nowrap;
                }

                .panel-body {
                    grid-template-columns: 1fr;
                    padding: 16px;
                }
            }

            /* 小屏手机进一步缩小 */
            @media (max-width: 400px) {
                .stats-grid {
                    gap: 6px;
                }

                .stat-card {
                    padding: 10px 6px;
                }

                .stat-label {
                    font-size: 8px;
                }

                .stat-value {
                    font-size: 14px;
                }

                .stat-compare {
                    font-size: 8px;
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
        {key: 'pageviews', label: '页面浏览量'},
        {key: 'visitors', label: '独立访客数'},
        {key: 'visits', label: '访问次数'},
        {key: 'totaltime', label: '总访问时长'}
    ];

    let customTimeConfig = null;

    /**
     * 初始化组件逻辑
     */
    function initWidgetLogic(shadow) {
        initCustomTimePicker(shadow);

        shadow.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const range = btn.dataset.range;
                if (!range) return;

                if (range === 'custom') {
                    if (customTimeConfig) {
                        loadStats('custom', customTimeConfig, shadow);
                    } else {
                        toggleCustomTimePanel(true, shadow);
                    }
                } else {
                    toggleCustomTimePanel(false, shadow);
                    loadStats(range, null, shadow);
                }
            });
        });

        loadStats('today', null, shadow);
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
                ${STATS_CONFIG.map(item => `
                    <div class="stat-card">
                        <div class="stat-label">${item.label}</div>
                        <div class="stat-value count-animate" data-target="${data[item.key] ?? 0}">0</div>
                        <div class="stat-compare">对比值：${comparison[item.key] ?? '-'}</div>
                    </div>
                `).join('')}
            </div>
        `;

        requestAnimationFrame(() => animateNumbers(shadow));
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
            renderStatsData(data, shadow);
        } catch (err) {
            console.error('统计数据加载错误：', err);
            showError(err.message || '数据加载失败，请检查网络或接口地址', shadow);
        }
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
