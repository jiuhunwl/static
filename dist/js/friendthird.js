document.addEventListener('DOMContentLoaded', function() {
    // console.log('开始初始化第三方链接提示框...');
    
    // 获取DOM元素
    const overlay = document.getElementById('externalLinkOverlay');
    const modal = document.querySelector('.external-link-modal');
    const domainDisplay = document.getElementById('externalDomain');
    const siteNameDisplay = document.getElementById('externalSiteName');
    const faviconDisplay = document.getElementById('externalFavicon');
    const linkDescDisplay = document.getElementById('externalLinkDesc');
    const cancelBtn = document.getElementById('cancelVisit');
    const confirmBtn = document.getElementById('confirmVisit');
    const closeIcon = document.querySelector('.close-modal');
    
    // 检查关键元素是否存在
    const requiredElements = {
        overlay, modal, cancelBtn, confirmBtn,
        domainDisplay, siteNameDisplay, faviconDisplay, linkDescDisplay
    };
    
    let missingElements = [];
    for (const [name, element] of Object.entries(requiredElements)) {
        if (!element) {
            missingElements.push(name);
        }
    }
    
    if (missingElements.length > 0) {
        // console.error(`缺少必要的DOM元素: ${missingElements.join(', ')}`);
        // console.error('第三方链接提示框无法初始化');
        return;
    }
    
    // console.log('成功获取所有必要的DOM元素');
    
    // 存储当前目标信息
    let targetUrl = '';
    let isClosing = false;
    let currentLinkInfo = {
        logo: '',
        name: '',
        desc: '',
        url: ''
    };
    
    // 初始化函数
    function init() {
        bindEvents();
        // console.log('第三方链接提示框初始化完成');
    }
    
    // 绑定所有事件处理程序
    function bindEvents() {
        // 取消访问
        cancelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeModal();
        });
        
        // 确认访问
        confirmBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            confirmVisit();
        });
        
        // 点击遮罩层关闭
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay && !isClosing) {
                closeModal();
            }
        });
        
        // 按ESC键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isModalVisible() && !isClosing) {
                closeModal();
            }
        });
        
        // 点击外部链接时显示提示
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a.external-link');
            if (link) {
                e.preventDefault();
                e.stopPropagation();
                
                if (!isModalVisible() && !isClosing) {
                    // 提取友链信息
                    const logoElement = link.querySelector('.apiicon img');
                    const nameElement = link.querySelector('h3');
                    const descElement = link.querySelector('p');
                    
                    // 存储友链信息
                    currentLinkInfo = {
                        logo: logoElement ? logoElement.src : '',
                        name: nameElement ? nameElement.textContent : '',
                        desc: descElement ? descElement.textContent : '',
                        url: link.href
                    };
                    
                    showModal(link.href);
                }
            }
        });
        
        // 关闭图标点击事件
        if (closeIcon) {
            closeIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                closeModal();
            });
        }
    }
    
    // 显示模态框
    function showModal(url) {
        // console.log('显示第三方链接提示框:', url);
        
        isClosing = false;
        targetUrl = url;
        
        try {
            const urlObj = new URL(url);
            domainDisplay.textContent = urlObj.hostname;
            
            // 填充友链信息
            siteNameDisplay.textContent = currentLinkInfo.name || urlObj.hostname.replace('www.', '');
            linkDescDisplay.textContent = currentLinkInfo.desc || '暂无描述';
            faviconDisplay.src = currentLinkInfo.logo || 'https://picsum.photos/32/32';
            
            // 处理图标加载失败的情况
            faviconDisplay.onerror = function() {
                this.src = 'https://picsum.photos/32/32';
            };
            
        } catch (err) {
            // console.error('解析URL时出错:', err);
            domainDisplay.textContent = url;
            siteNameDisplay.textContent = currentLinkInfo.name || '未知网站';
            linkDescDisplay.textContent = currentLinkInfo.desc || '暂无描述';
            faviconDisplay.src = currentLinkInfo.logo || 'https://picsum.photos/32/32';
        }
        
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // 关闭模态框
    function closeModal() {
        if (isClosing) return;
        
        // console.log('关闭第三方链接提示框');
        
        isClosing = true;
        overlay.classList.remove('active');
        
        setTimeout(() => {
            document.body.style.overflow = '';
            targetUrl = '';
            currentLinkInfo = {
                logo: '',
                name: '',
                desc: '',
                url: ''
            };
            isClosing = false;
        }, 200);
    }
    
    // 确认访问，打开目标URL
    function confirmVisit() {
        // console.log('用户确认访问:', targetUrl);
        if (targetUrl) {
            window.open(targetUrl+'?ref=bugpk', '_blank');
        }
        closeModal();
    }
    
    // 检查模态框是否可见
    function isModalVisible() {
        return overlay.classList.contains('active');
    }
    
    // 初始化提示框
    init();
    
    // 暴露公共API
    window.externalLinkPrompt = {
        show: showModal,
        hide: closeModal
    };
});