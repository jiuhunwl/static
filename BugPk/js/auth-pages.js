(function (window, document) {
    'use strict';

    var preferenceKey = 'bugpkAuthTheme';
    var codebaseDarkKey = 'codebaseDarkMode';

    function codebaseDarkEnabled() {
        try {
            var value = window.localStorage.getItem(codebaseDarkKey);
            return value !== null && value !== '' && value !== '0' && value !== 'false';
        } catch (error) {
            return false;
        }
    }

    function storedTheme() {
        try {
            if (codebaseDarkEnabled()) return 'dark';
            var preference = window.localStorage.getItem(preferenceKey);
            if (preference === 'dark' || preference === 'light') return preference;
        } catch (error) {}

        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    }

    function updateButton(theme) {
        var button = document.querySelector('[data-auth-theme-toggle]');
        if (!button) return;

        var dark = theme === 'dark';
        var icon = button.querySelector('i');
        var label = button.querySelector('span');
        button.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
        button.setAttribute('title', dark ? '切换到浅色模式' : '切换到深色模式');
        button.setAttribute('aria-pressed', dark ? 'true' : 'false');
        if (icon) icon.className = dark ? 'fa fa-sun' : 'fa fa-moon';
        if (label) label.textContent = dark ? '浅色' : '深色';
    }

    function applyTheme(theme, persist) {
        var dark = theme === 'dark';
        document.documentElement.classList.toggle('theme-dark', dark);
        document.documentElement.classList.toggle('theme-light', !dark);
        if (document.body) {
            document.body.classList.toggle('theme-dark', dark);
            document.body.classList.toggle('theme-light', !dark);
        }

        if (persist) {
            try {
                window.localStorage.setItem(preferenceKey, dark ? 'dark' : 'light');
                if (dark) {
                    window.localStorage.setItem(codebaseDarkKey, 'true');
                } else {
                    window.localStorage.removeItem(codebaseDarkKey);
                }
            } catch (error) {}
        }

        updateButton(dark ? 'dark' : 'light');
    }

    function init() {
        applyTheme(storedTheme(), false);
        var button = document.querySelector('[data-auth-theme-toggle]');
        if (!button) return;
        button.addEventListener('click', function () {
            applyTheme(document.body.classList.contains('theme-dark') ? 'light' : 'dark', true);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window, document);
