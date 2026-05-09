// 页面加载完成后执行
window.onload = function() {
    // 读取本地data.json文件
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            // 按日期降序排列数据（最新的比赛在最上面）
            data.records.sort((a, b) => new Date(b.date) - new Date(a.date));

            // 渲染表格
            renderMatchesTable(data.records);

            // 统计数据并更新统计卡片
            updateStats(data.records);
        })
        .catch(error => console.error('Error loading data:', error));
};

// 经典比赛视频地址映射
const classicMatches = {
    '北京奥运会': 'https://www.bilibili.com/video/BV1eF411y7oh/',
    '苏迪曼杯': 'https://www.bilibili.com/video/BV1QfBzBfE93/',
    '广州亚运会': 'https://www.douyin.com/jingxuan/search/2010%E5%B9%B4%E5%B9%BF%E5%B7%9E%E4%BA%9A%E8%BF%90%E4%BC%9A%E6%9D%8E%E4%B8%89%E6%9D%8E%E5%AE%97%E4%BC%9F?aid=39077985-6248-45d7-bfde-4353bfc2d798&modal_id=7199283571943673148&type=general',
    '世界羽毛球锦标赛': 'https://www.bilibili.com/video/BV1HUvmBZEZ1/',
    '伦敦奥运会': 'https://www.bilibili.com/video/BV1zt411175e/',
    '仁川亚运会': 'https://www.douyin.com/jingxuan/search/2014%E5%B9%B4%E4%BB%81%E5%B7%9D%E4%BA%9A%E8%BF%90%E4%BC%9A%E6%9E%97%E4%B8%89%E6%9D%8E%E5%AE%97%E4%BC%9F?aid=0f7bbfb9-fc1a-4024-a544-d190da4a1567&modal_id=7199489114788416772&type=general',
    '里约奥运会': 'https://www.bilibili.com/video/BV1Dm421K7NG/',
    '全英羽毛球公开赛': 'https://www.bilibili.com/video/BV1AnAMzXE8V/',
    '中国羽毛球公开赛': ''
};

/**
 * 根据赛事名称和日期获取视频链接
 * @param {string} eventName - 赛事名称
 * @param {string} date - 比赛日期
 * @returns {string} - 视频链接，如果没有匹配则返回空字符串
 */
function getVideoUrl(eventName, date) {
    // 2012年全英羽毛球公开赛不跳转
    if (eventName === '全英羽毛球公开赛' && date.startsWith('2012')) {
        return '';
    }

    for (const [keyword, url] of Object.entries(classicMatches)) {
        if (eventName.includes(keyword)) {
            return url;
        }
    }
    return '';
}

/**
 * 渲染交手记录表格
 * @param {Array} matches - 交手记录数据
 */
function renderMatchesTable(matches) {
    const tableBody = document.querySelector('#matches-table tbody');
    tableBody.innerHTML = ''; // 清空表格

    // 遍历数据，生成表格行
    matches.forEach(match => {
        const row = document.createElement('tr');

        // 根据胜者添加对应的类名
        if (match.winner === '林丹') {
            row.classList.add('lin-win');
        } else if (match.winner === '李宗伟') {
            row.classList.add('lee-win');
        }

        // 格式化比分，将数组转换为字符串
        const scoreStr = match.score.join(', ');

        // 获取视频链接
        const videoUrl = getVideoUrl(match.event, match.date);

        // 根据是否有视频链接决定是否添加超链接
        let eventHtml = match.event;
        if (videoUrl) {
            eventHtml = `<a href="${videoUrl}" target="_blank" class="event-link">${match.event}</a>`;
        }

        // 创建表格单元格
        row.innerHTML = `
            <td>${match.date}</td>
            <td>${eventHtml}</td>
            <td>${match.round}</td>
            <td>${scoreStr}</td>
            <td>${match.winner}</td>
        `;

        // 添加到表格中
        tableBody.appendChild(row);
    });
}

/**
 * 统计数据并更新统计卡片
 * @param {Array} matches - 交手记录数据
 */
function updateStats(matches) {
    // 统计总交手次数
    const totalMatches = matches.length;

    // 统计林丹胜场数
    const linWins = matches.filter(match => match.winner === '林丹').length;

    // 统计李宗伟胜场数
    const leeWins = matches.filter(match => match.winner === '李宗伟').length;

    // 更新林丹胜场数字
    const linStatItem = document.querySelector('.stat-lin');
    linStatItem.querySelector('.wins-count').textContent = linWins;
    // 设置进度条填充宽度 (28/40 = 70%)
    const linFillWidth = (linWins / totalMatches) * 100;
    linStatItem.querySelector('.lin-fill').style.setProperty('--fill-width', `${linFillWidth}%`);

    // 更新李宗伟胜场数字
    const leeStatItem = document.querySelector('.stat-lee');
    leeStatItem.querySelector('.wins-count').textContent = leeWins;
    // 设置进度条填充宽度 (12/40 = 30%)
    const leeFillWidth = (leeWins / totalMatches) * 100;
    leeStatItem.querySelector('.lee-fill').style.setProperty('--fill-width', `${leeFillWidth}%`);

    // 更新总交手次数
    document.querySelector('.stat-total .total-number').textContent = totalMatches;
}