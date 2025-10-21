// 地图管理系统
class MapManager {
    constructor() {
        this.currentMap = 'fruit';
        this.unlockedMaps = ['fruit', 'main', 'gourmet']; // 默认解锁全部地图
        this.mapConfigs = {
            fruit: {
                name: '水果地图',
                description: '明亮果园风，轻快木琴旋律',
                bgColor: '#a8e6cf',
                bgGradient: 'linear-gradient(135deg, #a8e6cf 0%, #7fcdcd 100%)',
                unlockCondition: 'default',
                foodTypes: ['strawberry', 'blueberry', 'orange', 'watermelon', 'rainbow_fruit'],
                negativeTypes: ['rotten_fruit', 'poison_berry'],
                bgm: 'bgm-fruit',
                backgroundElements: [
                    { type: 'tree', x: 0.1, y: 0.2, size: 0.15 },
                    { type: 'tree', x: 0.8, y: 0.3, size: 0.12 },
                    { type: 'cherry', x: 0.2, y: 0.1, size: 0.08 },
                    { type: 'cherry', x: 0.7, y: 0.15, size: 0.06 }
                ],
                animations: {
                    leaves: { type: 'falling', speed: 0.5, density: 0.3 },
                    wind: { type: 'sway', intensity: 0.2 }
                }
            },
            main: {
                name: '主食地图',
                description: '温馨厨房风，节奏钢琴乐',
                bgColor: '#ffeaa7',
                bgGradient: 'linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)',
                unlockCondition: 'default',
                foodTypes: ['rice', 'bread', 'sandwich', 'pizza', 'golden_bread'],
                negativeTypes: ['poop', 'hot_bun'],
                bgm: 'bgm-main',
                backgroundElements: [
                    { type: 'stove', x: 0.85, y: 0.7, size: 0.12 },
                    { type: 'bread_maker', x: 0.1, y: 0.6, size: 0.1 },
                    { type: 'noodles', x: 0.3, y: 0.8, size: 0.15 },
                    { type: 'pan', x: 0.6, y: 0.1, size: 0.08 }
                ],
                animations: {
                    steam: { type: 'rising', speed: 0.3, density: 0.2 },
                    bread_pop: { type: 'bounce', interval: 3000 }
                }
            },
            gourmet: {
                name: '美食地图',
                description: '华丽餐厅风，优雅小提琴曲',
                bgColor: '#fd79a8',
                bgGradient: 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%)',
                unlockCondition: 'default',
                foodTypes: ['caviar', 'sandwich', 'steak', 'magic_dessert'],
                negativeTypes: ['poop', 'moldy_cheese'],
                bgm: 'bgm-gourmet',
                backgroundElements: [
                    { type: 'table', x: 0.5, y: 0.4, size: 0.2 },
                    { type: 'plate', x: 0.2, y: 0.3, size: 0.1 },
                    { type: 'wine_glass', x: 0.8, y: 0.2, size: 0.08 },
                    { type: 'chandelier', x: 0.5, y: 0.1, size: 0.15 }
                ],
                animations: {
                    plates: { type: 'rotate', speed: 0.1 },
                    sparkles: { type: 'twinkle', density: 0.4 }
                }
            }
        };
        
        this.loadMapProgress();
    }
    
    // 检查地图是否解锁
    isMapUnlocked(mapId) {
        // 全地图默认开放
        return true;
    }
    
    // 解锁地图
    unlockMap(mapId) {
        if (!this.unlockedMaps.includes(mapId)) {
            this.unlockedMaps.push(mapId);
            this.saveMapProgress();
            this.showUnlockNotification(mapId);
        }
    }
    
    // 检查解锁条件
    checkUnlockConditions() {
        // 全地图默认开放，无需检查
        this.unlockedMaps = ['fruit', 'main', 'gourmet'];
        this.saveMapProgress();
    }
    
    // 检查新地图解锁
    checkNewMapUnlocks() {
        const newUnlocks = [];
        
        for (const mapId in this.mapConfigs) {
            if (mapId === 'fruit') continue;
            
            if (!this.isMapUnlocked(mapId) && this.checkUnlockCondition(mapId)) {
                this.unlockedMaps.push(mapId);
                newUnlocks.push(mapId);
            }
        }
        
        if (newUnlocks.length > 0) {
            this.saveMapProgress();
            return newUnlocks;
        }
        
        return [];
    }
    
    // 获取累计分数
    getCumulativeScore() {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        return savedGames.reduce((total, game) => total + game.score, 0);
    }
    
    // 获取单局最高分
    getSingleScore(mapId) {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        const mapGames = savedGames.filter(game => game.mapId === mapId);
        return mapGames.length > 0 ? Math.max(...mapGames.map(game => game.score)) : 0;
    }
    
    // 检查单个地图解锁条件
    checkUnlockCondition(mapId) {
        const config = this.mapConfigs[mapId];
        if (!config || config.unlockCondition === 'default') return true;
        
        const condition = config.unlockCondition;
        if (condition.type === 'dual') {
            const cumulativeScore = this.getCumulativeScore();
            const singleScore = this.getSingleScore(mapId);
            return cumulativeScore >= condition.cumulativeScore || 
                   singleScore >= condition.singleScore;
        } else if (condition.type === 'map_score') {
            return this.checkMapScoreCondition(condition);
        }
        
        return false;
    }
    
    // 检查地图分数条件
    checkMapScoreCondition(condition) {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        
        // 查找指定地图达到目标分数的游戏（无时间限制）
        const qualifyingGame = savedGames.find(game => {
            return game.mapId === condition.map && 
                   game.score >= condition.score;
        });
        
        return !!qualifyingGame;
    }
    
    // 获取总分数
    getTotalScore() {
        return this.getCumulativeScore();
    }
    
    // 获取已解锁皮肤数量
    getUnlockedSkinsCount() {
        const unlockedSkins = JSON.parse(localStorage.getItem('unlockedSkins') || '[]');
        return unlockedSkins.length;
    }
    
    // 设置当前地图
    setCurrentMap(mapId) {
        if (this.isMapUnlocked(mapId)) {
            this.currentMap = mapId;
            this.saveMapProgress();
            this.updateMapDisplay();
            this.playMapBGM();
        }
    }
    
    // 获取当前地图配置
    getCurrentMapConfig() {
        return this.mapConfigs[this.currentMap];
    }
    
    // 更新地图显示
    updateMapDisplay() {
        // 更新地图卡片状态
        document.querySelectorAll('.map-card').forEach(card => {
            const mapId = card.dataset.map;
            const isUnlocked = this.isMapUnlocked(mapId);
            const isCurrent = mapId === this.currentMap;
            
            card.classList.toggle('locked', !isUnlocked);
            card.classList.toggle('active', isCurrent);
            
            const statusElement = card.querySelector('.map-status');
            // 全部显示为已解锁
            statusElement.textContent = '已解锁';
            statusElement.className = 'map-status unlocked';
        });
    }
    
    // 播放地图背景音乐
    playMapBGM() {
        const config = this.getCurrentMapConfig();
        if (window.audioManager) {
            window.audioManager.playBGM(config.bgm);
        }
    }
    
    // 绘制地图背景
    drawMapBackground(ctx, canvas) {
        const config = this.getCurrentMapConfig();
        
        // 设置像素风渲染
        ctx.imageSmoothingEnabled = false;
        
        // 绘制像素风背景
        this.drawPixelatedBackground(ctx, canvas, config);
        
        // 绘制背景元素
        this.drawBackgroundElements(ctx, canvas, config);
        
        // 绘制动画效果
        this.drawMapAnimations(ctx, canvas, config);
    }
    
    // 绘制像素风背景
    drawPixelatedBackground(ctx, canvas, config) {
        const pixelSize = 8;
        const width = canvas.width;
        const height = canvas.height;
        
        // 绘制基础背景色
        ctx.fillStyle = config.bgColor;
        ctx.fillRect(0, 0, width, height);
        
        // 绘制像素风网格
        ctx.fillStyle = this.darkenColor(config.bgColor, 0.1);
        for (let x = 0; x < width; x += pixelSize) {
            for (let y = 0; y < height; y += pixelSize) {
                if ((x + y) % (pixelSize * 2) === 0) {
                    ctx.fillRect(x, y, pixelSize, pixelSize);
                }
            }
        }
        
        // 绘制主题色边框
        this.drawThemedBorder(ctx, canvas, config);
    }
    
    // 绘制主题色边框
    drawThemedBorder(ctx, canvas, config) {
        const borderWidth = 8;
        const borderColor = this.darkenColor(config.bgColor, 0.3);
        
        ctx.fillStyle = borderColor;
        // 上边框
        ctx.fillRect(0, 0, canvas.width, borderWidth);
        // 下边框
        ctx.fillRect(0, canvas.height - borderWidth, canvas.width, borderWidth);
        // 左边框
        ctx.fillRect(0, 0, borderWidth, canvas.height);
        // 右边框
        ctx.fillRect(canvas.width - borderWidth, 0, borderWidth, canvas.height);
    }
    
    // 颜色加深
    darkenColor(color, factor) {
        const hex = color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        return `rgb(${Math.floor(r * (1 - factor))}, ${Math.floor(g * (1 - factor))}, ${Math.floor(b * (1 - factor))})`;
    }
    
    // 绘制背景元素
    drawBackgroundElements(ctx, canvas, config) {
        config.backgroundElements.forEach(element => {
            const x = element.x * canvas.width;
            const y = element.y * canvas.height;
            const size = element.size * Math.min(canvas.width, canvas.height);
            
            this.drawBackgroundElement(ctx, x, y, size, element.type);
        });
    }
    
    // 绘制单个背景元素
    drawBackgroundElement(ctx, x, y, size, type) {
        ctx.save();
        ctx.translate(x, y);
        
        // 设置像素风渲染
        ctx.imageSmoothingEnabled = false;
        
        switch(type) {
            case 'tree':
                this.drawPixelatedTree(ctx, size);
                break;
            case 'stove':
                this.drawPixelatedStove(ctx, size);
                break;
            case 'bread_maker':
                this.drawPixelatedBreadMaker(ctx, size);
                break;
            case 'noodles':
                this.drawPixelatedNoodles(ctx, size);
                break;
            case 'table':
                this.drawPixelatedTable(ctx, size);
                break;
            case 'plate':
                this.drawPixelatedPlate(ctx, size);
                break;
            case 'wine_glass':
                this.drawPixelatedWineGlass(ctx, size);
                break;
            case 'chandelier':
                this.drawPixelatedChandelier(ctx, size);
                break;
            case 'cherry':
                this.drawPixelatedCherry(ctx, size);
                break;
            case 'pan':
                this.drawPixelatedPan(ctx, size);
                break;
        }
        
        ctx.restore();
    }
    
    // 绘制像素风树
    drawPixelatedTree(ctx, size) {
        const pixelSize = 8;
        const trunkWidth = Math.max(8, size * 0.2);
        const trunkHeight = size * 0.7;
        const leavesSize = size * 0.4;
        
        // 树干
        ctx.fillStyle = '#8D6E63';
        this.drawPixelatedRect(ctx, -size * 0.1, size * 0.3, trunkWidth, trunkHeight, pixelSize);
        
        // 树叶
        ctx.fillStyle = '#4CAF50';
        this.drawPixelatedCircle(ctx, 0, size * 0.2, leavesSize, pixelSize);
        
        // 苹果
        ctx.fillStyle = '#FF5722';
        this.drawPixelatedCircle(ctx, size * 0.2, size * 0.1, size * 0.08, pixelSize);
        this.drawPixelatedCircle(ctx, -size * 0.15, size * 0.15, size * 0.06, pixelSize);
    }
    
    // 绘制像素风炉子
    drawPixelatedStove(ctx, size) {
        const pixelSize = 8;
        
        // 炉身
        ctx.fillStyle = '#666';
        this.drawPixelatedRect(ctx, -size * 0.4, -size * 0.2, size * 0.8, size * 0.6, pixelSize);
        
        // 炉门
        ctx.fillStyle = '#333';
        this.drawPixelatedRect(ctx, -size * 0.3, -size * 0.1, size * 0.6, size * 0.4, pixelSize);
        
        // 火苗
        ctx.fillStyle = '#FF5722';
        this.drawPixelatedCircle(ctx, -size * 0.1, size * 0.1, size * 0.08, pixelSize);
        this.drawPixelatedCircle(ctx, size * 0.1, size * 0.1, size * 0.08, pixelSize);
    }
    
    // 绘制像素风面包机
    drawPixelatedBreadMaker(ctx, size) {
        const pixelSize = 8;
        
        // 机身
        ctx.fillStyle = '#E0E0E0';
        this.drawPixelatedRect(ctx, -size * 0.3, -size * 0.4, size * 0.6, size * 0.8, pixelSize);
        
        // 顶部
        ctx.fillStyle = '#BDBDBD';
        this.drawPixelatedRect(ctx, -size * 0.25, -size * 0.45, size * 0.5, size * 0.1, pixelSize);
        
        // 面包片
        ctx.fillStyle = '#DEB887';
        this.drawPixelatedRect(ctx, -size * 0.2, -size * 0.1, size * 0.4, size * 0.2, pixelSize);
    }
    
    // 绘制像素风面条
    drawPixelatedNoodles(ctx, size) {
        const pixelSize = 8;
        ctx.fillStyle = '#FFD700';
        
        for (let i = 0; i < 5; i++) {
            const y = -size * 0.3 + i * size * 0.1;
            this.drawPixelatedLine(ctx, -size * 0.4, y, size * 0.4, y, pixelSize);
        }
    }
    
    // 绘制像素风桌子
    drawPixelatedTable(ctx, size) {
        const pixelSize = 8;
        
        // 桌面
        ctx.fillStyle = '#D4AF37';
        this.drawPixelatedRect(ctx, -size * 0.5, -size * 0.1, size, size * 0.2, pixelSize);
        
        // 桌腿
        ctx.fillStyle = '#8D6E63';
        this.drawPixelatedRect(ctx, -size * 0.4, size * 0.1, size * 0.1, size * 0.3, pixelSize);
        this.drawPixelatedRect(ctx, size * 0.3, size * 0.1, size * 0.1, size * 0.3, pixelSize);
    }
    
    // 绘制像素风盘子
    drawPixelatedPlate(ctx, size) {
        const pixelSize = 8;
        
        ctx.fillStyle = '#F5F5F5';
        this.drawPixelatedCircle(ctx, 0, 0, size * 0.3, pixelSize);
        
        ctx.fillStyle = '#E0E0E0';
        this.drawPixelatedCircle(ctx, 0, 0, size * 0.3, pixelSize, true);
    }
    
    // 绘制像素风酒杯
    drawPixelatedWineGlass(ctx, size) {
        const pixelSize = 8;
        
        // 杯身
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        this.drawPixelatedRect(ctx, -size * 0.1, -size * 0.3, size * 0.2, size * 0.6, pixelSize);
        
        // 杯脚
        ctx.fillStyle = '#E0E0E0';
        this.drawPixelatedRect(ctx, -size * 0.05, size * 0.3, size * 0.1, size * 0.2, pixelSize);
        
        // 酒
        ctx.fillStyle = '#8B0000';
        this.drawPixelatedRect(ctx, -size * 0.08, -size * 0.1, size * 0.16, size * 0.2, pixelSize);
    }
    
    // 绘制吊灯
    drawChandelier(ctx, size) {
        // 链条
        ctx.strokeStyle = '#BDBDBD';
        ctx.lineWidth = size * 0.02;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.4);
        ctx.lineTo(0, -size * 0.2);
        ctx.stroke();
        
        // 灯体
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, -size * 0.1, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        
        // 光晕
        ctx.fillStyle = 'rgba(255,215,0,0.3)';
        ctx.beginPath();
        ctx.arc(0, -size * 0.1, size * 0.25, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制樱桃
    drawCherry(ctx, size) {
        // 樱桃
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // 叶子
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.arc(-size * 0.1, -size * 0.1, size * 0.1, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制平底锅
    drawPan(ctx, size) {
        // 锅身
        ctx.fillStyle = '#666';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // 锅柄
        ctx.fillStyle = '#8D6E63';
        ctx.fillRect(size * 0.2, -size * 0.05, size * 0.2, size * 0.1);
    }
    
    // 绘制地图动画
    drawMapAnimations(ctx, canvas, config) {
        const time = Date.now() * 0.001;
        
        if (config.animations.leaves) {
            this.drawFallingLeaves(ctx, canvas, time, config.animations.leaves);
        }
        
        if (config.animations.steam) {
            this.drawRisingSteam(ctx, canvas, time, config.animations.steam);
        }
        
        if (config.animations.sparkles) {
            this.drawSparkles(ctx, canvas, time, config.animations.sparkles);
        }
    }
    
    // 绘制飘落的叶子
    drawFallingLeaves(ctx, canvas, time, config) {
        const leafCount = Math.floor(canvas.width * canvas.height * config.density * 0.0001);
        
        for (let i = 0; i < leafCount; i++) {
            const x = (Math.sin(time * config.speed + i) * 0.5 + 0.5) * canvas.width;
            const y = ((time * config.speed * 0.5 + i * 0.1) % 1) * canvas.height;
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(time * 0.5 + i);
            
            ctx.fillStyle = 'rgba(76,175,80,0.6)';
            ctx.beginPath();
            ctx.ellipse(0, 0, 3, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
    
    // 绘制上升的蒸汽
    drawRisingSteam(ctx, canvas, time, config) {
        const steamCount = Math.floor(canvas.width * config.density * 0.001);
        
        for (let i = 0; i < steamCount; i++) {
            const x = (i / steamCount) * canvas.width;
            const y = canvas.height * 0.7 + Math.sin(time * config.speed + i) * 10;
            
            ctx.save();
            ctx.translate(x, y);
            
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.beginPath();
            ctx.arc(0, 0, 2 + Math.sin(time * 2 + i) * 1, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
    
    // 绘制闪烁的星光
    drawSparkles(ctx, canvas, time, config) {
        const sparkleCount = Math.floor(canvas.width * canvas.height * config.density * 0.0001);
        
        for (let i = 0; i < sparkleCount; i++) {
            const x = (Math.sin(time * 0.5 + i * 0.3) * 0.5 + 0.5) * canvas.width;
            const y = (Math.cos(time * 0.3 + i * 0.2) * 0.5 + 0.5) * canvas.height;
            const alpha = (Math.sin(time * 3 + i) * 0.5 + 0.5) * 0.8;
            
            ctx.save();
            ctx.translate(x, y);
            
            ctx.fillStyle = `rgba(255,215,0,${alpha})`;
            ctx.beginPath();
            ctx.arc(0, 0, 1, 0, Math.PI * 2);
            ctx.fill();
            
            // 十字星光
            ctx.strokeStyle = `rgba(255,215,0,${alpha * 0.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-3, 0);
            ctx.lineTo(3, 0);
            ctx.moveTo(0, -3);
            ctx.lineTo(0, 3);
            ctx.stroke();
            
            ctx.restore();
        }
    }
    
    // 显示解锁通知
    showUnlockNotification(mapId) {
        const config = this.mapConfigs[mapId];
        
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = 'unlock-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <h3>🎉 新地图解锁！</h3>
                <p>${config.name}</p>
                <p>${config.description}</p>
            </div>
        `;
        
        // 添加样式
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.9);
            color: white;
            padding: 2rem;
            border-radius: 20px;
            text-align: center;
            z-index: 1000;
            animation: fadeIn 0.5s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // 3秒后移除
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.5s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 500);
        }, 3000);
    }
    
    // 保存地图进度
    saveMapProgress() {
        const progress = {
            unlockedMaps: this.unlockedMaps,
            currentMap: this.currentMap
        };
        localStorage.setItem('mapProgress', JSON.stringify(progress));
    }
    
    // 检查地图解锁（双轨解锁机制）
    checkMapUnlock(mapId) {
        const map = this.mapConfigs[mapId];
        if (!map || map.unlockCondition === 'default') return true;
        
        const condition = map.unlockCondition;
        
        if (condition.type === 'dual') {
            // 双轨解锁：累计得分 OR 单局高分
            const cumulativeScore = this.getTotalScore();
            const singleScore = this.getHighestSingleScore(mapId);
            
            return cumulativeScore >= condition.cumulativeScore || 
                   singleScore >= condition.singleScore;
        }
        
        // 兼容旧版本解锁条件
        switch(condition.type) {
            case 'score':
                return this.getTotalScore() >= condition.value;
            case 'skins':
                return this.getUnlockedSkinsCount() >= condition.value;
            default:
                return false;
        }
    }
    
    // 获取单局最高分
    getHighestSingleScore(mapId) {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        const mapGames = savedGames.filter(game => game.map === mapId);
        
        if (mapGames.length === 0) return 0;
        
        return Math.max(...mapGames.map(game => game.score));
    }
    
    // 检查所有地图解锁
    checkMapUnlocks() {
        const newUnlocks = [];
        
        Object.keys(this.mapConfigs).forEach(mapId => {
            if (!this.unlockedMaps.includes(mapId) && this.checkMapUnlock(mapId)) {
                this.unlockedMaps.push(mapId);
                newUnlocks.push(mapId);
                this.showMapUnlockNotification(mapId);
            }
        });
        
        if (newUnlocks.length > 0) {
            this.saveMapProgress();
        }
        
        return newUnlocks;
    }
    
    // 显示地图解锁通知
    showMapUnlockNotification(mapId) {
        const map = this.mapConfigs[mapId];
        
        // 创建解锁通知
        const notification = document.createElement('div');
        notification.className = 'map-unlock-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <h3>🗺️ 新地图解锁！</h3>
                <div class="map-preview" style="background: ${map.bgGradient}">
                    <div class="map-icon">${this.getMapIcon(mapId)}</div>
                </div>
                <div class="map-name">${map.name}</div>
                <div class="map-description">${map.description}</div>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.9);
            color: white;
            padding: 2rem;
            border-radius: 20px;
            text-align: center;
            z-index: 1000;
            animation: mapUnlockFadeIn 0.5s ease-out;
            border: 3px solid ${map.bgColor};
        `;
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes mapUnlockFadeIn {
                from {
                    opacity: 0;
                    transform: translate(-50%, -50%) scale(0.8);
                }
                to {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(1);
                }
            }
            
            .map-preview {
                width: 100px;
                height: 60px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 1rem auto;
                image-rendering: pixelated;
                border: 2px solid rgba(255,255,255,0.3);
            }
            
            .map-icon {
                font-size: 2rem;
                image-rendering: pixelated;
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // 播放音效
        if (window.audioManager) {
            window.audioManager.playGameSound('mapUnlock');
        }
        
        // 3秒后移除
        setTimeout(() => {
            notification.style.animation = 'mapUnlockFadeOut 0.5s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
                document.head.removeChild(style);
            }, 500);
        }, 3000);
    }
    
    // 获取地图图标
    getMapIcon(mapId) {
        const icons = {
            fruit: '🍎',
            main: '🍞',
            gourmet: '🍽️'
        };
        return icons[mapId] || '🗺️';
    }
    
    // 获取地图名称
    getMapName(mapId) {
        const names = {
            fruit: '水果地图',
            main: '主食地图',
            gourmet: '美食地图'
        };
        return names[mapId] || '未知地图';
    }
    
    // 加载地图进度
    loadMapProgress() {
        const progress = JSON.parse(localStorage.getItem('mapProgress') || '{}');
        this.unlockedMaps = progress.unlockedMaps || ['fruit'];
        this.currentMap = progress.currentMap || 'fruit';
    }
    
    // 工具函数：颜色变亮
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }
    
    // 像素风辅助方法：绘制像素风矩形
    drawPixelatedRect(ctx, x, y, width, height, pixelSize) {
        const cols = Math.ceil(width / pixelSize);
        const rows = Math.ceil(height / pixelSize);
        
        for (let col = 0; col < cols; col++) {
            for (let row = 0; row < rows; row++) {
                ctx.fillRect(
                    x + col * pixelSize,
                    y + row * pixelSize,
                    pixelSize,
                    pixelSize
                );
            }
        }
    }
    
    // 像素风辅助方法：绘制像素风圆形
    drawPixelatedCircle(ctx, centerX, centerY, radius, pixelSize, isStroke = false) {
        const cols = Math.ceil((radius * 2) / pixelSize);
        const rows = Math.ceil((radius * 2) / pixelSize);
        
        for (let col = 0; col < cols; col++) {
            for (let row = 0; row < rows; row++) {
                const x = centerX - radius + col * pixelSize + pixelSize / 2;
                const y = centerY - radius + row * pixelSize + pixelSize / 2;
                const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                
                if (isStroke) {
                    if (distance >= radius - pixelSize && distance <= radius) {
                        ctx.fillRect(
                            centerX - radius + col * pixelSize,
                            centerY - radius + row * pixelSize,
                            pixelSize,
                            pixelSize
                        );
                    }
                } else {
                    if (distance <= radius) {
                        ctx.fillRect(
                            centerX - radius + col * pixelSize,
                            centerY - radius + row * pixelSize,
                            pixelSize,
                            pixelSize
                        );
                    }
                }
            }
        }
    }
    
    // 像素风辅助方法：绘制像素风线条
    drawPixelatedLine(ctx, x1, y1, x2, y2, pixelSize) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const steps = Math.max(Math.abs(dx), Math.abs(dy)) / pixelSize;
        
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = x1 + dx * t;
            const y = y1 + dy * t;
            ctx.fillRect(
                Math.floor(x / pixelSize) * pixelSize,
                Math.floor(y / pixelSize) * pixelSize,
                pixelSize,
                pixelSize
            );
        }
    }
    
    // 继续完成其他背景元素的像素风绘制方法
    drawPixelatedChandelier(ctx, size) {
        const pixelSize = 8;
        
        // 链条
        ctx.fillStyle = '#BDBDBD';
        this.drawPixelatedLine(ctx, 0, -size * 0.4, 0, -size * 0.2, pixelSize);
        
        // 灯体
        ctx.fillStyle = '#FFD700';
        this.drawPixelatedCircle(ctx, 0, -size * 0.1, size * 0.15, pixelSize);
        
        // 光晕
        ctx.fillStyle = 'rgba(255,215,0,0.3)';
        this.drawPixelatedCircle(ctx, 0, -size * 0.1, size * 0.25, pixelSize);
    }
    
    drawPixelatedCherry(ctx, size) {
        const pixelSize = 8;
        
        // 樱桃
        ctx.fillStyle = '#FF0000';
        this.drawPixelatedCircle(ctx, 0, 0, size * 0.2, pixelSize);
        
        // 叶子
        ctx.fillStyle = '#4CAF50';
        this.drawPixelatedCircle(ctx, -size * 0.1, -size * 0.1, size * 0.1, pixelSize);
    }
    
    drawPixelatedPan(ctx, size) {
        const pixelSize = 8;
        
        // 锅身
        ctx.fillStyle = '#333';
        this.drawPixelatedCircle(ctx, 0, 0, size * 0.3, pixelSize);
        
        // 手柄
        ctx.fillStyle = '#555';
        this.drawPixelatedRect(ctx, size * 0.25, -size * 0.05, size * 0.2, size * 0.1, pixelSize);
    }
}
