(function (window, document, $) {
    'use strict';

    var consoleApi = window.UserConsole || {};

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            }[character];
        });
    }

    function safeUrl(value, allowRelative) {
        var raw = String(value == null ? '' : value).trim();
        if (!raw) return '';
        try {
            var parsed = new URL(raw, window.location.origin);
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
            if (allowRelative && raw.charAt(0) === '/') return raw;
            return parsed.href;
        } catch (error) {
            return '';
        }
    }

    function paginationItems(currentPage, totalPages) {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, function (_, index) { return index + 1; });
        }
        var pages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
            .filter(function (page) { return page >= 1 && page <= totalPages; })
            .filter(function (page, index, list) { return list.indexOf(page) === index; })
            .sort(function (a, b) { return a - b; });
        var result = [];
        pages.forEach(function (page, index) {
            if (index > 0 && page - pages[index - 1] > 1) result.push('ellipsis-' + index);
            result.push(page);
        });
        return result;
    }

    function renderPagination(container, currentPage, totalPages, onPageChange) {
        var node = typeof container === 'string' ? document.getElementById(container) : container;
        if (!node) return;
        node.innerHTML = '';
        currentPage = Math.max(1, Number(currentPage) || 1);
        totalPages = Math.max(0, Number(totalPages) || 0);
        if (totalPages <= 1) return;

        var nav = document.createElement('nav');
        nav.className = 'console-pagination';
        nav.setAttribute('aria-label', '分页导航');
        var list = document.createElement('ul');
        list.className = 'pagination pagination-sm mb-0';

        function appendButton(label, targetPage, disabled, active, ariaLabel) {
            var item = document.createElement('li');
            item.className = 'page-item' + (disabled ? ' disabled' : '') + (active ? ' active' : '');
            if (typeof targetPage === 'string') {
                item.classList.add('console-pagination__ellipsis');
                var ellipsis = document.createElement('span');
                ellipsis.className = 'page-link';
                ellipsis.textContent = '…';
                item.appendChild(ellipsis);
            } else {
                var button = document.createElement('button');
                button.type = 'button';
                button.className = 'page-link';
                button.textContent = label;
                if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
                if (active) button.setAttribute('aria-current', 'page');
                button.disabled = disabled;
                if (!disabled && !active) {
                    button.addEventListener('click', function () { onPageChange(targetPage); });
                }
                item.appendChild(button);
            }
            list.appendChild(item);
        }

        appendButton('上一页', currentPage - 1, currentPage <= 1, false, '上一页');
        paginationItems(currentPage, totalPages).forEach(function (page) {
            if (typeof page === 'string') {
                appendButton('…', page, true, false, '');
            } else {
                appendButton(String(page), page, false, page === currentPage, '第 ' + page + ' 页');
            }
        });
        appendButton('下一页', currentPage + 1, currentPage >= totalPages, false, '下一页');
        nav.appendChild(list);
        node.appendChild(nav);
    }

    consoleApi.escapeHtml = escapeHtml;
    consoleApi.safeHttpUrl = function (value) { return safeUrl(value, false); };
    consoleApi.safeImageUrl = function (value) { return safeUrl(value, true); };
    consoleApi.renderPagination = renderPagination;
    window.UserConsole = consoleApi;

    var pageTitles = {
        index: ['概览', '账户运行状态与接口使用情况'],
        control_profile: ['账户安全', '管理授权 IP、邮箱、密码与 API Key'],
        control_links: ['友情链接', '管理站点展示与申请记录'],
        control_balancelog: ['资金明细', '查看余额变化和计费记录'],
        control_redeem: ['卡密兑换', '兑换额度并查看历史记录'],
        control_log: ['操作日志', '追踪账户安全与重要操作'],
        control_advertisements: ['广告位', '购买、配置和维护广告展示'],
        control_sponsor: ['赞赏支持', '查看赞赏方式和支持记录']
    };

    function currentRoute() {
        var query = window.location.search.replace(/^\?/, '').split('&')[0];
        if (!query || query.indexOf('=') !== -1) return 'index';
        return query;
    }

    function enhanceTables(root) {
        var scope = root || document;
        scope.querySelectorAll('.page-user-console table:not([data-console-table="off"])').forEach(function (table) {
            table.classList.add('console-responsive-table');
            var labels = Array.from(table.querySelectorAll('thead th')).map(function (th, index) {
                var label = (th.textContent || '').replace(/\s+/g, ' ').trim();
                return label || (index === 0 ? '选择' : '信息');
            });
            table.querySelectorAll('tbody tr').forEach(function (row) {
                Array.from(row.children).forEach(function (cell, index) {
                    if (cell.tagName !== 'TD') return;
                    if (cell.hasAttribute('colspan')) {
                        cell.setAttribute('data-label', '');
                        return;
                    }
                    cell.setAttribute('data-label', labels[index] || '信息');
                });
            });
        });
    }

    function updateNavigation() {
        var route = currentRoute();
        document.body.setAttribute('data-console-route', route);
        document.querySelectorAll('#nav-main .nav-main-item.open').forEach(function (item) {
            item.classList.remove('open');
        });
        document.querySelectorAll('#nav-main .nav-main-link').forEach(function (link) {
            var href = link.getAttribute('href') || '';
            var linkRoute = href.indexOf('?') >= 0 ? href.split('?')[1].split('&')[0] : '';
            var active = (route === 'index' && (linkRoute === 'index' || linkRoute === '')) || linkRoute === route;
            link.classList.toggle('active', active);
            if (active) {
                link.setAttribute('aria-current', 'page');
                var submenu = link.closest('.nav-main-submenu');
                if (submenu && submenu.parentElement) {
                    submenu.parentElement.classList.add('open');
                    var trigger = submenu.parentElement.querySelector(':scope > .nav-main-link-submenu');
                    if (trigger) trigger.setAttribute('aria-expanded', 'true');
                }
            } else {
                link.removeAttribute('aria-current');
            }
        });

        var title = pageTitles[route] || ['用户控制台', '管理账户与服务'];
        document.querySelectorAll('.user-console-context__title').forEach(function (titleNode) {
            titleNode.textContent = title[0];
        });
        document.querySelectorAll('.user-console-context__subtitle').forEach(function (subtitleNode) {
            subtitleNode.textContent = title[1];
        });
    }

    function enhanceContent(root) {
        var container = root || document.getElementById('pjax-container') || document;
        enhanceTables(container);
        var first = container.firstElementChild;
        if (first) {
            first.classList.remove('console-enter');
            void first.offsetWidth;
            first.classList.add('console-enter');
        }
        updateNavigation();
    }

    function updateProgress() {
        var progress = document.getElementById('scroll-progress');
        if (!progress) return;
        var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progress.style.width = (ratio * 100).toFixed(2) + '%';
    }

    function isDarkModeActive() {
        var page = document.getElementById('page-container');
        try {
            var stored = window.localStorage.getItem('codebaseDarkMode');
            if (stored !== null) {
                return stored !== '' && stored !== '0' && stored !== 'false';
            }
        } catch (error) {}
        if (page && page.classList.contains('remember-theme')) return page.classList.contains('dark-mode');
        return !!(page && page.classList.contains('dark-mode'))
            || document.body.classList.contains('theme-dark')
            || document.documentElement.classList.contains('theme-dark');
    }

    function syncThemeState() {
        var dark = typeof window.BugPkSyncConsoleTheme === 'function'
            ? window.BugPkSyncConsoleTheme()
            : isDarkModeActive();
        document.body.classList.toggle('theme-dark', dark);
        document.body.classList.toggle('theme-light', !dark);
        document.documentElement.classList.toggle('theme-dark', dark);
        document.documentElement.classList.toggle('theme-light', !dark);
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
        if (window.x && typeof window.x.updateBarChartTheme === 'function') {
            window.x.updateBarChartTheme();
        }
        return dark;
    }

    function updateThemeIcon() {
        var icon = document.querySelector('[data-action="dark_mode_toggle"] i');
        if (!icon) return;
        var dark = syncThemeState();
        icon.classList.toggle('fa-moon', !dark);
        icon.classList.toggle('fa-sun', dark);
    }

    function preventZoomGestures() {
        ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (eventName) {
            document.addEventListener(eventName, function (event) {
                event.preventDefault();
            }, { passive: false });
        });
        document.addEventListener('touchmove', function (event) {
            if (event.touches && event.touches.length > 1) event.preventDefault();
        }, { passive: false });
    }

    var observerTimer = null;
    var content = document.getElementById('pjax-container');
    if (content && window.MutationObserver) {
        new MutationObserver(function () {
            window.clearTimeout(observerTimer);
            observerTimer = window.setTimeout(function () {
                enhanceTables(content);
                updateProgress();
            }, 40);
        }).observe(content, { childList: true, subtree: true });
    }

    if (window.MutationObserver) {
        new MutationObserver(updateThemeIcon).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        var pageContainer = document.getElementById('page-container');
        if (pageContainer) {
            new MutationObserver(updateThemeIcon).observe(pageContainer, { attributes: true, attributeFilter: ['class'] });
        }
    }
    window.addEventListener('storage', updateThemeIcon);
    document.addEventListener('bugpk:theme-sync', updateThemeIcon);

    document.addEventListener('click', function (event) {
        var navLink = event.target.closest('#nav-main a[data-pjax]');
        if (!navLink || window.innerWidth >= 992) return;
        if (window.Codebase && typeof window.Codebase.layout === 'function') {
            window.Codebase.layout('sidebar_close');
        }
    });

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    function initConsole() {
        preventZoomGestures();
        enhanceContent(content);
        syncThemeState();
        updateThemeIcon();
        updateProgress();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initConsole);
    } else {
        initConsole();
    }

    if ($) {
        $(document).on('pjax:complete', function () {
            enhanceContent(document.getElementById('pjax-container'));
            updateThemeIcon();
            updateProgress();
        });
    }
})(window, document, window.jQuery);
