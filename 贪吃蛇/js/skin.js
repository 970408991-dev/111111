// 皮肤管理系统
class SkinManager {
    constructor() {
        this.currentSkin = 'default';
        this.unlockedSkins = ['default']; // 默认解锁基础皮肤
        this.skinCategories = {
            basic: '基础皮肤',
            advanced: '进阶皮肤',
            limited: '限定皮肤'
        };
        
        this.skinConfigs = {
            // 基础皮肤 (5款)
            default: {
                name: '新手蛇',
                description: '经典绿色，适合新手',
                category: 'basic',
                unlockCondition: { type: 'default' },
                color: '#4CAF50',
                pattern: 'solid',
                effects: [],
                emoji: '🐍'
            },
            strawberry: {
                name: '草莓蛇',
                description: '红底白纹，头部带草莓蒂',
                category: 'basic',
                unlockCondition: { type: 'score', value: 100 },
                color: '#FF6B6B',
                pattern: 'stripe',
                effects: ['sparkle'],
                emoji: '🍓'
            },
            bread: {
                name: '面包蛇',
                description: '黄棕渐变，身体像切片面包',
                category: 'basic',
                unlockCondition: { type: 'score', value: 200 },
                color: '#DEB887',
                pattern: 'gradient',
                effects: ['crumb'],
                emoji: '🍞'
            },
            blueberry: {
                name: '蓝莓蛇',
                description: '蓝紫渐变，带斑点',
                category: 'basic',
                unlockCondition: { type: 'score', value: 300 },
                color: '#4A90E2',
                pattern: 'dots',
                effects: ['glow'],
                emoji: '🫐'
            },
            noodle: {
                name: '面条蛇',
                description: '白黄相间，身体像扭曲的面条',
                category: 'basic',
                unlockCondition: { type: 'score', value: 400 },
                color: '#F5F5DC',
                pattern: 'spiral',
                effects: ['wave'],
                emoji: '🍜'
            },
            
            // 进阶皮肤 (5款)
            fruit_king: {
                name: '果王蛇',
                description: '头部带皇冠，身体环绕水果切片',
                category: 'advanced',
                unlockCondition: { type: 'leaderboard_first', map: 'fruit' },
                color: '#FFD700',
                pattern: 'royal',
                effects: ['crown', 'fruit_halo'],
                emoji: '👑'
            },
            chef: {
                name: '厨神蛇',
                description: '头部戴厨师帽，身体带锅铲图案',
                category: 'advanced',
                unlockCondition: { type: 'leaderboard_first', map: 'main' },
                color: '#8B4513',
                pattern: 'chef',
                effects: ['chef_hat', 'utensils'],
                emoji: '👨‍🍳'
            },
            gourmet: {
                name: '宴客蛇',
                description: '身体像餐盘，带刀叉装饰',
                category: 'advanced',
                unlockCondition: { type: 'leaderboard_first', map: 'gourmet' },
                color: '#D4AF37',
                pattern: 'plate',
                effects: ['plate', 'silverware'],
                emoji: '🍽️'
            },
            champion: {
                name: '常胜蛇',
                description: '身体带星星轨迹',
                category: 'advanced',
                unlockCondition: { type: 'consecutive_wins', value: 3 },
                color: '#9370DB',
                pattern: 'stars',
                effects: ['star_trail', 'victory'],
                emoji: '⭐'
            },
            master: {
                name: '全制霸蛇',
                description: '彩虹色身体，动态流光特效',
                category: 'advanced',
                unlockCondition: { type: 'all_maps_first' },
                color: '#FF69B4',
                pattern: 'rainbow',
                effects: ['rainbow', 'lightning'],
                emoji: '🌈'
            },
            
            // 限定皮肤 (5款)
            bomb_master: {
                name: '炸弹大师',
                description: '单局避开所有炸弹且得分≥400',
                category: 'limited',
                unlockCondition: { type: 'no_bombs', score: 400 },
                color: '#FF4500',
                pattern: 'bomb',
                effects: ['explosion', 'shield'],
                emoji: '💣'
            },
            gourmet_expert: {
                name: '美食家',
                description: '单局吃到所有地图专属特殊食物',
                category: 'limited',
                unlockCondition: { type: 'all_special_foods' },
                color: '#FF1493',
                pattern: 'gourmet',
                effects: ['food_aura', 'delicious'],
                emoji: '🍴'
            },
            speed_demon: {
                name: '极速蛇',
                description: '单局累计加速时间≥30秒',
                category: 'limited',
                unlockCondition: { type: 'speed_time', value: 30 },
                color: '#00BFFF',
                pattern: 'speed',
                effects: ['speed_lines', 'lightning'],
                emoji: '⚡'
            },
            centurion: {
                name: '100分俱乐部',
                description: '单人模式总累计得分达1000分',
                category: 'limited',
                unlockCondition: { type: 'total_score', value: 1000 },
                color: '#FFD700',
                pattern: 'century',
                effects: ['golden', 'achievement'],
                emoji: '💯'
            },
            ultimate: {
                name: '终极贪吃蛇',
                description: '解锁所有基础+进阶皮肤后自动获得',
                category: 'limited',
                unlockCondition: { type: 'all_skins_unlocked' },
                color: '#FF69B4',
                pattern: 'ultimate',
                effects: ['rainbow', 'particles', 'magic'],
                emoji: '🌟'
            }
        };
        
        this.loadSkinProgress();
        this.checkUnlockConditions();
    }
    
    // 检查皮肤是否解锁
    isSkinUnlocked(skinId) {
        return this.unlockedSkins.includes(skinId);
    }
    
    // 解锁皮肤
    unlockSkin(skinId) {
        if (!this.isSkinUnlocked(skinId)) {
            this.unlockedSkins.push(skinId);
            this.saveSkinProgress();
            this.showUnlockNotification(skinId);
        }
    }
    
    // 检查解锁条件
    checkUnlockConditions() {
        Object.keys(this.skinConfigs).forEach(skinId => {
            if (this.isSkinUnlocked(skinId)) return;
            
            const config = this.skinConfigs[skinId];
            const condition = config.unlockCondition;
            
            let shouldUnlock = false;
            
            switch(condition.type) {
                case 'default':
                    shouldUnlock = true;
                    break;
                case 'score':
                    const totalScore = this.getTotalScore();
                    shouldUnlock = totalScore >= condition.value;
                    break;
                case 'leaderboard_first':
                    shouldUnlock = this.hasMapFirstPlace(condition.map);
                    break;
                case 'consecutive_wins':
                    shouldUnlock = this.hasConsecutiveWins(condition.value);
                    break;
                case 'all_maps_first':
                    shouldUnlock = this.hasAllMapsFirst();
                    break;
                case 'no_bombs':
                    shouldUnlock = this.hasNoBombsGame(condition.score);
                    break;
                case 'all_special_foods':
                    shouldUnlock = this.hasAllSpecialFoodsGame();
                    break;
                case 'speed_time':
                    shouldUnlock = this.hasSpeedTime(condition.value);
                    break;
                case 'total_score':
                    shouldUnlock = this.getTotalScore() >= condition.value;
                    break;
                case 'all_skins_unlocked':
                    shouldUnlock = this.hasAllBasicAndAdvancedSkins();
                    break;
            }
            
            if (shouldUnlock) {
                this.unlockSkin(skinId);
            }
        });
    }
    
    // 获取总分数
    getTotalScore() {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        return savedGames.reduce((total, game) => total + game.score, 0);
    }
    
    // 检查是否有地图第一名
    hasMapFirstPlace(mapId) {
        const leaderboards = JSON.parse(localStorage.getItem('leaderboards') || '{}');
        const mapLeaderboard = leaderboards[mapId] || [];
        return mapLeaderboard.length > 0 && mapLeaderboard[0].isCurrentPlayer;
    }
    
    // 检查是否有连续胜利
    hasConsecutiveWins(count) {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        let consecutiveWins = 0;
        let maxConsecutive = 0;
        
        for (let i = savedGames.length - 1; i >= 0; i--) {
            const game = savedGames[i];
            if (this.isFirstPlace(game)) {
                consecutiveWins++;
                maxConsecutive = Math.max(maxConsecutive, consecutiveWins);
            } else {
                consecutiveWins = 0;
            }
        }
        
        return maxConsecutive >= count;
    }
    
    // 检查是否所有地图都有第一名
    hasAllMapsFirst() {
        const maps = ['fruit', 'main', 'gourmet'];
        return maps.every(mapId => this.hasMapFirstPlace(mapId));
    }
    
    // 检查是否有无炸弹游戏
    hasNoBombsGame(minScore) {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        return savedGames.some(game => 
            game.score >= minScore && 
            game.stats && 
            game.stats.negativeItemsHit === 0
        );
    }
    
    // 检查是否有全特殊食物游戏
    hasAllSpecialFoodsGame() {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        return savedGames.some(game => 
            game.stats && 
            game.stats.specialFoodEaten >= 3
        );
    }
    
    // 检查是否有加速时间
    hasSpeedTime(minTime) {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        return savedGames.some(game => 
            game.stats && 
            game.stats.totalAccelerationTime >= minTime
        );
    }
    
    // 检查是否有所有基础和进阶皮肤
    hasAllBasicAndAdvancedSkins() {
        const basicSkins = Object.keys(this.skinConfigs).filter(id => 
            this.skinConfigs[id].category === 'basic'
        );
        const advancedSkins = Object.keys(this.skinConfigs).filter(id => 
            this.skinConfigs[id].category === 'advanced'
        );
        
        const allBasicUnlocked = basicSkins.every(id => this.isSkinUnlocked(id));
        const allAdvancedUnlocked = advancedSkins.every(id => this.isSkinUnlocked(id));
        
        return allBasicUnlocked && allAdvancedUnlocked;
    }
    
    // 检查是否是第一名
    isFirstPlace(game) {
        const leaderboards = JSON.parse(localStorage.getItem('leaderboards') || '{}');
        const mapLeaderboard = leaderboards[game.map] || [];
        return mapLeaderboard.length > 0 && 
               mapLeaderboard[0].score === game.score && 
               mapLeaderboard[0].isCurrentPlayer;
    }
    
    // 设置当前皮肤
    setCurrentSkin(skinId) {
        if (this.isSkinUnlocked(skinId)) {
            // 50ms内生效
            this.currentSkin = skinId;
            this.saveSkinProgress();
            
            // 立即更新显示
            this.updateSkinDisplay();
            
            // 边缘闪烁特效（3次循环）
            this.showSkinSwitchEffect(skinId);
            
            // 提示"切换成功"
            this.showSwitchSuccessMessage(skinId);
            
            // 播放切换音效
            if (window.audioManager) {
                window.audioManager.playGameSound('skinSwitch');
            }
        }
    }
    
    // 显示皮肤切换特效
    showSkinSwitchEffect(skinId) {
        const skinElement = document.querySelector(`.skin-item[data-skin="${skinId}"]`);
        if (!skinElement) return;
        
        let flashCount = 0;
        const flashInterval = setInterval(() => {
            skinElement.style.borderColor = flashCount % 2 === 0 ? this.skinConfigs[skinId].color : 'transparent';
            flashCount++;
            
            if (flashCount >= 6) {  // 3次循环（明暗各3次）
                clearInterval(flashInterval);
                skinElement.style.borderColor = '';
            }
        }, 100);  // 每100ms切换一次
    }
    
    // 显示切换成功提示
    showSwitchSuccessMessage(skinId) {
        const config = this.skinConfigs[skinId];
        
        // 创建提示元素
        const message = document.createElement('div');
        message.className = 'skin-switch-message';
        message.textContent = `✓ 切换成功 - ${config.name}`;
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(76, 175, 80, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            image-rendering: pixelated;
        `;
        
        document.body.appendChild(message);
        
        // 1.5秒后移除
        setTimeout(() => {
            message.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(message);
            }, 300);
        }, 1500);
    }
    
    // 获取当前皮肤配置
    getCurrentSkinConfig() {
        return this.skinConfigs[this.currentSkin];
    }
    
    // 更新皮肤显示
    updateSkinDisplay() {
        // 更新皮肤网格
        this.renderSkinGrid();
        
        // 更新当前皮肤指示器
        document.querySelectorAll('.skin-item').forEach(item => {
            item.classList.toggle('selected', item.dataset.skin === this.currentSkin);
        });
    }
    
    // 渲染皮肤网格
    renderSkinGrid() {
        const skinGrid = document.getElementById('skinGrid');
        if (!skinGrid) return;
        
        const currentCategory = document.querySelector('.category-btn.active')?.dataset.category || 'basic';
        
        const skinsInCategory = Object.keys(this.skinConfigs).filter(skinId => 
            this.skinConfigs[skinId].category === currentCategory
        );
        
        skinGrid.innerHTML = skinsInCategory.map(skinId => {
            const config = this.skinConfigs[skinId];
            const isUnlocked = this.isSkinUnlocked(skinId);
            const isSelected = skinId === this.currentSkin;
            
            return `
                <div class="skin-item ${isUnlocked ? '' : 'locked'} ${isSelected ? 'selected' : ''}" 
                     data-skin="${skinId}">
                    <div class="skin-preview" style="background: ${config.color}">
                        ${config.emoji}
                    </div>
                    <div class="skin-name">${config.name}</div>
                    <div class="skin-description">${config.description}</div>
                    ${!isUnlocked ? `<div class="skin-unlock">${this.getUnlockText(config.unlockCondition)}</div>` : ''}
                </div>
            `;
        }).join('');
        
        // 添加点击事件
        skinGrid.querySelectorAll('.skin-item').forEach(item => {
            item.addEventListener('click', () => {
                const skinId = item.dataset.skin;
                if (this.isSkinUnlocked(skinId)) {
                    this.setCurrentSkin(skinId);
                }
            });
        });
    }
    
    // 获取解锁文本
    getUnlockText(condition) {
        switch(condition.type) {
            case 'score':
                return `需要${condition.value}分`;
            case 'leaderboard_first':
                return `需要${this.getMapName(condition.map)}第一名`;
            case 'consecutive_wins':
                return `需要连续${condition.value}次第一`;
            case 'all_maps_first':
                return '需要所有地图第一名';
            case 'no_bombs':
                return `无炸弹且${condition.score}分`;
            case 'all_special_foods':
                return '需要吃到所有特殊食物';
            case 'speed_time':
                return `需要${condition.value}秒加速`;
            case 'total_score':
                return `需要总${condition.value}分`;
            case 'all_skins_unlocked':
                return '需要解锁所有基础+进阶皮肤';
            default:
                return '未知条件';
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
    
    // 绘制蛇身（带皮肤效果）
    drawSnakeWithSkin(ctx, snake, gridSize) {
        snake.forEach((segment, index) => {
            const x = segment.x * gridSize;
            const y = segment.y * gridSize;
            
            if (index === 0) {
                this.drawSnakeHeadWithSkin(ctx, x, y, gridSize);
            } else {
                this.drawSnakeBodyWithSkin(ctx, x, y, gridSize, index);
            }
        });
        
        // 绘制皮肤特效
        this.drawSkinEffects(ctx, snake, gridSize);
    }
    
    // 绘制蛇头（带皮肤）
    drawSnakeHeadWithSkin(ctx, x, y, gridSize) {
        const config = this.getCurrentSkinConfig();
        
        // 基础形状
        ctx.fillStyle = config.color;
        ctx.fillRect(x, y, gridSize, gridSize);
        
        // 图案效果
        this.drawSkinPattern(ctx, x, y, gridSize, config.pattern);
        
        // 特殊效果
        config.effects.forEach(effect => {
            this.drawSkinEffect(ctx, x, y, gridSize, effect);
        });
        
        // 眼睛
        this.drawSnakeEyes(ctx, x, y, gridSize);
    }
    
    // 绘制蛇身（带皮肤）
    drawSnakeBodyWithSkin(ctx, x, y, gridSize, index) {
        const config = this.getCurrentSkinConfig();
        
        // 基础形状
        ctx.fillStyle = config.color;
        ctx.fillRect(x, y, gridSize, gridSize);
        
        // 图案效果
        this.drawSkinPattern(ctx, x, y, gridSize, config.pattern);
        
        // 特殊效果
        config.effects.forEach(effect => {
            this.drawSkinEffect(ctx, x, y, gridSize, effect);
        });
    }
    
    // 绘制皮肤图案
    drawSkinPattern(ctx, x, y, gridSize, pattern) {
        ctx.save();
        ctx.translate(x + gridSize/2, y + gridSize/2);
        
        switch(pattern) {
            case 'stripe':
                this.drawStripePattern(ctx, gridSize);
                break;
            case 'dots':
                this.drawDotsPattern(ctx, gridSize);
                break;
            case 'spiral':
                this.drawSpiralPattern(ctx, gridSize);
                break;
            case 'cream':
                this.drawCreamPattern(ctx, gridSize);
                break;
            case 'royal':
                this.drawRoyalPattern(ctx, gridSize);
                break;
            case 'chef':
                this.drawChefPattern(ctx, gridSize);
                break;
            case 'plate':
                this.drawPlatePattern(ctx, gridSize);
                break;
            case 'stars':
                this.drawStarsPattern(ctx, gridSize);
                break;
            case 'rainbow':
                this.drawRainbowPattern(ctx, gridSize);
                break;
            case 'bomb':
                this.drawBombPattern(ctx, gridSize);
                break;
            case 'gourmet':
                this.drawGourmetPattern(ctx, gridSize);
                break;
            case 'speed':
                this.drawSpeedPattern(ctx, gridSize);
                break;
            case 'century':
                this.drawCenturyPattern(ctx, gridSize);
                break;
            case 'ultimate':
                this.drawUltimatePattern(ctx, gridSize);
                break;
        }
        
        ctx.restore();
    }
    
    // 绘制条纹图案
    drawStripePattern(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-gridSize/2, -gridSize/2 + i * gridSize/3);
            ctx.lineTo(gridSize/2, -gridSize/2 + i * gridSize/3);
            ctx.stroke();
        }
    }
    
    // 绘制点状图案
    drawDotsPattern(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < 4; i++) {
            const x = (i % 2) * gridSize/2 - gridSize/4;
            const y = Math.floor(i/2) * gridSize/2 - gridSize/4;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // 绘制螺旋图案
    drawSpiralPattern(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/4, 0, Math.PI * 4);
        ctx.stroke();
    }
    
    // 绘制奶油图案
    drawCreamPattern(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制皇家图案
    drawRoyalPattern(ctx, gridSize) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.strokeRect(-gridSize/3, -gridSize/3, gridSize*2/3, gridSize*2/3);
    }
    
    // 绘制厨师图案
    drawChefPattern(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(-gridSize/4, -gridSize/2, gridSize/2, gridSize/4);
    }
    
    // 绘制餐盘图案
    drawPlatePattern(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/3, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // 绘制星星图案
    drawStarsPattern(ctx, gridSize) {
        ctx.fillStyle = '#FFD700';
        this.drawStar(ctx, 0, 0, gridSize/4, 5);
    }
    
    // 绘制彩虹图案
    drawRainbowPattern(ctx, gridSize) {
        const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'];
        colors.forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(-gridSize/2 + i * gridSize/7, -gridSize/2, gridSize/7, gridSize);
        });
    }
    
    // 绘制炸弹图案
    drawBombPattern(ctx, gridSize) {
        ctx.fillStyle = '#FF4500';
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制美食图案
    drawGourmetPattern(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(-gridSize/4, -gridSize/4, gridSize/2, gridSize/2);
    }
    
    // 绘制速度图案
    drawSpeedPattern(ctx, gridSize) {
        ctx.strokeStyle = '#00BFFF';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-gridSize/2 + i * gridSize/3, -gridSize/2);
            ctx.lineTo(-gridSize/2 + i * gridSize/3 + gridSize/6, gridSize/2);
            ctx.stroke();
        }
    }
    
    // 绘制世纪图案
    drawCenturyPattern(ctx, gridSize) {
        ctx.fillStyle = '#FFD700';
        ctx.font = `${gridSize/2}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('100', 0, gridSize/4);
    }
    
    // 绘制终极图案
    drawUltimatePattern(ctx, gridSize) {
        // 彩虹渐变
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, gridSize/2);
        gradient.addColorStop(0, '#FF69B4');
        gradient.addColorStop(0.5, '#00BFFF');
        gradient.addColorStop(1, '#FFD700');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(-gridSize/2, -gridSize/2, gridSize, gridSize);
    }
    
    // 绘制皮肤特效
    drawSkinEffect(ctx, x, y, gridSize, effect) {
        ctx.save();
        ctx.translate(x + gridSize/2, y + gridSize/2);
        
        switch(effect) {
            case 'sparkle':
                this.drawSparkleEffect(ctx, gridSize);
                break;
            case 'crumb':
                this.drawCrumbEffect(ctx, gridSize);
                break;
            case 'glow':
                this.drawGlowEffect(ctx, gridSize);
                break;
            case 'wave':
                this.drawWaveEffect(ctx, gridSize);
                break;
            case 'sweet':
                this.drawSweetEffect(ctx, gridSize);
                break;
            case 'crown':
                this.drawCrownEffect(ctx, gridSize);
                break;
            case 'fruit_halo':
                this.drawFruitHaloEffect(ctx, gridSize);
                break;
            case 'chef_hat':
                this.drawChefHatEffect(ctx, gridSize);
                break;
            case 'utensils':
                this.drawUtensilsEffect(ctx, gridSize);
                break;
            case 'plate':
                this.drawPlateEffect(ctx, gridSize);
                break;
            case 'silverware':
                this.drawSilverwareEffect(ctx, gridSize);
                break;
            case 'star_trail':
                this.drawStarTrailEffect(ctx, gridSize);
                break;
            case 'victory':
                this.drawVictoryEffect(ctx, gridSize);
                break;
            case 'rainbow':
                this.drawRainbowEffect(ctx, gridSize);
                break;
            case 'lightning':
                this.drawLightningEffect(ctx, gridSize);
                break;
            case 'explosion':
                this.drawExplosionEffect(ctx, gridSize);
                break;
            case 'shield':
                this.drawShieldEffect(ctx, gridSize);
                break;
            case 'food_aura':
                this.drawFoodAuraEffect(ctx, gridSize);
                break;
            case 'delicious':
                this.drawDeliciousEffect(ctx, gridSize);
                break;
            case 'speed_lines':
                this.drawSpeedLinesEffect(ctx, gridSize);
                break;
            case 'golden':
                this.drawGoldenEffect(ctx, gridSize);
                break;
            case 'achievement':
                this.drawAchievementEffect(ctx, gridSize);
                break;
            case 'particles':
                this.drawParticlesEffect(ctx, gridSize);
                break;
            case 'magic':
                this.drawMagicEffect(ctx, gridSize);
                break;
        }
        
        ctx.restore();
    }
    
    // 绘制闪烁特效
    drawSparkleEffect(ctx, gridSize) {
        const time = Date.now() * 0.005;
        ctx.fillStyle = `rgba(255,255,255,${Math.sin(time) * 0.5 + 0.5})`;
        this.drawStar(ctx, 0, 0, gridSize/6, 4);
    }
    
    // 绘制面包屑特效
    drawCrumbEffect(ctx, gridSize) {
        ctx.fillStyle = 'rgba(139,69,19,0.6)';
        for (let i = 0; i < 3; i++) {
            const x = (Math.random() - 0.5) * gridSize/2;
            const y = (Math.random() - 0.5) * gridSize/2;
            ctx.fillRect(x, y, 2, 2);
        }
    }
    
    // 绘制发光特效
    drawGlowEffect(ctx, gridSize) {
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, gridSize/2);
        gradient.addColorStop(0, 'rgba(74,144,226,0.3)');
        gradient.addColorStop(1, 'rgba(74,144,226,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(-gridSize/2, -gridSize/2, gridSize, gridSize);
    }
    
    // 绘制波浪特效
    drawWaveEffect(ctx, gridSize) {
        const time = Date.now() * 0.003;
        ctx.strokeStyle = `rgba(255,255,255,0.3)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = -gridSize/2; x <= gridSize/2; x += 2) {
            const y = Math.sin((x + time * 100) * 0.1) * gridSize/4;
            if (x === -gridSize/2) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
    }
    
    // 绘制甜蜜特效
    drawSweetEffect(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,182,193,0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制皇冠特效
    drawCrownEffect(ctx, gridSize) {
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-gridSize/4, -gridSize/2, gridSize/2, gridSize/4);
    }
    
    // 绘制水果光环特效
    drawFruitHaloEffect(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(255,165,0,0.5)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/2, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // 绘制厨师帽特效
    drawChefHatEffect(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(-gridSize/4, -gridSize/2, gridSize/2, gridSize/4);
    }
    
    // 绘制餐具特效
    drawUtensilsEffect(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(192,192,192,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-gridSize/4, -gridSize/4);
        ctx.lineTo(-gridSize/4, gridSize/4);
        ctx.moveTo(gridSize/4, -gridSize/4);
        ctx.lineTo(gridSize/4, gridSize/4);
        ctx.stroke();
    }
    
    // 绘制餐盘特效
    drawPlateEffect(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/3, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // 绘制银器特效
    drawSilverwareEffect(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(192,192,192,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-gridSize/3, -gridSize/3);
        ctx.lineTo(-gridSize/3, gridSize/3);
        ctx.moveTo(gridSize/3, -gridSize/3);
        ctx.lineTo(gridSize/3, gridSize/3);
        ctx.stroke();
    }
    
    // 绘制星星轨迹特效
    drawStarTrailEffect(ctx, gridSize) {
        const time = Date.now() * 0.001;
        ctx.fillStyle = `rgba(255,215,0,${Math.sin(time * 2) * 0.5 + 0.5})`;
        this.drawStar(ctx, Math.sin(time) * gridSize/4, Math.cos(time) * gridSize/4, gridSize/8, 5);
    }
    
    // 绘制胜利特效
    drawVictoryEffect(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,215,0,0.6)';
        ctx.font = `${gridSize/3}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('V', 0, gridSize/6);
    }
    
    // 绘制彩虹特效
    drawRainbowEffect(ctx, gridSize) {
        const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'];
        colors.forEach((color, i) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, gridSize/3 + i * 2, 0, Math.PI * 2);
            ctx.stroke();
        });
    }
    
    // 绘制闪电特效
    drawLightningEffect(ctx, gridSize) {
        ctx.strokeStyle = '#00BFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-gridSize/4, -gridSize/2);
        ctx.lineTo(gridSize/4, gridSize/2);
        ctx.stroke();
    }
    
    // 绘制爆炸特效
    drawExplosionEffect(ctx, gridSize) {
        const time = Date.now() * 0.01;
        ctx.strokeStyle = `rgba(255,69,0,${Math.sin(time) * 0.5 + 0.5})`;
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x = Math.cos(angle) * gridSize/3;
            const y = Math.sin(angle) * gridSize/3;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
    }
    
    // 绘制护盾特效
    drawShieldEffect(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(0,191,255,0.6)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/2, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // 绘制食物光环特效
    drawFoodAuraEffect(ctx, gridSize) {
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, gridSize/2);
        gradient.addColorStop(0, 'rgba(255,20,147,0.3)');
        gradient.addColorStop(1, 'rgba(255,20,147,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(-gridSize/2, -gridSize/2, gridSize, gridSize);
    }
    
    // 绘制美味特效
    drawDeliciousEffect(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,20,147,0.6)';
        ctx.font = `${gridSize/4}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('♪', 0, gridSize/6);
    }
    
    // 绘制速度线特效
    drawSpeedLinesEffect(ctx, gridSize) {
        ctx.strokeStyle = 'rgba(0,191,255,0.6)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.moveTo(-gridSize/2 + i * gridSize/5, -gridSize/2);
            ctx.lineTo(-gridSize/2 + i * gridSize/5 + gridSize/10, gridSize/2);
            ctx.stroke();
        }
    }
    
    // 绘制金色特效
    drawGoldenEffect(ctx, gridSize) {
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, gridSize/2);
        gradient.addColorStop(0, 'rgba(255,215,0,0.3)');
        gradient.addColorStop(1, 'rgba(255,215,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(-gridSize/2, -gridSize/2, gridSize, gridSize);
    }
    
    // 绘制成就特效
    drawAchievementEffect(ctx, gridSize) {
        ctx.fillStyle = 'rgba(255,215,0,0.8)';
        ctx.font = `${gridSize/3}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('★', 0, gridSize/6);
    }
    
    // 绘制粒子特效
    drawParticlesEffect(ctx, gridSize) {
        const time = Date.now() * 0.005;
        for (let i = 0; i < 5; i++) {
            const x = Math.sin(time + i) * gridSize/3;
            const y = Math.cos(time + i) * gridSize/3;
            ctx.fillStyle = `rgba(255,105,180,${Math.sin(time * 2 + i) * 0.5 + 0.5})`;
            ctx.fillRect(x, y, 2, 2);
        }
    }
    
    // 绘制魔法特效
    drawMagicEffect(ctx, gridSize) {
        const time = Date.now() * 0.003;
        ctx.strokeStyle = `rgba(255,105,180,${Math.sin(time) * 0.5 + 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gridSize/3, time, time + Math.PI);
        ctx.stroke();
    }
    
    // 绘制星星
    drawStar(ctx, x, y, radius, points) {
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const angle = (i / (points * 2)) * Math.PI * 2;
            const r = i % 2 === 0 ? radius : radius * 0.5;
            const px = x + Math.cos(angle) * r;
            const py = y + Math.sin(angle) * r;
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();
        ctx.fill();
    }
    
    // 绘制蛇眼
    drawSnakeEyes(ctx, x, y, gridSize) {
        // 眼睛
        ctx.fillStyle = 'white';
        ctx.fillRect(x + 4, y + 4, 4, 4);
        ctx.fillRect(x + 12, y + 4, 4, 4);
        
        ctx.fillStyle = 'black';
        ctx.fillRect(x + 5, y + 5, 2, 2);
        ctx.fillRect(x + 13, y + 5, 2, 2);
    }
    
    // 绘制皮肤特效（整体）
    drawSkinEffects(ctx, snake, gridSize) {
        const config = this.getCurrentSkinConfig();
        
        // 绘制整体特效
        config.effects.forEach(effect => {
            if (effect === 'particles') {
                this.drawGlobalParticles(ctx, snake, gridSize);
            } else if (effect === 'magic') {
                this.drawGlobalMagic(ctx, snake, gridSize);
            }
        });
    }
    
    // 绘制全局粒子特效
    drawGlobalParticles(ctx, snake, gridSize) {
        const time = Date.now() * 0.005;
        for (let i = 0; i < 10; i++) {
            const x = Math.sin(time + i) * gridSize * 2;
            const y = Math.cos(time + i) * gridSize * 2;
            ctx.fillStyle = `rgba(255,105,180,${Math.sin(time * 2 + i) * 0.3 + 0.3})`;
            ctx.fillRect(x, y, 3, 3);
        }
    }
    
    // 绘制全局魔法特效
    drawGlobalMagic(ctx, snake, gridSize) {
        const time = Date.now() * 0.003;
        ctx.strokeStyle = `rgba(255,105,180,${Math.sin(time) * 0.2 + 0.2})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(snake[0].x * gridSize + gridSize/2, snake[0].y * gridSize + gridSize/2, 
                gridSize * 2, time, time + Math.PI);
        ctx.stroke();
    }
    
    // 显示解锁通知
    showUnlockNotification(skinId) {
        const config = this.skinConfigs[skinId];
        
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = 'unlock-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <h3>🎉 新皮肤解锁！</h3>
                <p>${config.name}</p>
                <p>${config.description}</p>
                <div class="skin-preview" style="background: ${config.color}">
                    ${config.emoji}
                </div>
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
    
    // 保存皮肤进度
    saveSkinProgress() {
        const progress = {
            unlockedSkins: this.unlockedSkins,
            currentSkin: this.currentSkin
        };
        localStorage.setItem('skinProgress', JSON.stringify(progress));
    }
    
    // 加载皮肤进度
    loadSkinProgress() {
        const progress = JSON.parse(localStorage.getItem('skinProgress') || '{}');
        this.unlockedSkins = progress.unlockedSkins || ['default'];
        this.currentSkin = progress.currentSkin || 'default';
    }
}

