    // 天气图标映射
    const weatherIcons = {
        '晴': '☀️',
        '多云': '⛅',
        '阴': '☁️',
        '小雨': '🌧️',
        '中雨': '🌦️',
        '大雨': '⛈️',
        '雷阵雨': '🌩️',
        '雪': '❄️',
        '雾': '🌫️',
        '风': '💨'
    };

    // 获取天气图标
    function getWeatherIcon(type) {
        for (const key in weatherIcons) {
            if (type.includes(key)) {
                return weatherIcons[key];
            }
        }
        return '🌡️';
    }

    // 创建天气卡片
    function createWeatherCard(data, isError = false) {
        // 移除旧卡片
        const oldCard = document.querySelector('.weather-card');
        oldCard && oldCard.remove();

        const card = document.createElement('div');
        card.className = `weather-card ${isError ? 'error' : ''} fade-in`;

        if (isError) {
            card.innerHTML = `
                    <div class="card-header">
                        <div class="card-location">⚠️ 获取失败</div>
                        <button class="close-btn">&times;</button>
                    </div>
                    <div class="error-message">
                        <p>${data.message || '天气信息加载失败，请检查网络'}</p>
                    </div>
                `;
        } else {
            const today = data.data.forecast[0];
            const icon = getWeatherIcon(today.type);

            // 处理预报数据
            const forecastHtml = data.data.forecast.slice(0, 5).map(day => {
                const dayIcon = getWeatherIcon(day.type);
                return `
                        <div class="forecast-item">
                            <div class="forecast-date">${day.ymd.split('-').slice(1).join('/')}</div>
                            <div class="forecast-icon">${dayIcon}</div>
                            <div class="forecast-temp">${day.low.replace('低温 ', '')}</div>
                            <div class="forecast-temp">${day.high.replace('高温 ', '')}</div>
                        </div>
                    `;
            }).join('');

            card.innerHTML = `
                    <div class="card-header">
                        <div class="card-location">
                            ${icon} ${data.cityInfo.parent} ${data.cityInfo.city}
                        </div>
                        <div class="card-time">${data.time}</div>
                        <button class="close-btn">&times;</button>
                    </div>
                    <div class="card-body">
                        <div class="current-weather">
                            <div class="temp">${data.data.wendu}°</div>
                            <div class="weather-info">
                                <div class="condition">${today.type} ${icon}</div>
                                <div class="meta">湿度: ${data.data.shidu}</div>
                                <div class="meta">空气质量: ${data.data.quality}</div>
                            </div>
                        </div>
                        <div class="forecast">
                            ${forecastHtml}
                        </div>
                    </div>
                `;
        }

        document.body.appendChild(card);

        // 关闭按钮事件
        const closeBtn = card.querySelector('.close-btn');
        closeBtn.addEventListener('click', () => {
            card.classList.add('fade-out');
            setTimeout(() => card.remove(), 300);
        });

        // 3秒自动关闭
        setTimeout(() => {
            card.classList.add('fade-out');
            setTimeout(() => card.remove(), 300);
        }, 3000);
    }

    // 显示加载卡片
    function showLoadingCard() {
        const oldCard = document.querySelector('.weather-card');
        oldCard && oldCard.remove();

        const card = document.createElement('div');
        card.className = 'weather-card fade-in';
        card.innerHTML = `
                <div class="loading">
                    <div class="loading-spinner"></div>
                    <div class="loading-text">正在获取天气...</div>
                </div>
                <button class="close-btn">&times;</button>
            `;

        document.body.appendChild(card);

        const closeBtn = card.querySelector('.close-btn');
        closeBtn.addEventListener('click', () => {
            card.remove();
        });
    }

    // 获取天气数据
    async function fetchWeatherData() {
        try {
            showLoadingCard();

            // 替换为真实接口地址
            const apiUrl = 'https://api.bugpk.com/api/weather';
            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.code !== 200) {
                throw new Error(data.message || '接口返回错误');
            }

            createWeatherCard(data);
        } catch (error) {
            createWeatherCard({ message: error.message }, true);
        }
    }

    // 页面加载完成后执行
    window.addEventListener('DOMContentLoaded', fetchWeatherData);

    // 监听窗口变化确保适配
    window.addEventListener('resize', () => {
        const card = document.querySelector('.weather-card');
        if (card) {
            // 重新计算位置（可选优化）
            // 这里可根据需要调整定位逻辑
        }
    });