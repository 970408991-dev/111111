// 排行榜管理系统
class LeaderboardManager {
    constructor() {
        this.leaderboards = {
            fruit: [],
            main: [],
            gourmet: []
        };
        this.currentMap = 'fruit';
        this.loadLeaderboards();
    }
    
    // 添加游戏记录到排行榜
    addGameRecord(gameData) {
        const { score, length, map, skin, stats, timestamp } = gameData;
        
        const record = {
            score: score,
            length: length,
            skin: skin,
            stats: stats,
            timestamp: timestamp,
            date: new Date(timestamp).toLocaleDateString('zh-CN'),
            isCurrentPlayer: true
        };
        
        // 添加到对应地图的排行榜
        this.leaderboards[map].push(record);
        
        // 按分数降序排序，分数相同时按时间短者优先
        this.leaderboards[map].sort((a, b) => {
            if (a.score !== b.score) {
                return b.score - a.score;
            }
            return a.timestamp - b.timestamp;
        });
        
        // 只保留前10名
        this.leaderboards[map] = this.leaderboards[map].slice(0, 10);
        
        // 更新其他记录的isCurrentPlayer状态
        this.leaderboards[map].forEach((record, index) => {
            if (index > 0) {
                record.isCurrentPlayer = false;
            }
        });
        
        this.saveLeaderboards();
        this.updateLeaderboardDisplay();
        
        // 检查是否创造新纪录
        if (this.isNewRecord(map, score)) {
            this.showNewRecordNotification(map, score);
        }
        
        // 检查皮肤解锁条件
        this.checkSkinUnlockConditions();
    }
    
    // 检查是否创造新纪录
    isNewRecord(map, score) {
        const leaderboard = this.leaderboards[map];
        return leaderboard.length === 0 || score > leaderboard[0].score;
    }
    
    // 显示新纪录通知
    showNewRecordNotification(map, score) {
        const mapNames = {
            fruit: '水果地图',
            main: '主食地图',
            gourmet: '美食地图'
        };
        
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = 'new-record-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <h3>🏆 新纪录！</h3>
                <p>${mapNames[map]}</p>
                <p>分数：${score}</p>
                <div class="celebration">
                    <div class="firework"></div>
                    <div class="firework"></div>
                    <div class="firework"></div>
                </div>
            </div>
        `;
        
        // 添加样式
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(45deg, #FFD700, #FFA500);
            color: #8B4513;
            padding: 2rem;
            border-radius: 20px;
            text-align: center;
            z-index: 1000;
            animation: newRecordCelebration 2s ease-out;
            box-shadow: 0 0 30px rgba(255,215,0,0.8);
        `;
        
        // 添加庆祝动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes newRecordCelebration {
                0% {
                    transform: translate(-50%, -50%) scale(0.5);
                    opacity: 0;
                }
                50% {
                    transform: translate(-50%, -50%) scale(1.2);
                    opacity: 1;
                }
                100% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
            }
            
            .firework {
                position: absolute;
                width: 10px;
                height: 10px;
                background: #FFD700;
                border-radius: 50%;
                animation: fireworkExplosion 1s ease-out;
            }
            
            .firework:nth-child(1) {
                top: 20px;
                left: 20px;
                animation-delay: 0.2s;
            }
            
            .firework:nth-child(2) {
                top: 20px;
                right: 20px;
                animation-delay: 0.4s;
            }
            
            .firework:nth-child(3) {
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                animation-delay: 0.6s;
            }
            
            @keyframes fireworkExplosion {
                0% {
                    transform: scale(0);
                    opacity: 1;
                }
                100% {
                    transform: scale(3);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // 播放庆祝音效
        if (window.audioManager) {
            window.audioManager.playSound('newRecord');
        }
        
        // 5秒后移除
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.5s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
                document.head.removeChild(style);
            }, 500);
        }, 5000);
    }
    
    // 更新排行榜显示
    updateLeaderboardDisplay() {
        this.updateLeaderboardContent();
        this.updateLeaderboardTabs();
    }
    
    // 更新排行榜内容
    updateLeaderboardContent() {
        const content = document.getElementById('leaderboardContent');
        if (!content) return;
        
        const leaderboard = this.leaderboards[this.currentMap];
        
        if (leaderboard.length === 0) {
            content.innerHTML = `
                <div class="empty-leaderboard">
                    <h3>暂无记录</h3>
                    <p>成为第一个创造纪录的玩家吧！</p>
                </div>
            `;
            return;
        }
        
        content.innerHTML = leaderboard.map((record, index) => {
            const rank = index + 1;
            const rankClass = this.getRankClass(rank);
            const skinIcon = this.getSkinIcon(record.skin);
            
            return `
                <div class="leaderboard-entry ${record.isCurrentPlayer ? 'current' : ''}">
                    <div class="rank ${rankClass}">${rank}</div>
                    <div class="entry-info">
                        <div class="entry-score">${record.score}分</div>
                        <div class="entry-details">
                            ${record.date} | 长度：${record.length}节
                            ${record.stats ? ` | 特殊食物：${record.stats.specialFoodEaten || 0}个` : ''}
                        </div>
                    </div>
                    <div class="skin-icon" style="background: ${this.getSkinColor(record.skin)}">
                        ${skinIcon}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // 更新排行榜标签页
    updateLeaderboardTabs() {
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(tab => {
            const mapId = tab.dataset.map;
            const isActive = mapId === this.currentMap;
            
            tab.classList.toggle('active', isActive);
            
            // 更新标签页上的记录数量
            const recordCount = this.leaderboards[mapId].length;
            const countElement = tab.querySelector('.record-count');
            if (countElement) {
                countElement.textContent = recordCount;
            } else if (recordCount > 0) {
                const countSpan = document.createElement('span');
                countSpan.className = 'record-count';
                countSpan.textContent = recordCount;
                tab.appendChild(countSpan);
            }
        });
    }
    
    // 获取排名样式类
    getRankClass(rank) {
        if (rank === 1) return 'first';
        if (rank === 2) return 'second';
        if (rank === 3) return 'third';
        return '';
    }
    
    // 获取皮肤图标
    getSkinIcon(skinId) {
        const skinIcons = {
            default: '🐍',
            strawberry: '🍓',
            bread: '🍞',
            blueberry: '🫐',
            noodle: '🍜',
            cake: '🧁',
            fruit_king: '👑',
            chef: '👨‍🍳',
            gourmet: '🍽️',
            champion: '⭐',
            master: '🌈',
            bomb_master: '💣',
            gourmet_expert: '🍴',
            speed_demon: '⚡',
            centurion: '💯',
            ultimate: '🌟'
        };
        return skinIcons[skinId] || '🐍';
    }
    
    // 获取皮肤颜色
    getSkinColor(skinId) {
        const skinColors = {
            default: '#4CAF50',
            strawberry: '#FF6B6B',
            bread: '#DEB887',
            blueberry: '#4A90E2',
            noodle: '#F5F5DC',
            cake: '#FFB6C1',
            fruit_king: '#FFD700',
            chef: '#8B4513',
            gourmet: '#D4AF37',
            champion: '#9370DB',
            master: '#FF69B4',
            bomb_master: '#FF4500',
            gourmet_expert: '#FF1493',
            speed_demon: '#00BFFF',
            centurion: '#FFD700',
            ultimate: '#FF69B4'
        };
        return skinColors[skinId] || '#4CAF50';
    }
    
    // 切换地图
    switchMap(mapId) {
        this.currentMap = mapId;
        this.updateLeaderboardDisplay();
    }
    
    // 更新排行榜预览（游戏结束界面）
    updatePreview(map, score) {
        const preview = document.getElementById('leaderboardPreview');
        if (!preview) return;
        
        const leaderboard = this.leaderboards[map];
        const currentRecord = leaderboard.find(record => record.isCurrentPlayer);
        
        if (!currentRecord) return;
        
        const rank = leaderboard.indexOf(currentRecord) + 1;
        const totalRecords = leaderboard.length;
        
        preview.innerHTML = `
            <div class="preview-header">
                <h4>${this.getMapName(map)}排行榜</h4>
            </div>
            <div class="preview-content">
                <div class="preview-rank">
                    <span class="rank-number">${rank}</span>
                    <span class="rank-label">第${rank}名</span>
                </div>
                <div class="preview-details">
                    <div class="preview-score">${score}分</div>
                    <div class="preview-total">共${totalRecords}条记录</div>
                </div>
            </div>
        `;
        
        // 如果是新纪录，添加特殊效果
        if (rank === 1) {
            preview.classList.add('new-record');
            preview.innerHTML += `
                <div class="new-record-badge">
                    🏆 新纪录！
                </div>
            `;
        }
    }
    
    // 获取地图名称
    getMapName(mapId) {
        const mapNames = {
            fruit: '水果地图',
            main: '主食地图',
            gourmet: '美食地图'
        };
        return mapNames[mapId] || mapId;
    }
    
    // 检查皮肤解锁条件
    checkSkinUnlockConditions() {
        if (window.skinManager) {
            window.skinManager.checkUnlockConditions();
        }
    }
    
    // 获取排行榜数据（用于分享）
    getLeaderboardData(map) {
        const leaderboard = this.leaderboards[map] || [];
        return {
            map: this.getMapName(map),
            records: leaderboard.slice(0, 5).map((record, index) => ({
                rank: index + 1,
                score: record.score,
                date: record.date,
                skin: record.skin
            })),
            totalRecords: leaderboard.length
        };
    }
    
    // 生成分享图片
    generateShareImage(map) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = 400;
        canvas.height = 500;
        
        // 背景
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#667eea');
        gradient.addColorStop(1, '#764ba2');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 标题
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('贪吃蛇大冒险', canvas.width / 2, 40);
        
        ctx.font = '18px Arial';
        ctx.fillText(`${this.getMapName(map)}排行榜`, canvas.width / 2, 70);
        
        // 排行榜
        const leaderboard = this.leaderboards[map] || [];
        const topRecords = leaderboard.slice(0, 5);
        
        ctx.font = '16px Arial';
        ctx.textAlign = 'left';
        
        topRecords.forEach((record, index) => {
            const y = 120 + index * 60;
            const rank = index + 1;
            
            // 排名
            ctx.fillStyle = this.getRankColor(rank);
            ctx.font = 'bold 20px Arial';
            ctx.fillText(`${rank}.`, 20, y);
            
            // 分数
            ctx.fillStyle = 'white';
            ctx.font = '16px Arial';
            ctx.fillText(`${record.score}分`, 60, y);
            
            // 日期
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.font = '14px Arial';
            ctx.fillText(record.date, 60, y + 20);
        });
        
        // 底部信息
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`共${leaderboard.length}条记录`, canvas.width / 2, canvas.height - 20);
        
        return canvas.toDataURL();
    }
    
    // 获取排名颜色
    getRankColor(rank) {
        if (rank === 1) return '#FFD700';
        if (rank === 2) return '#C0C0C0';
        if (rank === 3) return '#CD7F32';
        return 'white';
    }
    
    // 分享排行榜
    shareLeaderboard(map) {
        const data = this.getLeaderboardData(map);
        const shareText = `我在贪吃蛇大冒险${data.map}中获得了${data.records[0]?.score || 0}分！快来挑战吧！`;
        
        if (navigator.share) {
            navigator.share({
                title: '贪吃蛇大冒险',
                text: shareText,
                url: window.location.href
            });
        } else {
            // 复制到剪贴板
            navigator.clipboard.writeText(shareText).then(() => {
                this.showShareNotification('已复制到剪贴板');
            });
        }
    }
    
    // 显示分享通知
    showShareNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'share-notification';
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }
    
    // 清空排行榜
    clearLeaderboard(map) {
        if (confirm('确定要清空排行榜吗？此操作不可恢复！')) {
            this.leaderboards[map] = [];
            this.saveLeaderboards();
            this.updateLeaderboardDisplay();
        }
    }
    
    // 导出排行榜数据
    exportLeaderboard(map) {
        const data = this.getLeaderboardData(map);
        const json = JSON.stringify(data, null, 2);
        
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `贪吃蛇排行榜_${data.map}_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
    }
    
    // 导入排行榜数据
    importLeaderboard(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.map && data.records) {
                    const mapId = this.getMapIdFromName(data.map);
                    if (mapId) {
                        this.leaderboards[mapId] = data.records.map(record => ({
                            ...record,
                            isCurrentPlayer: false,
                            timestamp: new Date(record.date).getTime()
                        }));
                        this.saveLeaderboards();
                        this.updateLeaderboardDisplay();
                        this.showShareNotification('排行榜数据导入成功！');
                    }
                }
            } catch (error) {
                this.showShareNotification('文件格式错误！');
            }
        };
        reader.readAsText(file);
    }
    
    // 从地图名称获取地图ID
    getMapIdFromName(mapName) {
        const mapNames = {
            '水果地图': 'fruit',
            '主食地图': 'main',
            '美食地图': 'gourmet'
        };
        return mapNames[mapName];
    }
    
    // 获取统计信息
    getStatistics() {
        const stats = {
            totalGames: 0,
            totalScore: 0,
            averageScore: 0,
            bestScore: 0,
            totalLength: 0,
            averageLength: 0,
            maps: {}
        };
        
        Object.keys(this.leaderboards).forEach(mapId => {
            const leaderboard = this.leaderboards[mapId];
            const mapStats = {
                games: leaderboard.length,
                bestScore: leaderboard.length > 0 ? leaderboard[0].score : 0,
                totalScore: leaderboard.reduce((sum, record) => sum + record.score, 0),
                totalLength: leaderboard.reduce((sum, record) => sum + record.length, 0)
            };
            
            mapStats.averageScore = mapStats.games > 0 ? Math.round(mapStats.totalScore / mapStats.games) : 0;
            mapStats.averageLength = mapStats.games > 0 ? Math.round(mapStats.totalLength / mapStats.games) : 0;
            
            stats.maps[mapId] = mapStats;
            stats.totalGames += mapStats.games;
            stats.totalScore += mapStats.totalScore;
            stats.bestScore = Math.max(stats.bestScore, mapStats.bestScore);
            stats.totalLength += mapStats.totalLength;
        });
        
        stats.averageScore = stats.totalGames > 0 ? Math.round(stats.totalScore / stats.totalGames) : 0;
        stats.averageLength = stats.totalGames > 0 ? Math.round(stats.totalLength / stats.totalGames) : 0;
        
        return stats;
    }
    
    // 保存排行榜数据
    saveLeaderboards() {
        localStorage.setItem('leaderboards', JSON.stringify(this.leaderboards));
    }
    
    // 加载排行榜数据
    loadLeaderboards() {
        const saved = localStorage.getItem('leaderboards');
        if (saved) {
            this.leaderboards = JSON.parse(saved);
        }
    }
}

