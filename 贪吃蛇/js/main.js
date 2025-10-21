// 主控制文件
class GameController {
    constructor() {
        this.game = null;
        this.mapManager = null;
        this.skinManager = null;
        this.leaderboardManager = null;
        this.audioManager = null;
        this.currentScreen = 'startScreen';
        this.isInitialized = false;
        
        this.init();
    }
    
    // 初始化游戏
    init() {
        // 等待DOM加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeGame());
        } else {
            this.initializeGame();
        }
    }
    
    // 初始化游戏组件
    initializeGame() {
        try {
        // 初始化管理器
        this.mapManager = new MapManager();
        this.skinManager = new SkinManager();
        this.leaderboardManager = new LeaderboardManager();
        this.audioManager = new AudioManager();
        this.personalCenterManager = new PersonalCenterManager();
            
            // 设置全局引用
            window.mapManager = this.mapManager;
            window.skinManager = this.skinManager;
            window.leaderboardManager = this.leaderboardManager;
            window.audioManager = this.audioManager;
            window.personalCenterManager = this.personalCenterManager;
            
            // 初始化游戏实例
            this.initializeGameInstance();
            
            // 设置事件监听器
            this.setupEventListeners();
            
            // 更新UI
            this.updateUI();
            
            // 检查新手引导
            this.checkTutorial();
            
            this.isInitialized = true;
            console.log('游戏初始化完成');
            
        } catch (error) {
            console.error('游戏初始化失败:', error);
            this.showError('游戏初始化失败，请刷新页面重试');
        }
    }
    
    // 初始化游戏实例
    initializeGameInstance() {
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        if (!canvas || !ctx) {
            throw new Error('无法获取游戏画布');
        }
        
        this.game = new SnakeGame(canvas, ctx);
        window.game = this.game;
    }
    
    // 设置事件监听器
    setupEventListeners() {
        // 开始游戏按钮
        document.getElementById('startGameBtn')?.addEventListener('click', () => {
            this.startGame();
        });
        
        // 练习模式按钮
        document.getElementById('practiceModeBtn')?.addEventListener('click', () => {
            this.startPracticeMode();
        });
        
        // 地图选择按钮
        document.getElementById('mapSelectBtn')?.addEventListener('click', () => {
            this.switchScreen('mapSelectScreen');
        });
        
        // 皮肤选择按钮
        document.getElementById('skinSelectBtn')?.addEventListener('click', () => {
            this.switchScreen('skinSelectScreen');
        });
        
        // 排行榜按钮
        document.getElementById('leaderboardBtn')?.addEventListener('click', () => {
            this.switchScreen('leaderboardScreen');
        });
        
        // 设置按钮
        document.getElementById('settingsBtn')?.addEventListener('click', () => {
            this.switchScreen('settingsScreen');
        });
        
        // 个人中心按钮
        document.getElementById('personalCenterBtn')?.addEventListener('click', () => {
            this.switchScreen('personalCenterScreen');
        });
        
        // 每日任务按钮
        document.getElementById('dailyTaskBtn')?.addEventListener('click', () => {
            if (window.dailyTaskManager) {
                window.dailyTaskManager.showTaskPanel();
            }
        });
        
        // 返回按钮
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchScreen('startScreen');
            });
        });
        
        // 地图卡片点击
        document.querySelectorAll('.map-card').forEach(card => {
            card.addEventListener('click', () => {
                const mapId = card.dataset.map;
                if (this.mapManager.isMapUnlocked(mapId)) {
                    this.selectMap(mapId);
                }
            });
        });
        
        // 皮肤分类按钮
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchSkinCategory(btn.dataset.category);
            });
        });
        
        // 排行榜标签页
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchLeaderboardTab(btn.dataset.map);
            });
        });
        
        // 个人中心皮肤分类按钮
        document.querySelectorAll('.skin-category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.id === 'unlockCheckBtn') {
                    this.manualUnlockCheck();
                } else if (btn.id === 'unlockFixBtn') {
                    this.manualUnlockFix();
                } else if (btn.id === 'syncStatusBtn') {
                    this.manualStatusSync();
                } else {
                    this.switchPersonalCenterSkinCategory(btn.dataset.category);
                }
            });
        });
        
        // 游戏控制按钮
        document.getElementById('resumeBtn')?.addEventListener('click', () => {
            this.resumeGame();
        });
        
        document.getElementById('restartBtn')?.addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('quitBtn')?.addEventListener('click', () => {
            this.quitGame();
        });
        
        // 游戏结束按钮
        document.getElementById('playAgainBtn')?.addEventListener('click', () => {
            this.playAgain();
        });
        
        document.getElementById('changeMapBtn')?.addEventListener('click', () => {
            this.switchScreen('mapSelectScreen');
        });
        
        document.getElementById('backToMenuBtn5')?.addEventListener('click', () => {
            this.switchScreen('startScreen');
        });
        
        // ESC键暂停菜单按钮
        document.getElementById('resumeGameBtn')?.addEventListener('click', () => {
            this.hidePauseMenu();
        });
        
        document.getElementById('restartGameBtn')?.addEventListener('click', () => {
            this.hidePauseMenu();
            this.restartGame();
        });
        
        document.getElementById('returnToMenuBtn')?.addEventListener('click', () => {
            this.hidePauseMenu();
            this.quitGame();
        });
        
        // 设置控制
        this.setupSettingsControls();
        
        // 新手引导
        this.setupTutorialControls();
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
        
        // 窗口事件
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });
        
        window.addEventListener('blur', () => {
            if (this.game && this.game.gameState === 'playing') {
                this.game.pauseGame();
            }
        });
        
        window.addEventListener('focus', () => {
            if (this.game && this.game.gameState === 'paused') {
                // 可以选择自动恢复游戏
            }
        });
    }
    
    // 设置设置控制
    setupSettingsControls() {
        // 难度选择
        const difficultySelect = document.getElementById('difficultySelect');
        if (difficultySelect) {
            difficultySelect.addEventListener('change', (e) => {
                this.setDifficulty(e.target.value);
            });
        }
        
        // 背景音乐音量
        const bgmVolume = document.getElementById('bgmVolume');
        if (bgmVolume) {
            bgmVolume.addEventListener('input', (e) => {
                this.setBGMVolume(e.target.value / 100);
            });
        }
        
        // 音效音量
        const sfxVolume = document.getElementById('sfxVolume');
        if (sfxVolume) {
            sfxVolume.addEventListener('input', (e) => {
                this.setSFXVolume(e.target.value / 100);
            });
        }
        
        // 震动反馈
        const vibrationToggle = document.getElementById('vibrationToggle');
        if (vibrationToggle) {
            vibrationToggle.addEventListener('change', (e) => {
                this.setVibrationEnabled(e.target.checked);
            });
        }
    }
    
    // 设置新手引导控制
    setupTutorialControls() {
        const tutorialNextBtns = document.querySelectorAll('.tutorial-next');
        tutorialNextBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.nextTutorialStep();
            });
        });
    }
    
    // 开始游戏
    startGame() {
        if (!this.isInitialized) {
            this.showError('游戏尚未初始化完成，请稍候重试');
            return;
        }
        
        try {
            // 设置游戏参数
            this.game.setMap(this.mapManager.currentMap);
            this.game.setSkin(this.skinManager.currentSkin);
            this.game.setDifficulty(this.getDifficulty());
            
            // 切换到游戏界面
            this.switchScreen('gameScreen');
            
            // 开始游戏
            this.game.startGame();
            
            // 播放背景音乐
            this.audioManager.playBGM(this.mapManager.getCurrentMapConfig().bgm);
            
        } catch (error) {
            console.error('开始游戏失败:', error);
            this.showError('开始游戏失败，请重试');
        }
    }

    // 启动练习模式（无时限、无负面物、食物密集）
    startPracticeMode() {
        if (!this.isInitialized) {
            this.showError('游戏尚未初始化完成，请稍候重试');
            return;
        }
        try {
            // 设置练习模式标志
            this.game.enablePracticeMode();
            
            // 选择默认水果地图进入练习
            this.mapManager.setCurrentMap('fruit');
            this.game.setMap('fruit');
            this.game.setSkin(this.skinManager.currentSkin);
            this.game.setDifficulty('easy');
            
            // 切换到游戏界面
            this.switchScreen('gameScreen');
            
            // 启动游戏
            this.game.startGame();
            
            // 音乐
            this.audioManager.playBGM('bgm-fruit');
        } catch (error) {
            console.error('练习模式启动失败:', error);
            this.showError('练习模式启动失败，请重试');
        }
    }
    
    // 暂停游戏
    pauseGame() {
        if (this.game) {
            this.game.pauseGame();
        }
    }
    
    // 恢复游戏
    resumeGame() {
        if (this.game) {
            this.game.resumeGame();
        }
    }
    
    // 重新开始游戏
    restartGame() {
        if (this.game) {
            this.game.endGame();
            setTimeout(() => {
                this.startGame();
            }, 100);
        }
    }
    
    // 退出游戏
    quitGame() {
        if (this.game) {
            this.game.endGame();
        }
        this.switchScreen('startScreen');
    }
    
    // 再玩一次
    playAgain() {
        this.switchScreen('startScreen');
        setTimeout(() => {
            this.startGame();
        }, 100);
    }
    
    // 选择地图
    selectMap(mapId) {
        this.mapManager.setCurrentMap(mapId);
        this.updateMapDisplay();
        this.audioManager.playUISound('buttonClick');
    }
    
    // 切换皮肤分类
    switchSkinCategory(category) {
        // 更新按钮状态
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        // 更新皮肤网格
        this.skinManager.renderSkinGrid();
        
        this.audioManager.playUISound('buttonClick');
    }
    
    // 切换排行榜标签页
    switchLeaderboardTab(mapId) {
        // 更新按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.map === mapId);
        });
        
        // 更新排行榜内容
        this.leaderboardManager.switchMap(mapId);
        
        this.audioManager.playUISound('buttonClick');
    }
    
    // 切换个人中心皮肤分类
    switchPersonalCenterSkinCategory(category) {
        // 更新按钮状态
        document.querySelectorAll('.skin-category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        // 更新皮肤资产显示
        this.personalCenterManager.switchSkinCategory(category);
        
        this.audioManager.playUISound('buttonClick');
    }
    
    // 手动解锁检查
    manualUnlockCheck() {
        if (this.personalCenterManager) {
            const newUnlocks = this.personalCenterManager.manualUnlockCheck();
            if (newUnlocks.length > 0) {
                // 更新皮肤资产显示
                this.personalCenterManager.updateSkinAssets();
            }
        }
        this.audioManager.playUISound('buttonClick');
    }
    
    // 手动解锁修复
    manualUnlockFix() {
        if (this.personalCenterManager) {
            // 强制全量皮肤解锁校验
            const allSkins = Object.keys(this.personalCenterManager.getSkinConfig(''));
            const newUnlocks = [];
            
            allSkins.forEach(skinId => {
                if (!this.personalCenterManager.userData.unlockedSkins.includes(skinId)) {
                    const config = this.personalCenterManager.getSkinConfig(skinId);
                    if (this.personalCenterManager.checkUnlockCondition(config.unlockCondition)) {
                        this.personalCenterManager.userData.unlockedSkins.push(skinId);
                        newUnlocks.push(skinId);
                        console.log('🔧 修复解锁皮肤:', skinId, config.name);
                    }
                }
            });
            
            if (newUnlocks.length > 0) {
                this.personalCenterManager.saveUserData();
                this.personalCenterManager.showEnhancedUnlockNotification(newUnlocks);
                this.personalCenterManager.updateSkinAssets();
                alert(`修复完成！解锁了 ${newUnlocks.length} 个皮肤`);
            } else {
                alert('没有发现需要修复的皮肤解锁问题');
            }
        }
        this.audioManager.playUISound('buttonClick');
    }
    
    // 手动状态同步
    manualStatusSync() {
        if (this.personalCenterManager) {
            const syncedCount = this.personalCenterManager.syncUnlockStatus();
            if (syncedCount > 0) {
                alert(`状态同步完成！更新了 ${syncedCount} 个皮肤状态`);
            } else {
                alert('皮肤状态已同步，无需更新');
            }
        }
        this.audioManager.playUISound('buttonClick');
    }
    
    // 切换屏幕
    switchScreen(screenId) {
        // 隐藏所有屏幕
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // 显示目标屏幕
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenId;
            
            // 更新UI
            this.updateScreenUI(screenId);
            
            // 播放音效
            this.audioManager.playUISound('screenSwitch');
        }
    }
    
    // 更新屏幕UI
    updateScreenUI(screenId) {
        switch(screenId) {
            case 'startScreen':
                this.updateStartScreenInfo();
                break;
            case 'mapSelectScreen':
                this.mapManager.updateMapDisplay();
                break;
            case 'skinSelectScreen':
                this.skinManager.updateSkinDisplay();
                break;
            case 'leaderboardScreen':
                this.leaderboardManager.updateLeaderboardDisplay();
                break;
            case 'personalCenterScreen':
                this.personalCenterManager.updatePersonalCenterDisplay();
                break;
            case 'settingsScreen':
                this.audioManager.updateUI();
                break;
        }
    }
    
    // 更新开始界面信息
    updateStartScreenInfo() {
        // 更新解锁皮肤数量
        const unlockedCount = this.personalCenterManager.userData.unlockedSkins.length;
        document.getElementById('unlockedSkinsCount').textContent = `${unlockedCount}/15`;
        
        // 更新总得分
        document.getElementById('totalScoreDisplay').textContent = this.personalCenterManager.userData.totalScore;
        
        // 更新进度条
        const progressFill = document.getElementById('progressFillSmall');
        const maxScore = 1000;
        const progress = Math.min(this.personalCenterManager.userData.totalScore / maxScore, 1);
        progressFill.style.width = (progress * 100) + '%';
        
        // 更新每日统计
        this.updateDailyStats();
    }
    
    // 更新每日统计
    updateDailyStats() {
        const today = new Date().toDateString();
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        
        // 计算今日游戏
        const todayGames = savedGames.filter(game => 
            new Date(game.timestamp).toDateString() === today
        );
        
        const dailyGames = todayGames.length;
        const dailyScore = todayGames.reduce((total, game) => total + game.score, 0);
        
        document.getElementById('dailyGames').textContent = dailyGames;
        document.getElementById('dailyScore').textContent = dailyScore;
    }
    
    // 设置难度
    setDifficulty(difficulty) {
        if (this.game) {
            this.game.setDifficulty(difficulty);
        }
        this.audioManager.playUISound('buttonClick');
    }
    
    // 设置背景音乐音量
    setBGMVolume(volume) {
        this.audioManager.setBGMVolume(volume);
        this.updateVolumeDisplay('bgmVolumeValue', volume);
    }
    
    // 设置音效音量
    setSFXVolume(volume) {
        this.audioManager.setSFXVolume(volume);
        this.updateVolumeDisplay('sfxVolumeValue', volume);
    }
    
    // 设置震动反馈
    setVibrationEnabled(enabled) {
        this.audioManager.setVibrationEnabled(enabled);
    }
    
    // 更新音量显示
    updateVolumeDisplay(elementId, volume) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = Math.round(volume * 100) + '%';
        }
    }
    
    // 获取难度设置
    getDifficulty() {
        const difficultySelect = document.getElementById('difficultySelect');
        return difficultySelect ? difficultySelect.value : 'normal';
    }
    
    // 检查新手引导
    checkTutorial() {
        const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
        if (!hasSeenTutorial) {
            this.showTutorial();
        }
    }
    
    // 显示新手引导
    showTutorial() {
        const tutorialOverlay = document.getElementById('tutorialOverlay');
        if (tutorialOverlay) {
            tutorialOverlay.classList.add('active');
            this.audioManager.playUISound('menuOpen');
        }
    }
    
    // 下一步新手引导
    nextTutorialStep() {
        const currentStep = document.querySelector('.tutorial-step.active');
        if (!currentStep) return;
        
        const currentStepNum = parseInt(currentStep.dataset.step);
        const nextStep = document.querySelector(`.tutorial-step[data-step="${currentStepNum + 1}"]`);
        
        if (nextStep) {
            currentStep.classList.remove('active');
            nextStep.classList.add('active');
            this.audioManager.playUISound('buttonClick');
        } else {
            // 完成引导
            this.completeTutorial();
        }
    }
    
    // 完成新手引导
    completeTutorial() {
        const tutorialOverlay = document.getElementById('tutorialOverlay');
        if (tutorialOverlay) {
            tutorialOverlay.classList.remove('active');
            localStorage.setItem('hasSeenTutorial', 'true');
            this.audioManager.playUISound('menuClose');
        }
    }
    
    // 处理键盘快捷键
    handleKeyboardShortcuts(e) {
        // 防止在输入框中触发快捷键
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch(e.key) {
            case 'Escape':
                if (this.currentScreen === 'gameScreen') {
                    this.togglePauseMenu();
                } else if (this.currentScreen !== 'startScreen') {
                    this.switchScreen('startScreen');
                }
                break;
            case 'Enter':
                if (this.currentScreen === 'startScreen') {
                    this.startGame();
                }
                break;
            case 'm':
            case 'M':
                if (this.currentScreen === 'startScreen') {
                    this.switchScreen('mapSelectScreen');
                }
                break;
            case 's':
            case 'S':
                if (this.currentScreen === 'startScreen') {
                    this.switchScreen('skinSelectScreen');
                }
                break;
            case 'l':
            case 'L':
                if (this.currentScreen === 'startScreen') {
                    this.switchScreen('leaderboardScreen');
                }
                break;
        }
    }
    
    // 更新UI
    updateUI() {
        this.mapManager.updateMapDisplay();
        this.skinManager.updateSkinDisplay();
        this.leaderboardManager.updateLeaderboardDisplay();
        this.audioManager.updateUI();
    }
    
    // 更新地图显示
    updateMapDisplay() {
        this.mapManager.updateMapDisplay();
    }
    
    // 显示错误信息
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(244,67,54,0.9);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 1000;
            animation: fadeIn 0.3s ease-out;
        `;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(errorDiv);
            }, 300);
        }, 3000);
    }
    
    // 显示成功信息
    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        
        successDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(76,175,80,0.9);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 1000;
            animation: fadeIn 0.3s ease-out;
        `;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(successDiv);
            }, 300);
        }, 2000);
    }
    
    // 切换暂停菜单
    togglePauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu) {
            if (pauseMenu.classList.contains('active')) {
                this.hidePauseMenu();
            } else {
                this.showPauseMenu();
            }
        }
    }
    
    // 显示暂停菜单
    showPauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu && this.game) {
            pauseMenu.classList.add('active');
            this.game.pauseGame();
        }
    }
    
    // 隐藏暂停菜单
    hidePauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu && this.game) {
            pauseMenu.classList.remove('active');
            this.game.resumeGame();
        }
    }
    
    // 清理资源
    cleanup() {
        if (this.game) {
            this.game.clearTimers();
        }
        
        if (this.audioManager) {
            this.audioManager.cleanup();
        }
    }
    
    // 获取游戏状态
    getGameStatus() {
        return {
            isInitialized: this.isInitialized,
            currentScreen: this.currentScreen,
            gameState: this.game ? this.game.gameState : 'not_started',
            currentMap: this.mapManager ? this.mapManager.currentMap : 'fruit',
            currentSkin: this.skinManager ? this.skinManager.currentSkin : 'default',
            audioStatus: this.audioManager ? this.audioManager.getAudioStatus() : null
        };
    }
    
    // 重置游戏数据
    resetGameData() {
        if (confirm('确定要重置所有游戏数据吗？此操作不可恢复！')) {
            localStorage.removeItem('snakeGames');
            localStorage.removeItem('leaderboards');
            localStorage.removeItem('mapProgress');
            localStorage.removeItem('skinProgress');
            localStorage.removeItem('audioSettings');
            localStorage.removeItem('hasSeenTutorial');
            
            // 重新初始化
            this.initializeGame();
            
            this.showSuccess('游戏数据已重置');
        }
    }
    
    // 导出游戏数据
    exportGameData() {
        const data = {
            games: JSON.parse(localStorage.getItem('snakeGames') || '[]'),
            leaderboards: JSON.parse(localStorage.getItem('leaderboards') || '{}'),
            mapProgress: JSON.parse(localStorage.getItem('mapProgress') || '{}'),
            skinProgress: JSON.parse(localStorage.getItem('skinProgress') || '{}'),
            audioSettings: JSON.parse(localStorage.getItem('audioSettings') || '{}'),
            exportDate: new Date().toISOString()
        };
        
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `贪吃蛇游戏数据_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        this.showSuccess('游戏数据已导出');
    }
    
    // 导入游戏数据
    importGameData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.games) localStorage.setItem('snakeGames', JSON.stringify(data.games));
                if (data.leaderboards) localStorage.setItem('leaderboards', JSON.stringify(data.leaderboards));
                if (data.mapProgress) localStorage.setItem('mapProgress', JSON.stringify(data.mapProgress));
                if (data.skinProgress) localStorage.setItem('skinProgress', JSON.stringify(data.skinProgress));
                if (data.audioSettings) localStorage.setItem('audioSettings', JSON.stringify(data.audioSettings));
                
                // 重新初始化
                this.initializeGame();
                
                this.showSuccess('游戏数据已导入');
            } catch (error) {
                this.showError('文件格式错误！');
            }
        };
        reader.readAsText(file);
    }
}

// 启动游戏
const gameController = new GameController();

// 添加全局错误处理
window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error);
    if (gameController) {
        gameController.showError('发生错误，请刷新页面重试');
    }
});

// 添加未处理的Promise拒绝处理
window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
    if (gameController) {
        gameController.showError('发生错误，请刷新页面重试');
    }
});
