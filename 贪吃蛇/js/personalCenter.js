// 个人中心管理模块
class PersonalCenterManager {
    constructor() {
        this.userData = {
            totalScore: 0,
            highestScore: 0,
            highestScoreMap: '',
            highestScoreTime: '',
            totalGames: 0,
            totalPlayTime: 0,
            mapHighScores: {
                fruit: 0,
                main: 0,
                gourmet: 0
            },
            unlockedSkins: ['default'],
            currentSkin: 'default'
        };
        
        this.milestones = [
            { score: 200, skin: 'strawberry', achieved: false },
            { score: 400, skin: 'blueberry', achieved: false },
            { score: 600, skin: 'noodle', achieved: false },
            { score: 800, skin: 'cake', achieved: false },
            { score: 1000, skin: 'ultimate', achieved: false }
        ];
        
        // 皮肤预加载缓存
        this.skinCache = new Map();
        this.isSkinCacheReady = false;
        this.isShowingUnlockTip = false; // 添加全局锁
        
        this.loadUserData();
        this.preloadSkinResources();
    }
    
    // 加载用户数据
    loadUserData() {
        const savedData = localStorage.getItem('userData');
        if (savedData) {
            try {
                this.userData = { ...this.userData, ...JSON.parse(savedData) };
            } catch (error) {
                console.warn('Failed to load user data:', error);
            }
        }
        
        // 从游戏记录中计算统计数据
        this.calculateStatsFromGames();
        this.updateMilestones();
    }
    
    // 从游戏记录计算统计数据
    calculateStatsFromGames() {
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        
        if (savedGames.length === 0) return;
        
        // 计算总分数
        this.userData.totalScore = savedGames.reduce((total, game) => total + game.score, 0);
        
        // 计算单局最高分
        const highestGame = savedGames.reduce((max, game) => 
            game.score > max.score ? game : max, savedGames[0]);
        
        if (highestGame) {
            this.userData.highestScore = highestGame.score;
            this.userData.highestScoreMap = this.getMapName(highestGame.map);
            this.userData.highestScoreTime = new Date(highestGame.timestamp).toLocaleDateString('zh-CN');
        }
        
        // 计算总游戏次数
        this.userData.totalGames = savedGames.length;
        
        // 计算总游戏时长（假设每局3分钟）
        this.userData.totalPlayTime = savedGames.length * 3;
        
        // 计算各地图最高分
        this.userData.mapHighScores = {
            fruit: this.getMapHighScore('fruit', savedGames),
            main: this.getMapHighScore('main', savedGames),
            gourmet: this.getMapHighScore('gourmet', savedGames)
        };
        
        // 从皮肤进度中获取解锁的皮肤
        const skinProgress = JSON.parse(localStorage.getItem('skinProgress') || '{}');
        this.userData.unlockedSkins = skinProgress.unlockedSkins || ['default'];
        this.userData.currentSkin = skinProgress.currentSkin || 'default';
    }
    
    // 获取地图最高分
    getMapHighScore(mapId, games) {
        const mapGames = games.filter(game => game.map === mapId);
        if (mapGames.length === 0) return 0;
        
        return Math.max(...mapGames.map(game => game.score));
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
    
    // 更新里程碑状态
    updateMilestones() {
        this.milestones.forEach(milestone => {
            milestone.achieved = this.userData.totalScore >= milestone.score;
        });
    }
    
    // 预加载皮肤资源
    preloadSkinResources() {
        const allSkins = Object.keys(this.getSkinConfig(''));
        
        allSkins.forEach(skinId => {
            const config = this.getSkinConfig(skinId);
            const skinData = {
                config: config,
                color: config.color,
                emoji: config.emoji,
                pattern: config.pattern,
                effects: config.effects,
                isLoaded: true
            };
            
            this.skinCache.set(skinId, skinData);
        });
        
        this.isSkinCacheReady = true;
        console.log('皮肤资源预加载完成');
    }
    
    // 获取缓存的皮肤数据
    getCachedSkin(skinId) {
        return this.skinCache.get(skinId);
    }
    
    // 保存用户数据
    saveUserData() {
        localStorage.setItem('userData', JSON.stringify(this.userData));
    }
    
    // 更新个人中心显示
    updatePersonalCenterDisplay() {
        this.updateUserStats();
        this.updateScoreStats();
        this.updateMilestoneProgress();
        this.updateMapScores();
        this.updateSkinAssets();
        this.updateUserAvatar();
    }
    
    // 更新用户统计
    updateUserStats() {
        document.getElementById('totalGames').textContent = this.userData.totalGames;
        document.getElementById('totalPlayTime').textContent = this.userData.totalPlayTime + '分钟';
    }
    
    // 更新分数统计
    updateScoreStats() {
        document.getElementById('totalScore').textContent = this.userData.totalScore;
        document.getElementById('highestScore').textContent = this.userData.highestScore;
        
        const detailElement = document.getElementById('highestScoreDetail');
        if (this.userData.highestScore > 0) {
            detailElement.textContent = `${this.userData.highestScoreMap} · ${this.userData.highestScoreTime}`;
        } else {
            detailElement.textContent = '暂无记录';
        }
    }
    
    // 更新里程碑进度
    updateMilestoneProgress() {
        const progressFill = document.getElementById('progressFill');
        const milestoneLabels = document.querySelectorAll('.milestone-label');
        
        // 计算进度百分比
        const maxMilestone = Math.max(...this.milestones.map(m => m.score));
        const progress = Math.min(this.userData.totalScore / maxMilestone, 1);
        progressFill.style.width = (progress * 100) + '%';
        
        // 更新里程碑标签状态
        milestoneLabels.forEach(label => {
            const score = parseInt(label.dataset.score);
            const milestone = this.milestones.find(m => m.score === score);
            
            if (milestone && milestone.achieved) {
                label.classList.add('achieved');
            } else {
                label.classList.remove('achieved');
            }
        });
    }
    
    // 更新地图分数
    updateMapScores() {
        document.getElementById('fruitHighScore').textContent = this.userData.mapHighScores.fruit;
        document.getElementById('mainHighScore').textContent = this.userData.mapHighScores.main;
        document.getElementById('gourmetHighScore').textContent = this.userData.mapHighScores.gourmet;
    }
    
    // 更新皮肤资产
    updateSkinAssets() {
        const skinAssetsGrid = document.getElementById('skinAssetsGrid');
        if (!skinAssetsGrid) return;
        
        const currentCategory = document.querySelector('.skin-category-btn.active')?.dataset.category || 'basic';
        
        // 获取当前分类的皮肤
        const skinsInCategory = this.getSkinsByCategory(currentCategory);
        
        skinAssetsGrid.innerHTML = skinsInCategory.map(skinId => {
            const config = this.getSkinConfig(skinId);
            const isUnlocked = this.userData.unlockedSkins.includes(skinId);
            const isSelected = skinId === this.userData.currentSkin;
            const isLimited = config.category === 'limited';
            
            return `
                <div class="skin-asset-item ${isUnlocked ? '' : 'locked'} ${isSelected ? 'selected' : ''} ${isLimited ? 'limited' : ''}" 
                     data-skin="${skinId}">
                    <div class="skin-asset-preview" style="background: ${config.color}">
                        ${config.emoji}
                    </div>
                    <div class="skin-asset-name">${config.name}</div>
                    <div class="skin-asset-status">
                        ${isUnlocked ? (isSelected ? '使用中' : '已解锁') : this.getUnlockText(config.unlockCondition)}
                    </div>
                </div>
            `;
        }).join('');
        
        // 添加点击事件
        skinAssetsGrid.querySelectorAll('.skin-asset-item').forEach(item => {
            item.addEventListener('click', () => {
                const skinId = item.dataset.skin;
                if (this.userData.unlockedSkins.includes(skinId)) {
                    this.selectSkin(skinId);
                }
            });
        });
    }
    
    // 获取皮肤配置
    getSkinConfig(skinId) {
        const skinConfigs = {
            default: { name: '新手蛇', color: '#4CAF50', emoji: '🐍', category: 'basic', unlockCondition: { type: 'default' } },
            strawberry: { name: '草莓蛇', color: '#FF6B6B', emoji: '🍓', category: 'basic', unlockCondition: { type: 'score', value: 50 } },
            bread: { name: '面包蛇', color: '#DEB887', emoji: '🍞', category: 'basic', unlockCondition: { type: 'score', value: 100 } },
            blueberry: { name: '蓝莓蛇', color: '#4A90E2', emoji: '🫐', category: 'basic', unlockCondition: { type: 'score', value: 150 } },
            noodle: { name: '面条蛇', color: '#F5F5DC', emoji: '🍜', category: 'basic', unlockCondition: { type: 'score', value: 200 } },
            cake: { name: '蛋糕蛇', color: '#FFB6C1', emoji: '🧁', category: 'basic', unlockCondition: { type: 'score', value: 250 } },
            fruit_king: { name: '果王蛇', color: '#FFD700', emoji: '👑', category: 'advanced', unlockCondition: { type: 'leaderboard_first', map: 'fruit' } },
            chef: { name: '厨神蛇', color: '#8B4513', emoji: '👨‍🍳', category: 'advanced', unlockCondition: { type: 'leaderboard_first', map: 'main' } },
            gourmet: { name: '宴客蛇', color: '#D4AF37', emoji: '🍽️', category: 'advanced', unlockCondition: { type: 'leaderboard_first', map: 'gourmet' } },
            champion: { name: '常胜蛇', color: '#9370DB', emoji: '⭐', category: 'advanced', unlockCondition: { type: 'consecutive_wins', value: 3 } },
            master: { name: '全制霸蛇', color: '#FF69B4', emoji: '🌈', category: 'advanced', unlockCondition: { type: 'all_maps_first' } },
            bomb_master: { name: '炸弹大师', color: '#FF4500', emoji: '💣', category: 'limited', unlockCondition: { type: 'no_bombs', score: 400 } },
            gourmet_expert: { name: '美食家', color: '#FF1493', emoji: '🍴', category: 'limited', unlockCondition: { type: 'all_special_foods' } },
            speed_demon: { name: '极速蛇', color: '#00BFFF', emoji: '⚡', category: 'limited', unlockCondition: { type: 'speed_time', value: 30 } },
            centurion: { name: '100分俱乐部', color: '#FFD700', emoji: '💯', category: 'limited', unlockCondition: { type: 'total_score', value: 1000 } },
            ultimate: { name: '终极贪吃蛇', color: '#FF69B4', emoji: '🌟', category: 'limited', unlockCondition: { type: 'all_skins_unlocked' } }
        };
        
        return skinConfigs[skinId] || skinConfigs.default;
    }
    
    // 获取分类皮肤
    getSkinsByCategory(category) {
        const allSkins = Object.keys(this.getSkinConfig(''));
        return allSkins.filter(skinId => {
            const config = this.getSkinConfig(skinId);
            return config.category === category;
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
    
    // 选择皮肤（优化版）
    selectSkin(skinId) {
        const startTime = performance.now();
        
        // 使用缓存的皮肤数据，避免重复计算
        const cachedSkin = this.getCachedSkin(skinId);
        if (!cachedSkin) {
            console.warn('皮肤数据未缓存:', skinId);
            return;
        }
        
        // 快速更新数据
        this.userData.currentSkin = skinId;
        this.saveUserData();
        
        // 立即更新UI（使用缓存数据）
        this.updateSkinAssetsFast();
        this.updateUserAvatarFast(cachedSkin);
        
        // 通知皮肤管理器
        if (window.skinManager) {
            window.skinManager.setCurrentSkin(skinId);
        }
        
        // 播放音效
        if (window.audioManager) {
            window.audioManager.playUISound('buttonClick');
        }
        
        // 触发视觉反馈
        this.showSkinSwitchFeedback(skinId);
        
        const endTime = performance.now();
        console.log(`皮肤切换耗时: ${endTime - startTime}ms`);
    }
    
    // 快速更新皮肤资产显示
    updateSkinAssetsFast() {
        const skinAssetsGrid = document.getElementById('skinAssetsGrid');
        if (!skinAssetsGrid) return;
        
        // 只更新选中状态，避免重新渲染整个网格
        skinAssetsGrid.querySelectorAll('.skin-asset-item').forEach(item => {
            const skinId = item.dataset.skin;
            item.classList.toggle('selected', skinId === this.userData.currentSkin);
        });
    }
    
    // 快速更新用户头像
    updateUserAvatarFast(cachedSkin) {
        const avatarElements = document.querySelectorAll('.user-avatar, .user-avatar-large');
        
        avatarElements.forEach(element => {
            element.textContent = cachedSkin.emoji;
            element.style.background = cachedSkin.color;
        });
    }
    
    // 显示皮肤切换反馈
    showSkinSwitchFeedback(skinId) {
        const cachedSkin = this.getCachedSkin(skinId);
        if (!cachedSkin) return;
        
        // 创建反馈元素
        const feedbackElement = document.createElement('div');
        feedbackElement.className = 'skin-switch-feedback';
        feedbackElement.innerHTML = `
            <div class="feedback-content">
                <div class="skin-preview" style="background: ${cachedSkin.color}">
                    ${cachedSkin.emoji}
                </div>
                <div class="feedback-text">皮肤切换成功！</div>
            </div>
        `;
        
        // 添加样式
        feedbackElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 15px;
            text-align: center;
            z-index: 1000;
            animation: skinSwitchFeedback 2s ease-out;
        `;
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes skinSwitchFeedback {
                0% {
                    transform: translate(-50%, -50%) scale(0.8);
                    opacity: 0;
                }
                20% {
                    transform: translate(-50%, -50%) scale(1.1);
                    opacity: 1;
                }
                80% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
                100% {
                    transform: translate(-50%, -50%) scale(0.9);
                    opacity: 0;
                }
            }
            
            .skin-preview {
                width: 40px;
                height: 40px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                margin: 0 auto 0.5rem;
                image-rendering: pixelated;
                animation: pixelGlow 0.3s ease-in-out 3;
            }
            
            @keyframes pixelGlow {
                0%, 100% {
                    box-shadow: 0 0 0 rgba(255,255,255,0);
                }
                50% {
                    box-shadow: 0 0 10px rgba(255,255,255,0.8);
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(feedbackElement);
        
        // 2秒后移除
        setTimeout(() => {
            document.body.removeChild(feedbackElement);
            document.head.removeChild(style);
        }, 2000);
    }
    
    // 更新用户头像
    updateUserAvatar() {
        const config = this.getSkinConfig(this.userData.currentSkin);
        const avatarElements = document.querySelectorAll('.user-avatar, .user-avatar-large');
        
        avatarElements.forEach(element => {
            element.textContent = config.emoji;
            element.style.background = config.color;
        });
    }
    
    // 切换皮肤分类
    switchSkinCategory(category) {
        // 更新按钮状态
        document.querySelectorAll('.skin-category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        // 更新皮肤资产显示
        this.updateSkinAssets();
    }
    
    // 添加游戏记录
    addGameRecord(gameData) {
        // 重新计算统计数据
        this.calculateStatsFromGames();
        this.updateMilestones();
        this.saveUserData();
        
        // 更新显示
        this.updatePersonalCenterDisplay();
    }
    
    // 检查是否解锁新皮肤（实时检测版）
    checkNewSkinUnlocks() {
        const newUnlocks = [];
        
        // 检查基础皮肤解锁
        this.milestones.forEach(milestone => {
            if (milestone.achieved && !this.isSkinUnlocked(milestone.skin)) {
                this.unlockSkin(milestone.skin);
                newUnlocks.push(milestone.skin);
                console.log('🎉 里程碑皮肤解锁:', milestone.skin);
            }
        });
        
        // 检查其他皮肤解锁条件
        const allSkins = Object.keys(this.getSkinConfig(''));
        allSkins.forEach(skinId => {
            if (this.isSkinUnlocked(skinId)) {
                return; // 跳过已解锁的皮肤
            }
            
            const config = this.getSkinConfig(skinId);
            const canUnlock = this.checkUnlockCondition(config.unlockCondition);
            
            if (canUnlock) {
                this.unlockSkin(skinId);
                newUnlocks.push(skinId);
                console.log('🎉 条件皮肤解锁:', skinId, config.name);
            }
        });
        
        // 只显示一次通知
        if (newUnlocks.length > 0) {
            this.saveUserData();
            this.showSingleUnlockNotification(newUnlocks);
            console.log('✅ 解锁皮肤保存完成:', newUnlocks);
        }
        
        return newUnlocks;
    }
    
    // 检查皮肤是否已解锁
    isSkinUnlocked(skinId) {
        const storageKey = `unlocked_skin_${skinId}`;
        return localStorage.getItem(storageKey) === 'true' || 
               this.userData.unlockedSkins.includes(skinId);
    }
    
    // 解锁皮肤
    unlockSkin(skinId) {
        if (!this.isSkinUnlocked(skinId)) {
            this.userData.unlockedSkins.push(skinId);
            const storageKey = `unlocked_skin_${skinId}`;
            localStorage.setItem(storageKey, 'true');
            console.log('🔓 皮肤已解锁:', skinId);
        }
    }
    
    // 显示单次解锁通知
    showSingleUnlockNotification(skinIds) {
        if (this.isShowingUnlockTip) {
            console.log('解锁提示正在显示中，跳过');
            return;
        }
        
        this.isShowingUnlockTip = true;
        
        // 只显示第一个皮肤
        const skinId = skinIds[0];
        const config = this.getSkinConfig(skinId);
        
        // 显示解锁弹窗
        this.showSkinUnlockModal(skinId, config);
        
        // 3秒后自动关闭并重置状态
        setTimeout(() => {
            this.isShowingUnlockTip = false;
        }, 3000);
        
        // 如果有多个皮肤，在控制台显示
        if (skinIds.length > 1) {
            console.log('同时解锁的其他皮肤:', skinIds.slice(1));
        }
    }
    
    // 实时检测皮肤解锁（游戏过程中调用）
    checkRealTimeUnlocks() {
        const newUnlocks = this.checkNewSkinUnlocks();
        if (newUnlocks.length > 0) {
            // 更新个人中心显示
            this.updatePersonalCenterDisplay();
        }
        return newUnlocks;
    }
    
    // 手动触发解锁校验
    manualUnlockCheck() {
        const newUnlocks = this.checkNewSkinUnlocks();
        
        if (newUnlocks.length > 0) {
            this.showSuccess(`发现 ${newUnlocks.length} 个新解锁的皮肤！`);
        } else {
            this.showInfo('暂无新皮肤可解锁');
        }
        
        return newUnlocks;
    }
    
    // 显示增强版解锁通知
    showEnhancedUnlockNotification(skinIds) {
        skinIds.forEach((skinId, index) => {
            setTimeout(() => {
                this.showSingleSkinUnlock(skinId);
            }, index * 500); // 错开显示时间
        });
    }
    
    // 显示单个皮肤解锁
    showSingleSkinUnlock(skinId) {
        const config = this.getSkinConfig(skinId);
        
        // 1. 全屏粒子特效
        this.showParticleEffect();
        
        // 2. 皮肤解锁弹窗
        setTimeout(() => {
            this.showSkinUnlockModal(skinId, config);
        }, 500);
        
        // 3. 播放解锁音效
        if (window.audioManager) {
            window.audioManager.playGameSound('unlock');
        }
    }
    
    // 显示粒子特效
    showParticleEffect() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'unlock-particle-container';
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 999;
        `;
        
        // 创建粒子
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'unlock-particle';
            particle.style.cssText = `
                position: absolute;
                width: 2px;
                height: 2px;
                background: ${this.getRandomColor()};
                border-radius: 50%;
                left: ${Math.random() * 100}vw;
                top: ${Math.random() * 100}vh;
                animation: particleFloat 1.5s ease-out forwards;
            `;
            particleContainer.appendChild(particle);
        }
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes particleFloat {
                0% {
                    transform: translate(0, 0) scale(1);
                    opacity: 1;
                }
                100% {
                    transform: translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px) scale(0);
                    opacity: 0;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(particleContainer);
        
        // 1.5秒后移除
        setTimeout(() => {
            document.body.removeChild(particleContainer);
            document.head.removeChild(style);
        }, 1500);
    }
    
    // 显示皮肤解锁弹窗
    showSkinUnlockModal(skinId, config) {
        if (this.isShowingUnlockTip) {
            console.log('弹窗正在显示中，跳过重复显示');
            return;
        }
        
        this.isShowingUnlockTip = true;
        
        const unlockMessage = this.getUnlockMessage(skinId, config);
        
        const modal = document.createElement('div');
        modal.className = 'skin-unlock-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h3>🎉 ${unlockMessage.title}</h3>
                <div class="skin-preview-large" style="background: ${config.color}">
                    ${config.emoji}
                </div>
                <div class="skin-name">${config.name}</div>
                <div class="skin-description">${unlockMessage.description}</div>
                <div class="unlock-condition">解锁条件：${this.getUnlockText(config.unlockCondition)}</div>
                <button class="modal-close-btn" id="closeBtn">确定</button>
            </div>
        `;
        
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: modalFadeIn 0.3s ease-out;
        `;
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes modalFadeIn {
                from {
                    opacity: 0;
                    transform: scale(0.8);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
            
            .skin-preview-large {
                width: 80px;
                height: 80px;
                border-radius: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 3rem;
                margin: 1rem auto;
                image-rendering: pixelated;
                border: 3px solid #FFD700;
                animation: skinPreviewGlow 1s ease-in-out infinite;
            }
            
            @keyframes skinPreviewGlow {
                0%, 100% {
                    box-shadow: 0 0 20px rgba(255,215,0,0.5);
                }
                50% {
                    box-shadow: 0 0 30px rgba(255,215,0,0.8);
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(modal);
        
        // 关闭按钮事件
        const closeBtn = modal.querySelector('#closeBtn');
        closeBtn.addEventListener('click', () => {
            if (document.body.contains(modal)) {
                document.body.removeChild(modal);
                document.head.removeChild(style);
            }
            this.isShowingUnlockTip = false;
        });
        
        // 3秒后自动关闭
        setTimeout(() => {
            if (document.body.contains(modal)) {
                document.body.removeChild(modal);
                document.head.removeChild(style);
            }
            this.isShowingUnlockTip = false;
        }, 3000);
    }
    
    // 获取随机颜色
    getRandomColor() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    // 显示成功信息
    showSuccess(message) {
        this.showNotification(message, '#4CAF50');
    }
    
    // 显示信息
    showInfo(message) {
        this.showNotification(message, '#2196F3');
    }
    
    // 显示通知
    showNotification(message, color) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${color};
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
    
    // 检查解锁条件
    checkUnlockCondition(condition) {
        console.log('检查解锁条件:', condition, '当前总分:', this.userData.totalScore); // 调试日志
        
        switch(condition.type) {
            case 'default':
                return true;
            case 'score':
                const scoreResult = this.userData.totalScore >= condition.value;
                console.log(`分数条件检查: ${this.userData.totalScore} >= ${condition.value} = ${scoreResult}`);
                return scoreResult;
            case 'leaderboard_first':
                return this.userData.mapHighScores[condition.map] > 0;
            case 'consecutive_wins':
                return this.checkConsecutiveWins(condition.value);
            case 'all_maps_first':
                return Object.values(this.userData.mapHighScores).every(score => score > 0);
            case 'no_bombs':
                return this.checkNoBombsGame(condition.score);
            case 'all_special_foods':
                return this.checkAllSpecialFoodsGame();
            case 'speed_time':
                return this.checkSpeedTime(condition.value);
            case 'total_score':
                return this.userData.totalScore >= condition.value;
            case 'all_skins_unlocked':
                const basicSkins = this.getSkinsByCategory('basic');
                const advancedSkins = this.getSkinsByCategory('advanced');
                const allBasicUnlocked = basicSkins.every(skin => this.userData.unlockedSkins.includes(skin));
                const allAdvancedUnlocked = advancedSkins.every(skin => this.userData.unlockedSkins.includes(skin));
                return allBasicUnlocked && allAdvancedUnlocked;
            default:
                return false;
        }
    }
    
    // 显示皮肤解锁通知
    showSkinUnlockNotification(skinIds) {
        skinIds.forEach(skinId => {
            const config = this.getSkinConfig(skinId);
            
            const notification = document.createElement('div');
            notification.className = 'skin-unlock-notification';
            notification.innerHTML = `
                <div class="notification-content">
                    <h3>🎉 新皮肤解锁！</h3>
                    <p>${config.name}</p>
                    <div class="skin-preview" style="background: ${config.color}">
                        ${config.emoji}
                    </div>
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
                animation: fadeIn 0.5s ease-out;
            `;
            
            document.body.appendChild(notification);
            
            // 播放音效
            if (window.audioManager) {
                window.audioManager.playGameSound('unlock');
            }
            
            // 3秒后移除
            setTimeout(() => {
                notification.style.animation = 'fadeOut 0.5s ease-out';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 500);
            }, 3000);
        });
    }
    
    // 获取用户数据摘要
    getUserDataSummary() {
        return {
            totalScore: this.userData.totalScore,
            highestScore: this.userData.highestScore,
            totalGames: this.userData.totalGames,
            unlockedSkinsCount: this.userData.unlockedSkins.length,
            currentSkin: this.userData.currentSkin,
            mapHighScores: this.userData.mapHighScores
        };
    }
    
    // 同步皮肤解锁状态
    syncUnlockStatus() {
        console.log('🔄 同步皮肤解锁状态...');
        
        const allSkins = Object.keys(this.getSkinConfig(''));
        let syncedCount = 0;
        
        allSkins.forEach(skinId => {
            const storageKey = `unlocked_skin_${skinId}`;
            const isUnlocked = localStorage.getItem(storageKey) === 'true';
            
            if (isUnlocked && !this.userData.unlockedSkins.includes(skinId)) {
                this.userData.unlockedSkins.push(skinId);
                syncedCount++;
            } else if (!isUnlocked && this.userData.unlockedSkins.includes(skinId)) {
                const index = this.userData.unlockedSkins.indexOf(skinId);
                this.userData.unlockedSkins.splice(index, 1);
                syncedCount++;
            }
        });
        
        if (syncedCount > 0) {
            this.saveUserData();
            this.updatePersonalCenterDisplay();
            console.log(`✅ 同步完成，更新了 ${syncedCount} 个皮肤状态`);
        } else {
            console.log('✅ 皮肤状态已同步');
        }
        
        return syncedCount;
    }
    
    // 获取皮肤解锁消息
    getUnlockMessage(skinId, config) {
        const messages = {
            strawberry: {
                title: '基础皮肤解锁！',
                description: '恭喜解锁基础皮肤【草莓蛇】！开始你的贪吃蛇之旅！'
            },
            bread: {
                title: '基础皮肤解锁！',
                description: '恭喜解锁基础皮肤【面包蛇】！香喷喷的面包等着你！'
            },
            blueberry: {
                title: '基础皮肤解锁！',
                description: '恭喜解锁基础皮肤【蓝莓蛇】！蓝莓的酸甜让你欲罢不能！'
            },
            noodle: {
                title: '基础皮肤解锁！',
                description: '恭喜解锁基础皮肤【面条蛇】！滑溜溜的面条真美味！'
            },
            cake: {
                title: '基础皮肤解锁！',
                description: '恭喜解锁基础皮肤【蛋糕蛇】！甜蜜的蛋糕让你更强大！'
            },
            fruit_king: {
                title: '进阶皮肤解锁！',
                description: '恭喜获得进阶皮肤【果王蛇】！成为水果地图的王者！'
            },
            chef: {
                title: '进阶皮肤解锁！',
                description: '恭喜获得进阶皮肤【厨神蛇】！你是主食地图的厨神！'
            },
            gourmet: {
                title: '进阶皮肤解锁！',
                description: '恭喜获得进阶皮肤【宴客蛇】！美食地图的贵宾就是你！'
            },
            champion: {
                title: '进阶皮肤解锁！',
                description: '恭喜获得进阶皮肤【常胜蛇】！连续胜利的王者！'
            },
            master: {
                title: '进阶皮肤解锁！',
                description: '恭喜获得进阶皮肤【全制霸蛇】！制霸所有地图的强者！'
            },
            bomb_master: {
                title: '终极限定解锁！',
                description: '恭喜获得终极限定皮肤【炸弹大师】！无炸弹挑战的专家！'
            },
            gourmet_expert: {
                title: '终极限定解锁！',
                description: '恭喜获得终极限定皮肤【美食家】！品尝所有美味的专家！'
            },
            speed_demon: {
                title: '终极限定解锁！',
                description: '恭喜获得终极限定皮肤【极速蛇】！速度与激情的化身！'
            },
            centurion: {
                title: '终极限定解锁！',
                description: '恭喜获得终极限定皮肤【100分俱乐部】！高分俱乐部的成员！'
            },
            ultimate: {
                title: '终极皮肤解锁！',
                description: '恭喜获得终极皮肤【终极贪吃蛇】！你是真正的贪吃蛇大师！'
            }
        };
        
        return messages[skinId] || {
            title: '新皮肤解锁！',
            description: `恭喜获得新皮肤【${config.name}】！`
        };
    }
}
