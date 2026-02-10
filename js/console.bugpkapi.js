// BugPk-Api 控制台精美标题卡片
function printBugpkApiTitle() {
    // 清空控制台
    console.clear();
    
    // 核心标题卡片（渐变背景+阴影+精致样式）
    console.log(
        "%c  BugPk-Api  ",
        `
            background: linear-gradient(135deg, #165DFF 0%, #4080FF 100%);
            color: #ffffff;
            font-size: 24px;
            font-weight: 700;
            padding: 15px 30px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(22, 93, 255, 0.3);
            letter-spacing: 2px;
            font-family: 'Arial', 'Microsoft Yahei', sans-serif;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        `
    );
    
    // 可选：添加一行极简网址（如需纯标题可删除此段）
    console.log(
        "%c  https://api.bugpk.com  ",
        "color: #165DFF; background: #EFF6FF; padding: 8px 20px; border-radius: 8px; margin-top: 10px; font-size: 14px; border: 1px solid #E0E7FF;"
    );
}

// 执行标题输出
printBugpkApiTitle();