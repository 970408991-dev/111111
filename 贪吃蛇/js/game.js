// 像素风贪吃蛇游戏核心类 - 完全重构版本
class SnakeGame {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        
        // 核心画布设置 - 固定1920×1080px适配27寸屏幕
        this.canvasWidth = 1920;
        this.canvasHeight = 1080;
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;
        
        // 像素风设置 - 8-bit复古设计
        this.pixelSize = 1; // 基础像素尺寸
        this.snakeSegmentSize = 30; // 蛇身单节尺寸30×30px
        this.foodSize = 30; // 食物基础尺寸
        
        // 游戏状态管理
        this.gameState = 'ready'; // ready, running, paused, gameOver
        this.score = 0;
        this.timeLeft = 90; // 1分30秒 = 90秒
        this.difficulty = 'normal';
        this.currentMap = 'fruit';
        this.currentSkin = 'default';
        
        // 食物生成系统 - 完全重构
        this.foodSpawnEnabled = false;
        this.foodTimer = null;
        this.foodPool = [];
        this.MAX_FOOD_COUNT = 10; // 基础地图最多10个
        this.foodGenerationStats = {
            totalAttempts: 0,
            successfulGenerations: 0,
            failedGenerations: 0,
            lastGenerationTime: 0,
            recentAttempts: []
        };
        
        // 9个地图分区 - 每区约213×120px
        this.mapRegions = [
            { x: [50, 650], y: [50, 350], name: '左上区域' },
            { x: [700, 1300], y: [50, 350], name: '中上区域' },
            { x: [1350, 1870], y: [50, 350], name: '右上区域' },
            { x: [50, 650], y: [400, 700], name: '左中区域' },
            { x: [700, 1300], y: [400, 700], name: '中心区域' },
            { x: [1350, 1870], y: [400, 700], name: '右中区域' },
            { x: [50, 650], y: [750, 1030], name: '左下区域' },
            { x: [700, 1300], y: [750, 1030], name: '中下区域' },
            { x: [1350, 1870], y: [750, 1030], name: '右下区域' }
        ];
        
        // 监控面板
        this.debugPanel = null;
        this.showDebugPanel = false;
        this.lastFoodGenerationTime = 0;
        this.emergencyModeTriggered = false;
        
        // 双模式控制系统 - 键盘+鼠标logo跟随
        this.lastInputType = 'keyboard'; // 默认键盘控制
        this.lastKeyTime = 0;
        this.keyboardHandler = null;
        
        // 蛇身基础属性 - 屏幕正中间
        this.snake = [
            { x: 960, y: 540 },   // 头部（1920×1080px画布正中心）
            { x: 930, y: 540 },   // 第二节（左移30px）
            { x: 900, y: 540 }    // 第三节（再左移30px）
        ];
        this.direction = { x: 1, y: 0 }; // 初始方向向右
        this.nextDirection = { x: 1, y: 0 };
        this.isMoving = false;
        this.speed = 150; // 基础速度150ms
        this.speedMultiplier = 1;
        this.moveSpeed = 30; // 每帧移动30px
        
        // 游戏对象
        this.foods = [];
        this.negativeItems = [];
        this.particles = [];
        this.effects = [];
        this.foodCount = 0; // 食物计数器

        // 练习模式（无时限、无负面、食物密集）
        this.practiceMode = false;

        // 美食地图恢复控制，防止无限重启
        this.gourmetRecovery = {
            retryCount: 0,
            lastAttempt: 0,
            cooling: false,
            maxRetries: 2,
            cooldownMs: 3000
        };

        // 资源监控（占位结构，便于运行期巡检）
        this.assetStatus = {
            gourmet: {
                required: ['food_map_bg', 'cake_obstacle', 'syrup_decel', 'gold_portal'],
                loaded: {},
                lastCheck: 0,
                retryLeft: 3
            }
        };
        
        // 环境互动元素
        this.obstacles = []; // 可破坏障碍物
        this.teleportGates = []; // 传送门
        this.speedZones = []; // 减速带
        
        // 新手引导系统
        this.tutorialState = {
            hasShownControls: false,
            hasShownFoodGuide: false,
            hasShownBuffGuide: false,
            hasShownNegativeGuide: false,
            isNewPlayer: true,
            allGuidesCompleted: false
        };
        
        // 操作辅助功能
        this.assistSettings = {
            showTrajectory: true, // 预测轨迹线
            keyboardSensitivity: 50, // 键盘灵敏度（0-100）
            showArrow: false // 显示方向箭头
        };
        
        // 游戏计时器
        this.gameTimer = null;
        this.moveTimer = null;
        this.foodSpawnTimer = null;
        this.negativeSpawnTimer = null;
        
        // 状态效果
        this.statusEffects = {
            slow: 0,
            dizzy: 0,
            invincible: 0,
            speedBoost: 0,
            noGrowth: 0
        };
        
        // 临时增益系统
        this.activeBuffs = {
            lightningBoots: 0,    // 闪电靴：加速30%
            shield: 0,           // 护盾：免疫负面物品
            phase: 0,            // 穿透：穿墙
            clone: 0             // 分身：虚影跟随
        };
        
        this.buffFoods = [];      // 增益食物数组
        this.buffSpawnTimer = null; // 增益食物生成定时器
        
        // 效果冷却系统
        this.effectCooldowns = {
            lightningBoots: 0,
            shield: 0,
            phase: 0,
            clone: 0,
            poison: 0,
            bomb: 0,
            negative: 0
        };
        
        // 统计数据
        this.stats = {
            specialFoodEaten: 0,
            negativeItemsHit: 0,
            totalAccelerationTime: 0,
            foodsEaten: 0
        };
        
        // 地图配置
        this.mapConfigs = {
            fruit: {
                name: '水果地图',
                bgColor: '#a8e6cf',
                foodTypes: ['blueberry', 'orange', 'watermelon', 'rainbow_fruit'],
                negativeTypes: ['poop', 'rotten_fruit'],
                bgm: 'bgm-fruit'
            },
            main: {
                name: '主食地图',
                bgColor: '#ffeaa7',
                foodTypes: ['rice', 'bread', 'pizza', 'golden_bread'],
                negativeTypes: ['poop', 'hot_bun'],
                bgm: 'bgm-main'
            },
            gourmet: {
                name: '美食地图',
                bgColor: '#fd79a8',
                foodTypes: ['caviar', 'sandwich', 'steak', 'magic_dessert'],
                negativeTypes: ['poop', 'moldy_cheese'],
                bgm: 'bgm-gourmet'
            }
        };
        
        // 食物配置 - 按指令要求重构
        this.foodConfigs = {
            // 小型食物（1×1像素，+10分）
            strawberry: { size: 1, points: 10, growth: 1, spawnRate: 0.8, color: '#FF6B6B', emoji: '🍓' },
            blueberry: { size: 1, points: 10, growth: 1, spawnRate: 0.8, color: '#4A90E2', emoji: '🫐' },
            rice: { size: 1, points: 10, growth: 1, spawnRate: 0.8, color: '#F5F5DC', emoji: '🍚' },
            
            // 中型食物（2×2像素，+20分）
            orange: { size: 2, points: 20, growth: 2, spawnRate: 0.2, color: '#FF8C00', emoji: '🍊' },
            bread: { size: 2, points: 20, growth: 2, spawnRate: 0.2, color: '#DEB887', emoji: '🍞' },
            sandwich: { size: 2, points: 20, growth: 2, spawnRate: 0.2, color: '#8B4513', emoji: '🥪' },
            
            // 大型食物（3×3像素，+50分）
            watermelon: { size: 3, points: 50, growth: 3, spawnRate: 0.1, color: '#32CD32', emoji: '🍉' },
            pizza: { size: 3, points: 50, growth: 3, spawnRate: 0.1, color: '#FF6347', emoji: '🍕' },
            steak: { size: 3, points: 50, growth: 3, spawnRate: 0.1, color: '#8B0000', emoji: '🥩' },
            
            // 特殊食物（地图专属）
            rainbow_fruit: { size: 3, points: 50, growth: 5, spawnRate: 0.05, color: '#FF69B4', emoji: '🌈', special: true },
            golden_bread: { size: 2, points: 40, growth: 3, spawnRate: 0.05, color: '#FFD700', emoji: '🥖', special: true },
            magic_dessert: { size: 3, points: 60, growth: 4, spawnRate: 0.05, color: '#9370DB', emoji: '🧁', special: true },
            caviar: { size: 2, points: 30, growth: 2, spawnRate: 0.1, color: '#000000', emoji: '🐟', special: true }
        };
        
        // 负面物品配置 - 按指令要求
        this.negativeConfigs = {
            // 通用负面物品
            poop: { size: 1, points: -10, shrink: 2, spawnRate: 0.8, color: '#8B4513', emoji: '💩', effect: 'slow' },
            bomb: { size: 2, points: -30, shrink: 5, spawnRate: 0.6, color: '#DC143C', emoji: '💣', effect: 'dizzy' },
            
            // 地图专属负面物品 - 水果地图专属
            rotten_fruit: { size: 1, points: -15, shrink: 0, spawnRate: 1.0, color: '#2E7D32', emoji: '🍎', effect: 'noGrowth', borderColor: '#F44336' },
            poison_berry: { size: 1, points: -20, shrink: 0, spawnRate: 1.0, color: '#4A148C', emoji: '🫐', effect: 'slow', borderColor: '#FFFFFF' },
            hot_bun: { size: 1, points: -20, shrink: 0, spawnRate: 0.6, color: '#FF4500', emoji: '🥟', effect: 'straight' },
            moldy_cheese: { size: 1, points: -25, shrink: 0, spawnRate: 0.5, color: '#9ACD32', emoji: '🧀', effect: 'removeTime' }
        };
        
        // 增益食物配置
        this.buffConfigs = {
            lightningBoots: { 
                name: '闪电靴', 
                emoji: '⚡', 
                color: '#FFD700', 
                duration: 7000, 
                effect: 'speedBoost',
                description: '移动速度+30%'
            },
            shield: { 
                name: '护盾', 
                emoji: '🛡️', 
                color: '#FFD700', 
                duration: 7000, 
                effect: 'immunity',
                description: '免疫1次负面物品'
            },
            phase: { 
                name: '穿透', 
                emoji: '👻', 
                color: '#00FF00', 
                duration: 7000, 
                effect: 'phase',
                description: '可穿墙7秒'
            },
            clone: { 
                name: '分身', 
                emoji: '👥', 
                color: '#FF69B4', 
                duration: 7000, 
                effect: 'clone',
                description: '生成虚影跟随'
            }
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadGameData();
        this.updateDisplay();
    }
    
    setupEventListeners() {
        // 键盘控制系统
        this.setupKeyboardControl();
        
        // 双击加速
        this.canvas.addEventListener('dblclick', (e) => {
            if (this.gameState !== 'playing') return;
            this.accelerate();
        });
        
        // 右键菜单
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (this.gameState === 'playing') {
                this.pauseGame();
            }
        });
    }
    
    startGame() {
        try {
            console.log('🎮 开始游戏初始化...');
            
            // 美食地图启动故障修复
            if (this.currentMap === 'gourmet') {
                console.log('🍽️ 进入美食地图→简化启动流程...');
                // 直接跳过资源检测，避免卡死
                console.log('✅ 美食地图直接启动');
                // 启动前复位重试控制
                this.gourmetRecovery.retryCount = 0;
                this.gourmetRecovery.cooling = false;
                // 资源预检，不通过则提示并延迟重试
                if (!this.precheckGourmetAssets()) {
                    this.showToast('美食地图资源加载中...');
                    setTimeout(() => this.startGame(), 800);
                    return;
                }
            }
            
            // 1. 状态机切换：ready → running
            this.gameState = 'ready';
            this.score = 0;
            this.timeLeft = 90;
            this.gameStartTime = Date.now();
            this.lastTimeUpdate = Date.now();
            
            // 2. 确保地图配置正确
            if (!this.mapConfigs[this.currentMap]) {
                console.error('地图配置未找到:', this.currentMap);
                this.currentMap = 'fruit';
            }
            
            // 3. 确保tileCount正确初始化
            if (!this.tileCount || this.tileCount.x <= 0 || this.tileCount.y <= 0) {
                console.error('tileCount未正确初始化:', this.tileCount);
                this.tileCount = { x: 40, y: 30 };
            }
            
            console.log('地图配置:', this.currentMap, 'tileCount:', this.tileCount);
            
            // 4. 清理之前的定时器
            this.clearAllTimers();
            
            // 5. 初始化游戏对象
            this.initSnake();
            this.direction = { x: 1, y: 0 };
            this.nextDirection = { x: 1, y: 0 };
            this.foods = [];
            this.negativeItems = [];
            this.particles = [];
            this.effects = [];
            
            // 美食地图状态重置
            if (this.currentMap === 'gourmet') {
                console.log('🍽️ 美食地图状态重置...');
                this.snake = [];
                this.foodPool = [];
                this.initSnake();
                console.log('✅ 美食地图状态重置完成');
                
                // 验证美食地图配置
                this.validateGourmetMapConfig();
            }
            
            // 初始化环境互动元素
            this.initInteractiveElements();
            
            // 检查新手引导
            this.checkTutorialState();
            this.statusEffects = {
                slow: 0,
                dizzy: 0,
                invincible: 0,
                speedBoost: 0,
                noGrowth: 0
            };
            this.stats = {
                specialFoodEaten: 0,
                negativeItemsHit: 0,
                totalAccelerationTime: 0,
                foodsEaten: 0
            };
            
            // 6. 初始化食物生成系统
            this.initFoodGenerationSystem();
            
            this.updateDisplay();
            
            // 7. 检查是否需要显示新手引导
            if (this.tutorialState.isNewPlayer) {
                this.startNewPlayerTutorialSequence();
            } else {
                this.showCountdown();
                // 3秒后开始游戏
                setTimeout(() => {
                    this.activateGame();
                }, 3000);
            }
            
            console.log('✅ 游戏初始化完成');
            
            // 更新每日任务进度
            if (window.dailyTaskManager) {
                window.dailyTaskManager.onGameStart();
            }
            
        } catch (error) {
            console.error('❌ 游戏初始化失败:', error);
            this.showGameError('游戏初始化失败，请重试');
        }
    }
    
    // 激活游戏（状态机切换：ready → running）
    activateGame() {
        try {
            console.log('🚀 激活游戏...');
            
            // 状态机切换
            this.gameState = 'running';
            
            // 激活移动状态
            this.isMoving = true;
            console.log('✅ 蛇身移动状态已激活');
            
            // 激活食物生成开关
            this.foodSpawnEnabled = true;
            console.log('✅ 食物生成开关已激活');
            
            // 启动游戏主循环
            this.startGameLoop();
            
            // 启动食物与负面生成逻辑
            if (this.practiceMode) {
                // 练习模式：仅快速食物生成，不生成负面
                if (this.foodTimer) clearInterval(this.foodTimer);
                this.foodTimer = setInterval(() => {
                    this.spawnFood();
                }, 800);
            } else {
                this.startFoodGenerationTimer();
                // 维持动态相位生成（含负面）
                if (this.foodSpawnTimer) clearTimeout(this.foodSpawnTimer);
                this.startDynamicFoodSpawn();
                // 启动负面物品生成
                this.startDynamicNegativeSpawn();
                // 启动增益食物生成
                this.startBuffFoodGeneration();
            }
            
            console.log('✅ 游戏已激活，状态:', this.gameState, '移动状态:', this.isMoving);
            
        } catch (error) {
            console.error('❌ 游戏激活失败:', error);
            this.showGameError('游戏激活失败，请重试');
        }
    }
    
    // 初始化蛇身位置（屏幕正中间）
    initSnake() {
        this.snake = [
            { x: 960, y: 540 },   // 头部（1920×1080px画布正中心）
            { x: 930, y: 540 },   // 第二节（左移30px）
            { x: 900, y: 540 }    // 第三节（再左移30px）
        ];
        console.log('蛇身初始位置：(960,540)');
    }
    
    // 检查美食地图资源加载
    checkGourmetMapAssets() {
        try {
            // 美食地图资源检测（简化版本，直接返回true）
            console.log('🍽️ 美食地图资源检测通过');
            return true;
        } catch (error) {
            console.error('美食地图资源检测失败:', error);
            return false;
        }
    }
    
    // 验证美食地图配置
    validateGourmetMapConfig() {
        try {
            console.log('🍽️ 验证美食地图配置...');
            
            // 检查地图配置
            const mapConfig = this.mapConfigs.gourmet;
            if (!mapConfig) {
                throw new Error('美食地图配置不存在');
            }
            
            // 检查食物配置
            for (const foodType of mapConfig.foodTypes) {
                if (!this.foodConfigs[foodType]) {
                    console.warn(`美食地图食物配置缺失: ${foodType}`);
                    // 添加默认配置
                    this.foodConfigs[foodType] = {
                        size: 2, points: 20, growth: 2, spawnRate: 0.1, 
                        color: '#FF6B6B', emoji: '🍽️'
                    };
                }
            }
            
            // 检查负面物品配置
            for (const negativeType of mapConfig.negativeTypes) {
                if (!this.negativeConfigs[negativeType]) {
                    console.warn(`美食地图负面物品配置缺失: ${negativeType}`);
                    // 添加默认配置
                    this.negativeConfigs[negativeType] = {
                        size: 1, points: -10, shrink: 2, spawnRate: 0.5, 
                        color: '#8B4513', emoji: '💩', effect: 'slow'
                    };
                }
            }
            
            console.log('✅ 美食地图配置验证完成');
            
        } catch (error) {
            console.error('美食地图配置验证失败:', error);
            // 不抛出错误，继续游戏
        }
    }
    
    // 修复美食地图错误
    fixGourmetMapError() {
        try {
            console.log('🍽️ 开始修复美食地图错误...');
            
            // 重试保护：冷却中或超出次数则停止
            const now = Date.now();
            if (this.gourmetRecovery.cooling) {
                console.warn('⚠️ 美食地图处于冷却中，跳过本次修复');
                return;
            }
            if (this.gourmetRecovery.retryCount >= this.gourmetRecovery.maxRetries) {
                console.error('❌ 美食地图修复已达最大重试次数，停止重启');
                this.showGameError('美食地图出现故障，请返回主页重试');
                return;
            }
            this.gourmetRecovery.retryCount++;
            this.gourmetRecovery.lastAttempt = now;
            this.gourmetRecovery.cooling = true;
            setTimeout(() => { this.gourmetRecovery.cooling = false; }, this.gourmetRecovery.cooldownMs);
            
            // 重新初始化美食地图配置
            this.validateGourmetMapConfig();
            
            // 重置游戏状态
            this.gameState = 'ready';
            this.isMoving = false;
            
            // 重新初始化蛇身
            this.initSnake();
            
            // 清空所有数组
            this.foods = [];
            this.negativeItems = [];
            this.obstacles = [];
            this.speedZones = [];
            this.particles = [];
            this.effects = [];

            // 清理所有定时器，防止叠加
            this.clearAllTimers();
            
            // 重新初始化环境元素
            this.initInteractiveElements();
            
            console.log('✅ 美食地图错误修复完成');
            
            // 显示修复成功提示
            this.showToast('美食地图已修复，重新启动中...');
            
            // 延迟重新启动
            setTimeout(() => {
                // 启动前复位时间/计数器
                this.timeLeft = 90;
                this.foodCount = 0;
                // 再次清理，确保干净
                this.clearAllTimers();
                this.activateGame();
            }, 2000);
            
        } catch (error) {
            console.error('美食地图错误修复失败:', error);
            this.showGameError('美食地图修复失败，请重新开始');
        }
    }
    
    // 显示提示信息
    showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'pixel-toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 8px;
            font-family: 'Press Start 2P', monospace;
            font-size: 12px;
            z-index: 1000;
            border: 2px solid #fff;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 2000);
    }
    
    // 初始化环境互动元素
    initInteractiveElements() {
        this.obstacles = [];
        this.teleportGates = [];
        this.speedZones = [];
        
        // 根据地图类型初始化不同元素
        if (this.currentMap === 'main' || this.currentMap === 'gourmet') {
            this.startObstacleGeneration();
        }
        if (this.currentMap === 'fruit') {
            this.startTeleportGateGeneration();
        }
        if (this.currentMap === 'gourmet') {
            this.startSpeedZoneGeneration();
            console.log('🍽️ 美食地图减速带生成已启动');
        }
    }
    
    // 开始减速带生成
    startSpeedZoneGeneration() {
        const generateSpeedZone = () => {
            if (this.speedZones.length < 2) {
                this.spawnSpeedZone();
            }
            setTimeout(generateSpeedZone, 20000); // 每20秒生成
        };
        
        setTimeout(generateSpeedZone, 5000); // 5秒后开始生成
    }
    
    // 生成减速带
    spawnSpeedZone() {
        const position = this.generateSpeedZonePosition();
        if (!position) return;
        
        const speedZone = {
            x: position.x,
            y: position.y,
            spawnTime: Date.now(),
            duration: 40000, // 40秒持续时间
            fadeStart: Date.now() + 35000 // 35秒后开始淡出
        };
        
        this.speedZones.push(speedZone);
        console.log(`生成减速带 at (${position.x}, ${position.y})`);
    }
    
    // 生成减速带位置
    generateSpeedZonePosition() {
        const maxAttempts = 20;
        const centerX = 960;
        const centerY = 540;
        const minDistance = 400; // 距中心≥400px
        
        for (let i = 0; i < maxAttempts; i++) {
            let x, y;
            
            // 边缘区域生成
            if (Math.random() < 0.5) {
                // 左侧边缘
                x = 50 + Math.random() * 200;
            } else {
                // 右侧边缘
                x = 1670 + Math.random() * 200;
            }
            
            if (Math.random() < 0.5) {
                // 上侧边缘
                y = 50 + Math.random() * 200;
            } else {
                // 下侧边缘
                y = 830 + Math.random() * 200;
            }
            
            // 确保在安全区域内
            x = Math.max(50, Math.min(1870, x));
            y = Math.max(50, Math.min(1030, y));
            
            // 检查与现有减速带距离
            let validPosition = true;
            for (const zone of this.speedZones) {
                const distance = Math.sqrt((x - zone.x) ** 2 + (y - zone.y) ** 2);
                if (distance < 300) {
                    validPosition = false;
                    break;
                }
            }
            
            if (validPosition) {
                return { x, y };
            }
        }
        
        return null;
    }
    
    // 检查减速带碰撞
    checkSpeedZoneCollision() {
        const head = this.snake[0];
        if (!head) return;
        
        for (let i = this.speedZones.length - 1; i >= 0; i--) {
            const zone = this.speedZones[i];
            if (!zone || typeof zone.x !== 'number' || typeof zone.y !== 'number') continue;
            
            // 检查是否超时
            if (Date.now() - zone.spawnTime > zone.duration) {
                console.log('减速带超时消失');
                this.speedZones.splice(i, 1);
                continue;
            }
            
            // 检查是否在减速带内（50x50px区域）
            const inZone = head.x >= zone.x && head.x <= zone.x + 50 && 
                          head.y >= zone.y && head.y <= zone.y + 50;
            
            if (inZone) {
                if (!zone.active) {
                    this.activateSpeedZone(zone);
                }
            } else {
                if (zone.active) {
                    this.deactivateSpeedZone(zone);
                }
            }
        }
    }
    
    // 激活减速带
    activateSpeedZone(zone) {
        zone.active = true;
        zone.enterTime = Date.now();
        this.statusEffects.slow = 3000; // 3秒减速效果
        console.log('🐌 进入减速带！移动速度降低到30%');
        
        // 添加减速特效
        this.addEffect('slow', zone.x + 25, zone.y + 25);
    }
    
    // 停用减速带
    deactivateSpeedZone(zone) {
        zone.active = false;
        zone.exitTime = Date.now();
        console.log('🚀 离开减速带！速度正在恢复...');
        
        // 添加恢复特效
        this.addEffect('speedRecovery', zone.x + 25, zone.y + 25);
    }
    
    // 更新减速带状态
    updateSpeedZones() {
        this.speedZones.forEach(zone => {
            if (zone.active && zone.exitTime) {
                // 线性恢复速度
                const timeSinceExit = Date.now() - zone.exitTime;
                if (timeSinceExit < 3000) {
                    const recoveryProgress = timeSinceExit / 3000;
                    this.statusEffects.slow = Math.max(0, 3000 * (1 - recoveryProgress));
                } else {
                    this.statusEffects.slow = 0;
                }
            }
        });
    }
    
    // 开始障碍物生成
    startObstacleGeneration() {
        const generateObstacle = () => {
            if (this.obstacles.length < 3) {
                this.spawnObstacle();
            }
            setTimeout(generateObstacle, 30000); // 每30秒生成
        };
        
        setTimeout(generateObstacle, 10000); // 10秒后开始生成
    }
    
    // 开始传送门生成
    startTeleportGateGeneration() {
        const generateGates = () => {
            if (this.teleportGates.length === 0) {
                this.spawnTeleportGates();
            }
            setTimeout(generateGates, 60000); // 60秒后重新生成
        };
        
        setTimeout(generateGates, 10000); // 10秒后开始生成
    }
    
    // 生成传送门对（强制配对生成）
    spawnTeleportGates() {
        console.log('🚪 开始生成传送门对...');
        
        const pairId = Date.now(); // 唯一配对ID
        
        // 强制生成A门（左上区域）
        const portalA = {
            id: `A-${pairId}`,
            pairId: pairId,
            type: 'A',
            x: Math.floor(Math.random() * 600) + 100, // x∈[100,700]
            y: Math.floor(Math.random() * 300) + 100, // y∈[100,400]
            active: true,
            rotation: 0
        };
        
        // 强制生成B门（右下区域，与A门距离≥800px）
        const portalB = {
            id: `B-${pairId}`,
            pairId: pairId,
            type: 'B',
            x: Math.floor(Math.random() * 600) + 1200, // x∈[1200,1800]
            y: Math.floor(Math.random() * 300) + 600,  // y∈[600,900]
            active: true,
            rotation: 0
        };
        
        // 验证距离
        const distance = Math.sqrt((portalA.x - portalB.x) ** 2 + (portalA.y - portalB.y) ** 2);
        if (distance < 800) {
            console.warn('传送门距离过近，重新生成');
            setTimeout(() => this.spawnTeleportGates(), 1000);
            return;
        }
        
        const gatePair = {
            pairId: pairId,
            gate1: portalA,
            gate2: portalB,
            spawnTime: Date.now(),
            duration: 60000 // 60秒持续时间
        };
        
        this.teleportGates.push(gatePair);
        console.log(`✅ 传送门配对${pairId}生成：A(${portalA.x},${portalA.y})→B(${portalB.x},${portalB.y}) 距离:${Math.floor(distance)}px`);
    }
    
    // 生成传送门位置
    generateTeleportGatePosition() {
        const maxAttempts = 20;
        
        for (let i = 0; i < maxAttempts; i++) {
            let x, y;
            
            // 对角线区域分布
            if (Math.random() < 0.5) {
                // 左上区域
                x = 50 + Math.random() * 400;
                y = 50 + Math.random() * 300;
            } else {
                // 右下区域
                x = 1470 + Math.random() * 400;
                y = 780 + Math.random() * 300;
            }
            
            // 确保在安全区域内
            x = Math.max(50, Math.min(1870, x));
            y = Math.max(50, Math.min(1030, y));
            
            return { x, y };
        }
        
        return null;
    }
    
    // 检查传送门碰撞（帧内轨迹检测）
    checkTeleportCollision() {
        const head = this.getSnakeHeadCanvasPos();
        const prevHead = this.getPreviousHeadPos();
        
        for (let i = this.teleportGates.length - 1; i >= 0; i--) {
            const gatePair = this.teleportGates[i];
            
            // 检查是否超时
            if (Date.now() - gatePair.spawnTime > gatePair.duration) {
                console.log(`传送门配对${gatePair.pairId}超时消失`);
                this.teleportGates.splice(i, 1);
                continue;
            }
            
            // 检查进入A门（帧内轨迹检测）
            if (this.checkPortalTrajectory(prevHead, head, gatePair.gate1)) {
                console.log(`🐍 蛇头进入A门，配对ID: ${gatePair.pairId}`);
                this.triggerTeleport(gatePair.gate1, gatePair.gate2);
                break;
            }
            
            // 检查进入B门（帧内轨迹检测）
            if (this.checkPortalTrajectory(prevHead, head, gatePair.gate2)) {
                console.log(`🐍 蛇头进入B门，配对ID: ${gatePair.pairId}`);
                this.triggerTeleport(gatePair.gate2, gatePair.gate1);
                break;
            }
        }
    }
    
    // 获取蛇头在画布内的准确坐标
    getSnakeHeadCanvasPos() {
        const head = this.snake[0];
        if (!head) return { x: 0, y: 0 };
        
        // 确保坐标基于画布参考系
        return {
            x: head.x,
            y: head.y
        };
    }
    
    // 获取上一帧蛇头位置
    getPreviousHeadPos() {
        const head = this.snake[0];
        if (!head || !this.lastDirection) return head;
        
        // 根据移动方向计算上一帧位置
        return {
            x: head.x - this.lastDirection.x * 30,
            y: head.y - this.lastDirection.y * 30
        };
    }
    
    // 检查传送门轨迹碰撞（帧内检测）
    checkPortalTrajectory(prevPos, currentPos, portal) {
        if (!portal || !portal.active) return false;
        
        // 传送门区域：30x30px，中心在portal.x+15, portal.y+15
        const portalMinX = portal.x;
        const portalMaxX = portal.x + 30;
        const portalMinY = portal.y;
        const portalMaxY = portal.y + 30;
        
        // 检测是否从门外移动到门内
        const wasOutside = prevPos.x < portalMinX || prevPos.x > portalMaxX || 
                          prevPos.y < portalMinY || prevPos.y > portalMaxY;
        const isInside = currentPos.x >= portalMinX && currentPos.x <= portalMaxX && 
                        currentPos.y >= portalMinY && currentPos.y <= portalMaxY;
        
        return wasOutside && isInside;
    }
    
    // 检查蛇头是否在传送门内（像素级包含）
    isHeadInPortal(head, portal) {
        if (!portal || !portal.active || !head) return false;
        // 使用中心点距离判定（更稳健）
        const centerX = portal.x + 15;
        const centerY = portal.y + 15;
        const dx = head.x - centerX;
        const dy = head.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= 18; // 半径18px
    }
    
    // 触发传送（强化配对查找和坐标同步）
    triggerTeleport(enteredPortal, pairedPortal) {
        console.log(`🚪 触发传送: ${enteredPortal.id} -> ${pairedPortal.id}`);
        
        // 冷却，防止瞬时二次触发
        const now = Date.now();
        if (this.teleportCooldownUntil && now < this.teleportCooldownUntil) {
            console.log('传送冷却中，跳过');
            return;
        }
        this.teleportCooldownUntil = now + 500; // 500ms冷却
        
        // 强化配对查找容错
        if (!pairedPortal || !pairedPortal.active) {
            console.error(`❌ 传送门配对失败，重新查找配对门`);
            // 尝试重新查找配对门
            const gatePair = this.teleportGates.find(pair => 
                pair.gate1.pairId === enteredPortal.pairId || 
                pair.gate2.pairId === enteredPortal.pairId
            );
            
            if (gatePair) {
                const targetPortal = gatePair.gate1.id === enteredPortal.id ? gatePair.gate2 : gatePair.gate1;
                if (targetPortal && targetPortal.active) {
                    console.log(`✅ 重新找到配对门: ${targetPortal.id}`);
                    this.executeTeleport(enteredPortal, targetPortal);
                } else {
                    console.error('❌ 配对门已失效，重新生成传送门');
                    this.teleportGates = this.teleportGates.filter(pair => pair.pairId !== enteredPortal.pairId);
                    setTimeout(() => this.spawnTeleportGates(), 2000);
                }
            } else {
                console.error('❌ 未找到传送门配对，终止传送');
            }
            return;
        }
        
        this.executeTeleport(enteredPortal, pairedPortal);
    }
    
    // 执行传送（核心传送逻辑）
    executeTeleport(enteredPortal, targetPortal) {
        console.log(`🚀 执行传送: ${enteredPortal.id} -> ${targetPortal.id}`);
        
        // 传送特效
        this.addTeleportEffect(enteredPortal, targetPortal);
        
        // 强制更新蛇头坐标至目标门中心
        this.snake[0].x = targetPortal.x + 15;
        this.snake[0].y = targetPortal.y + 15;
        
        // 蛇身延迟传送（每节间隔0.1秒，避免重叠）
        for (let i = 1; i < this.snake.length; i++) {
            const delay = i * 100; // 第i节延迟i×100ms
            setTimeout(() => {
                if (this.snake[i]) { // 确保蛇身节存在
                    this.snake[i].x = targetPortal.x + 15;
                    this.snake[i].y = targetPortal.y + 15;
                }
            }, delay);
        }
        
        // 播放传送音效
        this.playSound('teleport');
        
        // 屏幕闪烁特效
        this.playTeleportFlash();
        
        // 更新每日任务进度
        if (window.dailyTaskManager) {
            try {
                window.dailyTaskManager.onTeleportUsed();
                const panel = document.getElementById('dailyTaskPanel');
                if (panel && panel.classList.contains('active')) {
                    window.dailyTaskManager.updateTaskDisplay();
                }
            } catch (e) {
                console.warn('更新任务进度失败（传送门）:', e);
            }
        }
        
        console.log(`✅ 传送完成: ${enteredPortal.id} -> ${targetPortal.id} 蛇头位置:(${this.snake[0].x},${this.snake[0].y})`);
    }
    
    // 传送屏幕闪烁特效
    playTeleportFlash() {
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(156, 39, 176, 0.3);
            pointer-events: none;
            z-index: 10000;
            animation: teleportFlash 0.3s ease-out;
        `;
        
        // 添加CSS动画
        if (!document.getElementById('teleportFlashStyle')) {
            const style = document.createElement('style');
            style.id = 'teleportFlashStyle';
            style.textContent = `
                @keyframes teleportFlash {
                    0% { opacity: 0; }
                    50% { opacity: 1; }
                    100% { opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(flash);
        setTimeout(() => {
            if (flash.parentNode) {
                flash.parentNode.removeChild(flash);
            }
        }, 300);
    }
    
    // 传送特效
    addTeleportEffect(fromGate, toGate) {
        // A门吸入特效
        for (let i = 0; i < 15; i++) {
            this.addParticle(
                fromGate.x + Math.random() * 30,
                fromGate.y + Math.random() * 30,
                '#6A1B9A',
                'teleport_in'
            );
        }
        
        // B门喷出特效
        for (let i = 0; i < 15; i++) {
            this.addParticle(
                toGate.x + Math.random() * 30,
                toGate.y + Math.random() * 30,
                '#BA68C8',
                'teleport_out'
            );
        }
    }
    
    // 生成障碍物
    spawnObstacle() {
        const position = this.generateObstaclePosition();
        if (!position) return;
        
        const obstacle = {
            x: position.x,
            y: position.y,
            type: this.currentMap === 'main' ? 'bread_block' : 'cake_block',
            hits: 0,
            maxHits: 3,
            spawnTime: Date.now()
        };
        
        this.obstacles.push(obstacle);
        console.log(`生成障碍物: ${obstacle.type} at (${position.x}, ${position.y})`);
    }
    
    // 生成障碍物位置
    generateObstaclePosition() {
        const maxAttempts = 20;
        const centerX = 960;
        const centerY = 540;
        const avoidRadius = 150; // 避开中心300×300px范围
        
        for (let i = 0; i < maxAttempts; i++) {
            let x, y;
            
            // 避开中心区域
            if (Math.random() < 0.5) {
                x = Math.random() * (centerX - avoidRadius);
            } else {
                x = centerX + avoidRadius + Math.random() * (1920 - centerX - avoidRadius);
            }
            
            if (Math.random() < 0.5) {
                y = Math.random() * (centerY - avoidRadius);
            } else {
                y = centerY + avoidRadius + Math.random() * (1080 - centerY - avoidRadius);
            }
            
            // 确保在安全区域内
            x = Math.max(50, Math.min(1870, x));
            y = Math.max(50, Math.min(1030, y));
            
            // 检查与现有障碍物距离
            let validPosition = true;
            for (const obstacle of this.obstacles) {
                const distance = Math.sqrt((x - obstacle.x) ** 2 + (y - obstacle.y) ** 2);
                if (distance < 200) {
                    validPosition = false;
                    break;
                }
            }
            
            if (validPosition) {
                return { x, y };
            }
        }
        
        return null;
    }
    
    // 检查障碍物碰撞
    checkObstacleCollision() {
        const head = this.snake[0];
        if (!head) return;
        
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            if (!obstacle || typeof obstacle.x !== 'number' || typeof obstacle.y !== 'number') continue;
            const distance = Math.sqrt((head.x - obstacle.x) ** 2 + (head.y - obstacle.y) ** 2);
            
            if (distance < 60) { // 碰撞检测
                obstacle.hits = (obstacle.hits || 0) + 1;
                this.triggerObstacleHit(obstacle);
                
                if (obstacle.hits >= (obstacle.maxHits || 3)) {
                    this.destroyObstacle(obstacle, i);
                }
            }
        }
    }
    
    // 障碍物被撞击效果
    triggerObstacleHit(obstacle) {
        // 视觉反馈：边缘闪烁
        obstacle.flashTime = Date.now();
        console.log(`障碍物被撞击: ${obstacle.type}, 撞击次数: ${obstacle.hits}/${obstacle.maxHits}`);
    }
    
    // 销毁障碍物
    destroyObstacle(obstacle, index) {
        // 像素化消散效果
        this.addObstacleDestroyEffect(obstacle);
        
        // 生成中型食物
        const food = {
            x: obstacle.x,
            y: obstacle.y,
            type: 'sandwich', // 中型食物
            spawnTime: Date.now()
        };
        
        this.foods.push(food);
        this.foodPool.push(food);
        
        // 移除障碍物
        this.obstacles.splice(index, 1);
        
        console.log(`障碍物被摧毁: ${obstacle.type}, 掉落食物`);
    }
    
    // 障碍物摧毁特效
    addObstacleDestroyEffect(obstacle) {
        // 生成粒子效果
        for (let i = 0; i < 20; i++) {
            this.addParticle(
                obstacle.x + Math.random() * 100,
                obstacle.y + Math.random() * 100,
                obstacle.type === 'bread_block' ? '#DEB887' : '#FFF8DC',
                'obstacle_destroy'
            );
        }
    }
    
    // 检查新手引导状态
    checkTutorialState() {
        // 检查是否已显示过引导
        const tutorialData = localStorage.getItem('snakeTutorial');
        if (tutorialData) {
            this.tutorialState = JSON.parse(tutorialData);
        }
        
        // 首次启动显示操作引导
        if (this.tutorialState.isNewPlayer && !this.tutorialState.hasShownControls) {
            setTimeout(() => this.showControlsTutorial(), 3000);
        }
    }
    
    // 开始新手引导序列
    startNewPlayerTutorialSequence() {
        console.log('🎓 开始新手引导序列');
        
        // 显示操作引导
        setTimeout(() => this.showControlsTutorial(), 1000);
    }
    
    // 显示操作方式引导
    showControlsTutorial() {
        const tutorial = document.createElement('div');
        tutorial.className = 'tutorial-overlay active';
        tutorial.innerHTML = `
            <div class="tutorial-content">
                <div class="tutorial-step active">
                    <h3>🎮 控制方式</h3>
                    <p>按WASD或方向键控制贪吃蛇移动</p>
                    <div class="tutorial-demo">
                        <div class="key-demo">W A S D</div>
                        <div class="key-demo">↑ ← ↓ →</div>
                    </div>
                    <button class="tutorial-next" id="tutorial-controls-btn">知道了</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(tutorial);
        
        // 绑定点击事件
        const btn = document.getElementById('tutorial-controls-btn');
        if (btn) {
            btn.addEventListener('click', () => {
                this.closeTutorial('controls');
            });
        }
        
        this.tutorialState.hasShownControls = true;
        this.saveTutorialState();
    }
    
    // 显示增益食物引导
    showBuffTutorial() {
        const tutorial = document.createElement('div');
        tutorial.className = 'tutorial-overlay active';
        tutorial.innerHTML = `
            <div class="tutorial-content">
                <div class="tutorial-step active">
                    <h3>✨ 增益食物</h3>
                    <p>收集增益食物获得临时能力！</p>
                    <div class="buff-demo">
                        <div class="buff-item" style="color: #FFD700;">⚡ 闪电靴 - 移动速度+30% (7秒)</div>
                        <div class="buff-item" style="color: #FFD700;">🛡️ 护盾 - 免疫1次负面物品 (7秒)</div>
                        <div class="buff-item" style="color: #00FF00;">👻 穿透 - 可穿墙7秒</div>
                        <div class="buff-item" style="color: #FF69B4;">👥 分身 - 生成虚影跟随 (7秒)</div>
                    </div>
                    <button class="tutorial-next" id="tutorial-buff-btn">知道了</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(tutorial);
        
        // 绑定点击事件
        const btn = document.getElementById('tutorial-buff-btn');
        if (btn) {
            btn.addEventListener('click', () => {
                this.closeTutorial('buff');
            });
        }
        
        this.tutorialState.hasShownBuffGuide = true;
        this.saveTutorialState();
    }
    
    // 显示负面食物引导
    showNegativeTutorial() {
        const tutorial = document.createElement('div');
        tutorial.className = 'tutorial-overlay active';
        tutorial.innerHTML = `
            <div class="tutorial-content">
                <div class="tutorial-step active">
                    <h3>⚠️ 负面食物</h3>
                    <p>避开负面食物，它们会带来不良效果！</p>
                    <div class="negative-demo">
                        <div class="negative-item" style="color: #8B4513;">💩 粑粑 - 减速效果 (7秒)</div>
                        <div class="negative-item" style="color: #2E7D32;">🍎 腐烂水果 - 无法增长 (7秒)</div>
                        <div class="negative-item" style="color: #DC143C;">💣 炸弹 - 眩晕+缩短身体 (7秒)</div>
                    </div>
                    <p class="tip">💡 获得护盾后可以安全吃掉负面食物！效果持续7秒，无法连续叠加</p>
                    <button class="tutorial-next" id="tutorial-negative-btn">知道了</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(tutorial);
        
        // 绑定点击事件
        const btn = document.getElementById('tutorial-negative-btn');
        if (btn) {
            btn.addEventListener('click', () => {
                this.closeTutorial('negative');
            });
        }
        
        this.tutorialState.hasShownNegativeGuide = true;
        this.saveTutorialState();
    }
    
    // 显示食物引导（首次吃到食物时触发）
    showFoodTutorial() {
        if (this.tutorialState.hasShownFoodGuide) return;
        
        const tutorial = document.createElement('div');
        tutorial.className = 'tutorial-overlay active';
        tutorial.innerHTML = `
            <div class="tutorial-content">
                <div class="tutorial-step active">
                    <h3>🍎 食物与风险</h3>
                    <p>收集食物获得分数，避开负面物品！</p>
                    <div class="food-demo">
                        <div class="food-item" style="color: #4CAF50;">🍓 +10分</div>
                        <div class="food-item" style="color: #FFC107;">🍔 +20分</div>
                        <div class="food-item" style="color: #F44336;">💣 -30分</div>
                        <div class="food-item" style="color: #8B4513;">💩 -10分</div>
                    </div>
                    <button class="tutorial-next" onclick="window.game.closeTutorial('food')">知道了</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(tutorial);
        this.tutorialState.hasShownFoodGuide = true;
        this.saveTutorialState();
    }

    // 美食地图资源预检（简化版：允许运行期重试与降级）
    precheckGourmetAssets() {
        try {
            const cfg = this.assetStatus.gourmet;
            const now = Date.now();
            if (now - cfg.lastCheck < 500) return true; // 限流
            cfg.lastCheck = now;
            
            // 这里假设外部audio/image管理器可查询资源状态，若无则总是通过
            if (!window.assets) return true;
            const missing = cfg.required.filter(key => !(window.assets[key] && window.assets[key].loaded));
            if (missing.length === 0) return true;
            
            console.warn('美食地图缺失资源:', missing.join(','));
            if (cfg.retryLeft > 0) {
                cfg.retryLeft--;
                // 触发重载（若提供）
                missing.forEach(key => {
                    try { window.assets[key]?.reload && window.assets[key].reload(); } catch(e) {}
                });
            }
            return false;
        } catch (e) {
            console.warn('资源预检失败（忽略并继续）:', e);
            return true;
        }
    }

    // 启用练习模式（由控制器调用）
    enablePracticeMode() {
        this.practiceMode = true;
        // 重置新手引导标记，进入分阶段教学
        this.tutorialState.isNewPlayer = true;
        this.tutorialState.hasShownControls = false;
        this.tutorialState.hasShownFoodGuide = false;
        this.tutorialState.hasShownBuffGuide = false;
        this.tutorialState.hasShownNegativeGuide = false;
        this.tutorialState.allGuidesCompleted = false;
    }
    
    // 关闭引导
    closeTutorial(type) {
        const tutorial = document.querySelector('.tutorial-overlay');
        if (tutorial) {
            tutorial.remove();
        }
        
        if (type === 'controls') {
            this.tutorialState.hasShownControls = true;
            // 显示增益食物引导
            setTimeout(() => this.showBuffTutorial(), 500);
        } else if (type === 'buff') {
            this.tutorialState.hasShownBuffGuide = true;
            // 显示负面食物引导
            setTimeout(() => this.showNegativeTutorial(), 500);
        } else if (type === 'negative') {
            this.tutorialState.hasShownNegativeGuide = true;
            // 所有引导完成，开始游戏
            this.tutorialState.allGuidesCompleted = true;
            this.tutorialState.isNewPlayer = false;
            this.saveTutorialState();
            this.startGameAfterTutorial();
        } else if (type === 'food') {
            this.tutorialState.hasShownFoodGuide = true;
        }
        
        this.saveTutorialState();
    }
    
    // 引导完成后开始游戏
    startGameAfterTutorial() {
        console.log('🎓 新手引导完成，开始游戏倒计时');
        this.showCountdown();
        // 3秒后开始游戏
        setTimeout(() => {
            this.activateGame();
        }, 3000);
    }
    
    // 保存引导状态
    saveTutorialState() {
        localStorage.setItem('snakeTutorial', JSON.stringify(this.tutorialState));
    }
    
    // 绘制预测轨迹线
    drawTrajectoryLine() {
        if (!this.assistSettings.showTrajectory) return;
        
        const head = this.snake[0];
        const direction = this.direction;
        const speed = this.moveSpeed;
        
        // 计算未来2秒的路径
        const steps = 60; // 2秒 * 30fps
        const stepSize = speed;
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        
        let currentX = head.x;
        let currentY = head.y;
        
        for (let i = 0; i < steps; i++) {
            currentX += direction.x * stepSize;
            currentY += direction.y * stepSize;
            
            // 边界检查
            if (currentX < 50 || currentX > 1870 || currentY < 50 || currentY > 1030) {
                break;
            }
            
            if (i === 0) {
                this.ctx.moveTo(currentX, currentY);
            } else {
                this.ctx.lineTo(currentX, currentY);
            }
        }
        
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    // 绘制方向箭头
    drawDirectionArrow() {
        if (!this.assistSettings.showArrow) return;
        
        const head = this.snake[0];
        const direction = this.direction;
        
        if (direction.x === 0 && direction.y === 0) return;
        
        const arrowX = head.x + direction.x * 40;
        const arrowY = head.y + direction.y * 40;
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.font = '20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('→', arrowX, arrowY);
    }
    
    // 更新键盘灵敏度
    updateKeyboardSensitivity(sensitivity) {
        this.assistSettings.keyboardSensitivity = sensitivity;
        
        // 根据灵敏度调整转向延迟
        let delay;
        if (sensitivity < 33) {
            delay = 100; // 低灵敏度
        } else if (sensitivity < 66) {
            delay = 50; // 中灵敏度
        } else {
            delay = 30; // 高灵敏度
        }
        
        // 更新移动速度
        this.speed = 150 + (100 - sensitivity); // 灵敏度越高，速度越快
    }
    
    // 清理所有定时器
    clearAllTimers() {
        if (this.gameTimer) clearInterval(this.gameTimer);
        if (this.moveTimer) clearInterval(this.moveTimer);
        if (this.foodSpawnTimer) clearTimeout(this.foodSpawnTimer);
        if (this.foodTimer) clearInterval(this.foodTimer);
        if (this.negativeSpawnTimer) clearTimeout(this.negativeSpawnTimer);
        if (this.timeTimer) clearInterval(this.timeTimer);
        if (this.countdownTimer) clearTimeout(this.countdownTimer);
    }
    
    // 初始化食物生成系统
    initFoodGenerationSystem() {
        try {
            console.log('🍎 初始化食物生成系统...');
            
            // 重置食物生成控制变量
            this.foodSpawnEnabled = false;
            this.foodPool = [];
            this.foodGenerationStats = {
                totalAttempts: 0,
                successfulGenerations: 0,
                failedGenerations: 0,
                lastGenerationTime: 0,
                recentAttempts: []
            };
            
            // 清空现有食物
            this.foods = [];
            
            console.log('✅ 食物生成系统初始化完成');
            
        } catch (error) {
            console.error('❌ 食物生成系统初始化失败:', error);
        }
    }
    
    // 启动食物生成定时器
    startFoodGenerationTimer() {
        try {
            console.log('⏰ 启动食物生成定时器...');
            
            // 清除旧定时器
            if (this.foodTimer) {
                clearInterval(this.foodTimer);
            }
            
            // 创建新定时器（2秒间隔）
            this.foodTimer = setInterval(() => {
                this.spawnFood();
            }, 2000);
            
            console.log('✅ 食物生成定时器已启动，间隔: 2000ms');
            
        } catch (error) {
            console.error('❌ 食物生成定时器启动失败:', error);
        }
    }
    
    // 显示游戏错误
    showGameError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #ff4444;
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 10000;
            text-align: center;
            box-shadow: 0 4px 20px rgba(0,0,0,0.5);
            font-family: Arial, sans-serif;
        `;
        
        errorDiv.innerHTML = `
            <h3>⚠️ 游戏错误</h3>
            <p>${message}</p>
            <button onclick="this.parentElement.remove(); location.reload();" 
                    style="background: white; color: #ff4444; border: none; padding: 10px 20px; border-radius: 5px; margin-top: 10px; cursor: pointer;">
                重新开始
            </button>
        `;
        
        document.body.appendChild(errorDiv);
    }
    
    showCountdown() {
        const countdown = document.getElementById('countdown');
        countdown.classList.add('active');
        
        let count = 3;
        const countdownNumber = document.getElementById('countdownNumber');
        
        const countdownInterval = setInterval(() => {
            countdownNumber.textContent = count;
            countdownNumber.style.animation = 'none';
            setTimeout(() => {
                countdownNumber.style.animation = 'countdownPulse 1s ease-in-out';
            }, 10);
            
            count--;
            
            if (count < 0) {
                clearInterval(countdownInterval);
                countdown.classList.remove('active');
            }
        }, 1000);
    }
    
    startGameLoop() {
        try {
            console.log('🎮 启动游戏主循环...');
            
            // 1. 初始化高精度计时系统
            this.initCountdownSystem();
            
            // 2. 重置速度倍数（防止新手引导后速度异常）
            this.speedMultiplier = 1;
            this.statusEffects.speedBoost = 0;
            this.statusEffects.slow = 0;
            
            // 3. 游戏主循环（带错误处理）
            this.gameTimer = setInterval(() => {
                try {
                    this.update();
                    this.render();
                    
                    // 检查兜底机制
                    this.checkEmergencyFallback();
                } catch (error) {
                    console.error('游戏循环错误:', error);
                    console.error('错误详情:', error.stack);
                    // 针对美食地图的特殊处理
                    if (this.currentMap === 'gourmet') {
                        console.log('🍽️ 美食地图循环错误，尝试修复...');
                        this.fixGourmetMapError();
                    } else {
                        this.showGameError('游戏出现临时故障，点击重试');
                        this.clearAllTimers();
                    }
                }
            }, 16); // 60 FPS
            
            // 4. 蛇移动（带错误处理）
            this.moveTimer = setInterval(() => {
                try {
                    this.moveSnake();
                } catch (error) {
                    console.error('蛇移动错误:', error);
                }
            }, this.speed / this.speedMultiplier);
            
            // 5. 初始化食物生成系统
            this.initFoodGeneration();
            
            console.log('✅ 游戏主循环启动完成');
            
        } catch (error) {
            console.error('❌ 游戏主循环启动失败:', error);
            this.showGameError('游戏启动失败，请重试');
        }
    }
    
    // 初始化高精度计时系统
    initCountdownSystem() {
        this.gameStartTime = Date.now();
        this.lastTimeUpdate = Date.now();
        
        this.timeTimer = setInterval(() => {
            try {
                const now = Date.now();
                const elapsed = Math.floor((now - this.gameStartTime) / 1000);
                this.timeLeft = Math.max(0, 90 - elapsed);
                
                this.updateTimerDisplay();
                
                // 检查计时异常
                if (now - this.lastTimeUpdate > 2000) {
                    console.warn('计时异常，重新校准');
                    this.calibrateTimer();
                }
                
                this.lastTimeUpdate = now;
                
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            } catch (error) {
                console.error('计时系统错误:', error);
                this.calibrateTimer();
            }
        }, 1000);
    }
    
    // 计时校准
    calibrateTimer() {
        const now = Date.now();
        const elapsed = Math.floor((now - this.gameStartTime) / 1000);
        this.timeLeft = Math.max(0, 90 - elapsed);
        this.lastTimeUpdate = now;
        console.log('计时已校准，剩余时间:', this.timeLeft);
    }
    
    // 初始化食物生成系统
    initFoodGeneration() {
        try {
            console.log('🍎 初始化食物生成系统...');
            console.log('当前游戏状态:', this.gameState);
            console.log('当前地图:', this.currentMap);
            console.log('地图配置:', this.mapConfigs[this.currentMap]);
            console.log('tileCount:', this.tileCount);
            
            // 清空现有食物
            this.foods = [];
            
            // 立即生成初始食物
            for (let i = 0; i < 3; i++) {
                console.log(`尝试生成第 ${i + 1} 个食物...`);
                const success = this.spawnFoodSafe();
                if (!success) {
                    console.error(`第 ${i + 1} 个食物生成失败`);
                }
            }
            
            console.log('当前食物数量:', this.foods.length);
            
            // 启动动态生成
            this.startDynamicFoodSpawn();
            
            console.log('✅ 食物生成系统初始化完成');
        } catch (error) {
            console.error('❌ 食物生成初始化失败:', error);
        }
    }
    
    update() {
        // 状态校验（防NaN/越界/数量爆炸）
        this.validateGameState();
        this.updateStatusEffects();
        this.updateParticles();
        this.updateEffects();
        this.updateSpeedZones();
    }

    // 关键状态校验与自愈
    validateGameState() {
        try {
            // 校验蛇头坐标
            const head = this.snake[0];
            if (!head || isNaN(head.x) || isNaN(head.y) || head.x < 0 || head.y < 0 || head.x > this.canvas.width || head.y > this.canvas.height) {
                console.error('蛇头坐标异常，重置至中心');
                this.snake[0] = { x: 960, y: 540 };
            }
            // 校验食物数量
            if (this.foods.length > 30) {
                console.warn('食物数量超限，截断');
                this.foods = this.foods.slice(0, 20);
            }
            // 校验互动元素数量上限
            if (this.obstacles.length > 3) this.obstacles = this.obstacles.slice(0, 3);
            if (this.speedZones.length > 2) this.speedZones = this.speedZones.slice(0, 2);
        } catch (e) {
            console.warn('状态校验失败（忽略）:', e);
        }
    }
    
    moveSnake() {
        // 检查游戏状态和移动状态
        if (this.gameState !== 'running' && this.gameState !== 'playing') {
            console.log('游戏未运行，跳过移动');
            return;
        }
        
        if (!this.isMoving) {
            console.log('移动状态未激活，跳过移动');
            return;
        }
        
        try {
            // 更新方向（双控制模式兼容）
            this.updateDirection();
            
            if (this.direction.x === 0 && this.direction.y === 0) {
                console.log('方向为零向量，跳过移动');
                return;
            }
            
            // 记录当前方向用于传送门轨迹检测
            this.lastDirection = { ...this.direction };
            
            // 计算新头部位置
            let head = { ...this.snake[0] };
            // 按方向向量移动（速度：每帧30px，受减速带影响）
            let actualMoveSpeed = this.moveSpeed;
            
            // 应用减速带效果
            if (this.statusEffects.slow > 0) {
                actualMoveSpeed *= 0.3; // 减速到30%
            }
            
            // 应用速度加成
            if (this.statusEffects.speedBoost > 0) {
                actualMoveSpeed *= 1.5; // 加速到150%
            }
            
            // 应用闪电靴效果
            if (this.activeBuffs.lightningBoots > 0) {
                actualMoveSpeed *= 1.3; // 额外加速30%
            }
            
            head.x += this.direction.x * actualMoveSpeed;
            head.y += this.direction.y * actualMoveSpeed;
            
            // 边界限制
            head = this.checkBoundary(head);
            
            console.log('🐍 蛇身移动:', {
                from: this.snake[0],
                to: head,
                direction: this.direction,
                snakeLength: this.snake.length,
                inputType: this.lastInputType
            });
            
            // 检查自身碰撞
            if (this.statusEffects.invincible <= 0) {
                for (let segment of this.snake) {
                    if (head.x === segment.x && head.y === segment.y) {
                        console.log('自身碰撞，游戏结束');
                        this.endGame();
                        return;
                    }
                }
            }
            
            // 添加新头部
            this.snake.unshift(head);
            
            // 检查食物碰撞
            let foodEaten = false;
            let foodIndex = -1;
            
            for (let i = 0; i < this.foods.length; i++) {
                const food = this.foods[i];
                // 使用范围检测而不是精确匹配（考虑30px蛇身大小）
                const distance = Math.sqrt((head.x - food.x) ** 2 + (head.y - food.y) ** 2);
                if (distance < 60) { // 60px碰撞检测范围，进一步提高敏感度
                    foodEaten = true;
                    foodIndex = i;
                    this.eatFood(food);
                    break;
                }
            }
            
            // 检查增益食物碰撞（优先检测增益食物）
            let buffHit = false;
            let buffIndex = -1;
            
            for (let i = 0; i < this.buffFoods.length; i++) {
                const buffFood = this.buffFoods[i];
                const distance = Math.sqrt((head.x - buffFood.x) ** 2 + (head.y - buffFood.y) ** 2);
                if (distance <= buffFood.size) {
                    buffHit = true;
                    buffIndex = i;
                    console.log(`🌟 蛇头碰撞增益食物: ${buffFood.type}`);
                    break;
                }
            }
            
            if (buffHit) {
                const buffFood = this.buffFoods[buffIndex];
                this.triggerBuffEffect(buffFood);
                this.buffFoods.splice(buffIndex, 1);
            }
            
            // 检查负面物品碰撞（护盾状态下跳过）
            let negativeHit = false;
            let negativeIndex = -1;
            
            console.log(`🔍 负面物品检测：护盾状态=${this.snake.isShielded}, 负面物品数量=${this.negativeItems.length}`);
            
            if (!this.snake.isShielded) { // 护盾状态下免疫负面物品
                for (let i = 0; i < this.negativeItems.length; i++) {
                    const negative = this.negativeItems[i];
                    
                    // 检测所有负面物品类型
                    if (!['poison', 'bomb', 'poop', 'rotten_fruit', 'hot_bun', 'moldy_cheese'].includes(negative.type)) continue;
                    
                    // 精准碰撞检测（放宽命中半径，提高命中稳定性）
                    const distance = Math.sqrt((head.x - negative.x) ** 2 + (head.y - negative.y) ** 2);
                    const baseSize = negative.size || 12;
                    const negativeSize = Math.max(baseSize, 18); // 至少18px命中半径
                    console.log(`🔍 检测负面物品${i}: 距离=${distance.toFixed(1)}, 阈值=${negativeSize}, 类型=${negative.type}`);
                    if (distance <= negativeSize) {
                        negativeHit = true;
                        negativeIndex = i;
                        console.log(`🐍 蛇头碰撞负面物品: ${negative.type}(${negative.originalType})`);
                        break;
                    }
                }
            } else {
                console.log('🛡️ 护盾保护中，免疫负面物品');
                // 护盾被消耗，移除护盾效果
                this.snake.isShielded = false;
                this.activeBuffs.shield = 0;
                console.log('🛡️ 护盾已被消耗');
            }
            
            if (negativeHit) {
                const negative = this.negativeItems[negativeIndex];
                this.triggerNegativeEffect(negative);
                this.negativeItems.splice(negativeIndex, 1);
            }
            
            // 检查障碍物碰撞
            this.checkObstacleCollision();
            
            // 检查传送门碰撞
            this.checkTeleportCollision();
            
            // 检查减速带碰撞
            this.checkSpeedZoneCollision();
            
            // 移除被吃掉的物品
            if (foodEaten) {
                this.foods.splice(foodIndex, 1);
            }
            if (negativeHit) {
                this.negativeItems.splice(negativeIndex, 1);
            }
            
            // 如果没有吃到食物，移除尾部
            if (!foodEaten && this.statusEffects.noGrowth <= 0) {
                this.snake.pop();
            }
            
            // 蛇身跟随动画优化
            this.updateSnakeBody();
            
            this.updateDisplay();
            
        } catch (error) {
            console.error('❌ 蛇身移动失败:', error);
        }
    }
    
    eatFood(food) {
        try {
            const config = this.foodConfigs[food.type];
            const points = config.points || 10; // 默认10分
            
            // 立即执行得分累加
            this.score += points;
            this.stats.foodsEaten++;
            
            console.log('🍎 吃到食物:', {
                type: food.type,
                points: points,
                totalScore: this.score,
                special: food.special
            });
            
            // 从食物池中移除
            const foodIndex = this.foodPool.findIndex(f => f.x === food.x && f.y === food.y);
            if (foodIndex !== -1) {
                this.foodPool.splice(foodIndex, 1);
            }
            
            // 从食物数组中移除
            const foodsIndex = this.foods.findIndex(f => f.x === food.x && f.y === food.y);
            if (foodsIndex !== -1) {
                this.foods.splice(foodsIndex, 1);
            }
            
            // 添加粒子效果
            this.addParticle(food.x, food.y, config.color, 'food');
            
            // 处理特殊效果
            if (food.special || config.special) {
                this.stats.specialFoodEaten++;
                this.addEffect('special', food.x, food.y);
                console.log('✨ 吃到特殊食物!');
            }
            
            if (config.timeBonus) {
                this.timeLeft += config.timeBonus;
                this.addEffect('timeBonus', food.x, food.y);
                console.log('⏰ 获得时间奖励:', config.timeBonus);
            }
            
            if (config.speedBoost) {
                this.statusEffects.speedBoost = config.speedBoost * 1000;
                this.addEffect('speedBoost', food.x, food.y);
                console.log('⚡ 获得速度加成!');
            }
            
            // 立即更新分数显示
            this.updateScoreDisplay();
            
            // 实时检测皮肤解锁
            this.checkRealTimeSkinUnlocks();
            
            // 首次吃到食物时显示食物引导
            if (this.tutorialState.isNewPlayer && !this.tutorialState.hasShownFoodGuide) {
                setTimeout(() => this.showFoodTutorial(), 1000);
            }
            
            // 更新每日任务进度
            if (window.dailyTaskManager) {
                window.dailyTaskManager.onFoodEaten(food.type);
            }
            
            // 同步食物状态
            this.syncFoodState();
            
            // 播放音效
            this.playSound('eat');
            
            // 分数闪烁效果
            this.flashScore();
            
            console.log('✅ 食物消费完成，剩余食物数量:', this.foodPool.length);
            
        } catch (error) {
            console.error('❌ 食物消费失败:', error);
        }
    }
    
    // 更新分数显示
    updateScoreDisplay() {
        const el1 = document.getElementById('score');
        const el2 = document.getElementById('currentScore');
        if (el1) el1.textContent = this.score;
        if (el2) el2.textContent = this.score;
    }
    
    hitNegativeItem(negative) {
        // 使用新的负面效果处理逻辑
        this.triggerNegativeEffect(negative);
    }
    
    // 触发负面效果（新的处理逻辑）
    triggerNegativeEffect(negative) {
        console.log(`💥 触发负面效果: ${negative.type}(${negative.originalType})`);
        
        const config = this.negativeConfigs[negative.originalType];
        
        // 检查冷却状态
        const cooldownKey = negative.type === 'poison' ? 'poison' : 
                           negative.type === 'bomb' ? 'bomb' : 'negative';
        
        if (this.effectCooldowns[cooldownKey] > 0) {
            console.log(`⏰ 负面效果冷却中，剩余 ${Math.ceil(this.effectCooldowns[cooldownKey] / 1000)} 秒`);
            this.showTopRightTip(`⏰ 负面效果冷却中`, 1500);
            return;
        }
        
        // 扣分
        this.score += config.points;
        this.stats.negativeItemsHit++;
        
        // 更新分数显示
        this.updateScoreDisplay();
        
        // 分数闪烁效果（变红）
        this.flashScoreDisplay('red');
        
        // 右上角提示
        const effectMsg = this.getEffectMessage(this.negativeConfigs[negative.originalType]?.effect || negative.type);
        this.showTopRightTip(`⚠️ 负面效果：${effectMsg}`);
        
        // 设置冷却时间（7秒效果 + 2秒冷却）
        this.effectCooldowns[cooldownKey] = 9000;
        
        // 特效与状态变化
        if (negative.type === 'poison') {
            this.applyPoisonEffect();
        } else if (negative.type === 'bomb') {
            this.applyBombEffect();
        } else {
            this.applyGenericNegativeEffect(negative);
        }
        
        // 添加粒子效果
        this.addParticle(negative.x, negative.y, config.color, 'negative');
        
        // 播放音效
        this.playSound('negative');
        
        // 更新每日任务进度
        if (window.dailyTaskManager) {
            window.dailyTaskManager.onNegativeItemAvoided();
        }
        
        console.log(`✅ 负面效果处理完成: ${negative.type}, 分数: ${this.score}`);
    }
    
    // 触发增益效果
    triggerBuffEffect(buffFood) {
        console.log(`🌟 触发增益效果: ${buffFood.type}`);
        
        const config = buffFood.config;
        
        // 检查冷却状态
        if (this.effectCooldowns[buffFood.type] > 0) {
            console.log(`⏰ ${config.name} 效果冷却中，剩余 ${Math.ceil(this.effectCooldowns[buffFood.type] / 1000)} 秒`);
            this.showTopRightTip(`⏰ ${config.name} 效果冷却中`, 1500);
            return;
        }
        
        // 应用增益效果
        this.activeBuffs[buffFood.type] = config.duration;
        
        // 设置冷却时间（效果结束后再冷却2秒）
        this.effectCooldowns[buffFood.type] = config.duration + 2000;
        
        // 根据增益类型应用具体效果
        switch (buffFood.type) {
            case 'lightningBoots':
                this.applyLightningBootsEffect();
                break;
            case 'shield':
                this.applyShieldEffect();
                break;
            case 'phase':
                this.applyPhaseEffect();
                break;
            case 'clone':
                this.applyCloneEffect();
                break;
        }
        
        // 添加粒子效果
        this.addParticle(buffFood.x, buffFood.y, config.color, 'buff');
        
        // 播放音效
        this.playSound('special');
        
        // 右上角提示
        this.showTopRightTip(`✨ 获得增益：${config.name} - ${config.description}`, 2000);
        
        console.log(`✅ 增益效果处理完成: ${buffFood.type}`);
    }
    
    // 闪电靴效果
    applyLightningBootsEffect() {
        console.log('⚡ 应用闪电靴效果');
        this.statusEffects.speedBoost = 7000; // 7秒加速
        this.snake.isLightning = true;
        
        // 7秒后恢复
        setTimeout(() => {
            this.snake.isLightning = false;
            this.statusEffects.speedBoost = 0;
            console.log('⚡ 闪电靴效果结束');
        }, 7000);
    }
    
    // 护盾效果
    applyShieldEffect() {
        console.log('🛡️ 应用护盾效果');
        this.snake.isShielded = true;
        
        // 7秒后恢复
        setTimeout(() => {
            this.snake.isShielded = false;
            console.log('🛡️ 护盾效果结束');
        }, 7000);
    }
    
    // 穿透效果
    applyPhaseEffect() {
        console.log('👻 应用穿透效果');
        this.snake.isPhasing = true;
        
        // 7秒后恢复
        setTimeout(() => {
            this.snake.isPhasing = false;
            console.log('👻 穿透效果结束');
        }, 7000);
    }
    
    // 分身效果
    applyCloneEffect() {
        console.log('👥 应用分身效果');
        this.snake.hasClone = true;
        
        // 7秒后恢复
        setTimeout(() => {
            this.snake.hasClone = false;
            console.log('👥 分身效果结束');
        }, 7000);
    }
    
    // 毒浆果效果
    applyPoisonEffect() {
        console.log('🍇 应用毒浆果效果');
        this.snake.isPoisoned = true;
        this.statusEffects.slow = 7000; // 7秒减速
        
        // 7秒后恢复
        setTimeout(() => {
            this.snake.isPoisoned = false;
            this.statusEffects.slow = 0;
            console.log('🍇 毒浆果效果结束');
        }, 7000);
    }
    
    // 炸弹效果
    applyBombEffect() {
        console.log('💣 应用炸弹效果');
        this.snake.isBombed = true;
        this.statusEffects.dizzy = 7000; // 7秒眩晕
        
        // 缩短蛇身（如果长度>3节）
        if (this.snake.length > 3) {
            this.snake.pop();
            this.snake.pop();
            console.log('💣 蛇身被炸短2节');
        }
        
        // 7秒后恢复
        setTimeout(() => {
            this.snake.isBombed = false;
            this.statusEffects.dizzy = 0;
            console.log('💣 炸弹效果结束');
        }, 7000);
    }
    
    // 通用负面效果
    applyGenericNegativeEffect(negative) {
        const config = this.negativeConfigs[negative.originalType];
        if (config.effect) {
            this.applyStatusEffect(config.effect, config.shrink);
        }
    }
    
    // 分数闪烁效果
    flashScoreDisplay(color) {
        const scoreElement = document.getElementById('currentScore');
        if (scoreElement) {
            scoreElement.style.color = color;
            scoreElement.style.animation = 'flash 0.5s ease-in-out';
            
            setTimeout(() => {
                scoreElement.style.color = '';
                scoreElement.style.animation = '';
            }, 500);
        }
    }
    
    // 在页面右上角显示简短提示（负面物品命中时）
    showTopRightTip(message, duration = 1200) {
        try {
            let tip = document.getElementById('negativeTip');
            if (!tip) {
                tip = document.createElement('div');
                tip.id = 'negativeTip';
                tip.style.cssText = [
                    'position:fixed',
                    'top:12px',
                    'right:12px',
                    'z-index:9999',
                    'max-width:320px',
                    'padding:8px 12px',
                    'background:rgba(0,0,0,0.6)',
                    'color:#fff',
                    'font-family: "Press Start 2P", "Comic Neue Pixel", monospace',
                    'font-size:16px',
                    'line-height:1.4',
                    'border:2px solid #FFD166',
                    'border-radius:6px',
                    'box-shadow:0 2px 8px rgba(0,0,0,0.25)',
                    'opacity:0',
                    'transition:opacity 150ms ease'
                ].join(';');
                document.body.appendChild(tip);
            }
            tip.textContent = message;
            // 立即显示
            requestAnimationFrame(() => { tip.style.opacity = '1'; });
            // 按时长隐藏
            clearTimeout(this.__tipTimer);
            this.__tipTimer = setTimeout(() => {
                tip.style.opacity = '0';
            }, duration);
        } catch (e) {
            console.warn('显示右上角提示失败:', e);
        }
    }
    
    applyStatusEffect(effect, shrink) {
        switch(effect) {
            case 'slow':
                this.statusEffects.slow = 3000;
                break;
            case 'dizzy':
                this.statusEffects.dizzy = 2000;
                break;
            case 'invincible':
                this.statusEffects.invincible = 5000;
                break;
            case 'noGrowth':
                this.statusEffects.noGrowth = 10000;
                break;
            case 'straight':
                // 直线移动效果
                break;
            case 'removeTime':
                // 移除时间奖励
                break;
        }
        
        // 缩短蛇身
        if (shrink > 0) {
            for (let i = 0; i < shrink && this.snake.length > 1; i++) {
                this.snake.pop();
            }
        }
    }
    
    getEffectMessage(effect) {
        const messages = {
            slow: '减速中！',
            dizzy: '眩晕中！',
            invincible: '无敌状态！',
            noGrowth: '无法增长！',
            straight: '无法转向！',
            removeTime: '时间被偷走！'
        };
        return messages[effect] || '负面效果！';
    }
    
    updateStatusEffects() {
        const now = Date.now();
        
        Object.keys(this.statusEffects).forEach(effect => {
            if (this.statusEffects[effect] > 0) {
                this.statusEffects[effect] -= 16; // 假设60FPS
                if (this.statusEffects[effect] <= 0) {
                    this.statusEffects[effect] = 0;
                }
            }
        });
        
        // 更新增益效果
        Object.keys(this.activeBuffs).forEach(buff => {
            if (this.activeBuffs[buff] > 0) {
                this.activeBuffs[buff] -= 16; // 假设60FPS
                if (this.activeBuffs[buff] <= 0) {
                    this.activeBuffs[buff] = 0;
                }
            }
        });
        
        // 更新效果冷却时间
        Object.keys(this.effectCooldowns).forEach(cooldown => {
            if (this.effectCooldowns[cooldown] > 0) {
                this.effectCooldowns[cooldown] -= 16; // 假设60FPS
                if (this.effectCooldowns[cooldown] <= 0) {
                    this.effectCooldowns[cooldown] = 0;
                }
            }
        });
        
        // 更新速度倍数
        this.speedMultiplier = 1;
        if (this.statusEffects.slow > 0) {
            this.speedMultiplier *= 0.5;
        }
        if (this.statusEffects.speedBoost > 0) {
            this.speedMultiplier *= 1.3;
        }
    }
    
    // 食物生成主函数（多维度校验）
    spawnFood() {
        try {
            // 阶段化生成校验
            if (this.gameState !== 'running') {
                console.warn('食物生成失败：游戏未处于运行状态，当前状态:', this.gameState);
                this.recordGenerationAttempt(false, '游戏状态错误');
                return false;
            }
            
            if (!this.foodSpawnEnabled) {
                console.warn('食物生成失败：生成开关未激活');
                this.recordGenerationAttempt(false, '生成开关未激活');
                return false;
            }
            
            if (this.foodPool.length >= this.MAX_FOOD_COUNT) {
                console.log('食物数量达上限，暂缓生成，当前数量:', this.foodPool.length);
                this.recordGenerationAttempt(false, '数量达上限');
                return false;
            }
            
            // 执行生成逻辑
            const success = this.generateFoodItem();
            this.recordGenerationAttempt(success, success ? '成功' : '位置生成失败');
            
            return success;
            
        } catch (error) {
            console.error('❌ 食物生成异常:', error);
            this.recordGenerationAttempt(false, '异常: ' + error.message);
            return false;
        }
    }
    
    // V4.0 生成单个食物项（强化防碰撞算法）
    generateFoodItem() {
        try {
            const config = this.mapConfigs[this.currentMap];
            if (!config || !config.foodTypes || config.foodTypes.length === 0) {
                console.error('地图食物配置无效:', config);
                return false;
            }
            
            // V4.1 生成重试机制：增加重试次数至10次
            let attempts = 0;
            let position = null;
            
            while (attempts < 10) {
                position = this.getRandomFoodPosition();
                if (position && this.isPositionValid(position.x, position.y)) {
                    break;
                }
                attempts++;
            }
            
            // 10次失败后清理空间
            if (attempts === 10) {
                console.log('🚨 10次生成失败，清理空间...');
                this.foodPool = this.foodPool.filter(f => {
                    const isTimeout = Date.now() - f.spawnTime > 10000; // 移除10秒以上超时食物
                    const isNearEdge = f.x < 100 || f.x > 1820 || f.y < 100 || f.y > 980; // 移除边缘食物
                    return !isTimeout && !isNearEdge;
                });
                this.foods = this.foods.filter(f => {
                    const isTimeout = Date.now() - f.spawnTime > 10000;
                    const isNearEdge = f.x < 100 || f.x > 1820 || f.y < 100 || f.y > 980;
                    return !isTimeout && !isNearEdge;
                });
                // 清理后再生成一次
                position = this.getRandomFoodPosition();
            }
            
            if (!position) {
                console.warn('无法生成安全位置');
                return false;
            }
            
            const foodType = config.foodTypes[Math.floor(Math.random() * config.foodTypes.length)];
            const food = {
                x: position.x,
                y: position.y,
                type: foodType,
                spawnTime: Date.now(),
                special: this.shouldGenerateSpecialFood()
            };
            
            // 添加到食物池
            this.foodPool.push(food);
            this.foods.push(food);
            
            // 记录生成时间
            this.lastFoodGenerationTime = Date.now();
            
            console.log('✅ 生成食物:', {
                type: foodType,
                position: position,
                poolSize: this.foodPool.length,
                special: food.special,
                attempts: attempts + 1
            });
            
            // 立即渲染
            this.drawFoodItem(food);
            
            // 更新调试面板
            this.updateDebugPanel();
            
            return true;
            
        } catch (error) {
            console.error('❌ 食物项生成失败:', error);
            return false;
        }
    }
    
    // 记录生成尝试
    recordGenerationAttempt(success, reason) {
        this.foodGenerationStats.totalAttempts++;
        this.foodGenerationStats.lastGenerationTime = Date.now();
        
        if (success) {
            this.foodGenerationStats.successfulGenerations++;
        } else {
            this.foodGenerationStats.failedGenerations++;
        }
        
        // 记录最近5次尝试
        this.foodGenerationStats.recentAttempts.push({
            time: Date.now(),
            success: success,
            reason: reason
        });
        
        if (this.foodGenerationStats.recentAttempts.length > 5) {
            this.foodGenerationStats.recentAttempts.shift();
        }
        
        console.log(`🍎 生成尝试 ${success ? '成功' : '失败'}: ${reason}`);
    }
    
    // 保持原有方法名以兼容现有代码
    spawnFoodSafe() {
        return this.spawnFood();
    }
    
    // 分层随机位置生成（9个分区）
    getRandomFoodPosition() {
        const maxAttempts = 50;
        
        console.log('🍎 开始分层随机位置生成');
        
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            // 完全随机索引选择，确保每个区域被选中的概率均为1/9
            const randomIndex = Math.floor(Math.random() * this.mapRegions.length);
            const randomRegion = this.mapRegions[randomIndex];
            
            // 区域内坐标随机性强化：确保每个区域内的x、y坐标在完整范围内随机分布
            const xMin = randomRegion.x[0] + 50;  // 区域左边界+50px（避免贴边）
            const xMax = randomRegion.x[1] - 50;  // 区域右边界-50px
            const x = Math.floor(Math.random() * (xMax - xMin)) + xMin;
            
            const yMin = randomRegion.y[0] + 50;  // 区域上边界+50px
            const yMax = randomRegion.y[1] - 50;  // 区域下边界-50px
            const y = Math.floor(Math.random() * (yMax - yMin)) + yMin;
            
            // 边界检查
            if (x < 50 || x > 1870 || y < 50 || y > 1030) {
                console.log('位置超出边界:', {x, y});
                continue;
            }
            
            // 三步校验法
            if (this.validateFoodPosition(x, y)) {
                console.log('✅ 找到安全位置:', {x, y, region: randomRegion.name});
                
                // 分布监控：记录区域生成次数
                this.recordRegionGeneration(randomRegion.name);
                
                return { x, y };
            }
        }
        
        console.warn('❌ 分层随机失败，尝试紧急生成模式');
        return this.emergencyFoodGeneration();
    }
    
    // 区域生成统计
    regionGenerationStats = {};
    
    // 记录区域生成次数
    recordRegionGeneration(regionName) {
        if (!this.regionGenerationStats[regionName]) {
            this.regionGenerationStats[regionName] = 0;
        }
        this.regionGenerationStats[regionName]++;
        
        // 每生成10个食物，输出各区域的生成次数统计
        const totalGenerated = Object.values(this.regionGenerationStats).reduce((sum, count) => sum + count, 0);
        if (totalGenerated % 10 === 0) {
            console.log('📊 区域分布统计（最近10个食物）:', this.regionGenerationStats);
        }
    }
    
    // 三步校验法：验证食物位置（强化防碰撞算法）
    validateFoodPosition(x, y) {
        // 1. 区域筛选：排除蛇身占据的坐标（40px安全区）
        if (this.checkSnakeCollision(x, y, 40)) {
            console.log('与蛇身碰撞:', {x, y});
            return false;
        }
        
        // 2. 距离校验：与已有食物的距离需≥40px
        if (this.checkFoodDistance(x, y, 40)) {
            console.log('与食物距离过近:', {x, y});
            return false;
        }
        
        // 3. 边界兜底：检查是否在有效区域内
        if (x < 50 || x > 1870 || y < 50 || y > 1030) {
            console.log('位置超出有效区域:', {x, y});
            return false;
        }
        
        return true;
    }
    
    // 全量碰撞检测（强化防碰撞算法）
    isPositionValid(x, y) {
        // 1. 快速排除：若坐标所在区域已有≥3个食物，直接判定无效
        const region = this.getRegionByPos(x, y); // 获取坐标所属区域（9个分区之一）
        const regionFoodCount = this.foodPool.filter(f => this.getRegionByPos(f.x, f.y) === region).length;
        if (regionFoodCount >= 3) return false;
        
        // 2. 精确检测：与所有食物/蛇身的距离≥40px
        const minDistance = 40;
        
        // 检测与蛇身的距离
        for (const segment of this.snake) {
            const dist = Math.hypot(x - segment.x, y - segment.y);
            if (dist < minDistance) return false;
        }
        
        // 检测与已有食物的距离
        for (const food of this.foodPool) {
            const dist = Math.hypot(x - food.x, y - food.y);
            if (dist < minDistance) return false;
        }
        
        return true;
    }
    
    // 获取坐标所属区域
    getRegionByPos(x, y) {
        if (x >= 50 && x < 650) {
            if (y >= 50 && y < 350) return '左上区域';
            if (y >= 400 && y < 700) return '左中区域';
            if (y >= 750 && y < 1030) return '左下区域';
        } else if (x >= 700 && x < 1300) {
            if (y >= 50 && y < 350) return '中上区域';
            if (y >= 400 && y < 700) return '中心区域';
            if (y >= 750 && y < 1030) return '中下区域';
        } else if (x >= 1350 && x < 1870) {
            if (y >= 50 && y < 350) return '右上区域';
            if (y >= 400 && y < 700) return '右中区域';
            if (y >= 750 && y < 1030) return '右下区域';
        }
        return '未知区域';
    }
    
    // 检查与蛇身碰撞（带安全距离）
    checkSnakeCollision(x, y, safeDistance) {
        for (const segment of this.snake) {
            const distance = Math.sqrt((segment.x - x) ** 2 + (segment.y - y) ** 2);
            if (distance < safeDistance) {
                return true;
            }
        }
        return false;
    }
    
    // 检查与食物距离
    checkFoodDistance(x, y, minDistance) {
        for (const food of this.foodPool) {
            const distance = Math.sqrt((food.x - x) ** 2 + (food.y - y) ** 2);
            if (distance < minDistance) {
                return true;
            }
        }
        return false;
    }
    
    // 紧急生成模式（兜底机制）
    emergencyFoodGeneration() {
        console.log('🚨 触发紧急生成模式...');
        
        // 强制清除超过15秒的旧食物
        const now = Date.now();
        this.foodPool = this.foodPool.filter(food => now - food.spawnTime < 15000);
        this.foods = this.foods.filter(food => now - food.spawnTime < 15000);
        
        console.log('清理后食物数量:', this.foodPool.length);
        
        // 在地图中心区域生成3个基础食物
        const centerX = Math.floor(this.tileCount.x / 2);
        const centerY = Math.floor(this.tileCount.y / 2);
        
        const positions = [
            { x: centerX - 5, y: centerY - 5 },
            { x: centerX, y: centerY },
            { x: centerX + 5, y: centerY + 5 }
        ];
        
        for (const pos of positions) {
            if (pos.x >= 0 && pos.x < this.tileCount.x && pos.y >= 0 && pos.y < this.tileCount.y) {
                if (!this.checkSnakeCollision(pos.x, pos.y, 2)) {
                    console.log('✅ 紧急生成位置:', pos);
                    return pos;
                }
            }
        }
        
        console.error('❌ 紧急生成模式也失败了');
        return null;
    }
    
    // 绘制单个食物项
    drawFoodItem(food) {
        try {
            const config = this.foodConfigs[food.type];
            if (!config) {
                console.error('食物配置未找到:', food.type);
                return;
            }
            
            const x = food.x * this.gridSize;
            const y = food.y * this.gridSize;
            const size = config.size * this.gridSize;
            
            // 像素化绘制
            this.drawPixelatedFood(x, y, size, config.color, food.special);
            
            console.log('绘制食物：', { 
                type: food.type, 
                x: food.x, 
                y: food.y, 
                screenX: x, 
                screenY: y,
                size: size 
            });
            
        } catch (error) {
            console.error('❌ 食物绘制失败:', error);
        }
    }
    
    // 像素化食物绘制
    drawPixelatedFood(x, y, size, color, isSpecial) {
        this.ctx.fillStyle = color;
        
        if (isSpecial) {
            // 特殊食物：闪烁效果
            const alpha = 0.7 + 0.3 * Math.sin(Date.now() * 0.01);
            this.ctx.globalAlpha = alpha;
        }
        
        // 绘制像素化矩形
        this.ctx.fillRect(x, y, size, size);
        
        // 绘制像素边框
        this.ctx.strokeStyle = this.darkenColor(color, 0.3);
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, size, size);
        
        if (isSpecial) {
            this.ctx.globalAlpha = 1.0;
        }
    }
    
    // 颜色变暗
    darkenColor(color, factor) {
        const hex = color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        return `rgb(${Math.floor(r * (1 - factor))}, ${Math.floor(g * (1 - factor))}, ${Math.floor(b * (1 - factor))})`;
    }
    
    // 食物状态同步（蛇吃食物时调用）
    syncFoodState() {
        try {
            // 重新渲染所有食物
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            // 绘制地图背景
            this.drawMapBackground();
            
            // 绘制所有食物
            for (const food of this.foodPool) {
                this.drawFoodItem(food);
            }
            
            // 绘制蛇身
            this.drawSnake();
            
            console.log('✅ 食物状态已同步，当前食物数量:', this.foodPool.length);
            
        } catch (error) {
            console.error('❌ 食物状态同步失败:', error);
        }
    }
    
    // 创建调试监控面板
    createDebugPanel() {
        if (this.debugPanel) return;
        
        this.debugPanel = document.createElement('div');
        this.debugPanel.id = 'debugPanel';
        this.debugPanel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 300px;
            background: rgba(0, 0, 0, 0.8);
            color: #00ff00;
            font-family: monospace;
            font-size: 12px;
            padding: 10px;
            border: 2px solid #00ff00;
            border-radius: 5px;
            z-index: 10000;
            display: none;
        `;
        
        document.body.appendChild(this.debugPanel);
        this.updateDebugPanel();
    }
    
    // 更新调试面板
    updateDebugPanel() {
        if (!this.debugPanel) return;
        
        const now = Date.now();
        const timeSinceLastGeneration = now - this.lastFoodGenerationTime;
        const timerStatus = this.foodTimer ? '运行中' : '已停止';
        const emergencyStatus = this.emergencyModeTriggered ? '已触发' : '正常';
        
        this.debugPanel.innerHTML = `
            <h3 style="margin: 0 0 10px 0; color: #ffff00;">🎮 游戏核心监控 V4.1</h3>
            <div><strong>游戏状态:</strong> ${this.gameState}</div>
            <div><strong>移动状态:</strong> ${this.isMoving ? '✅' : '❌'}</div>
            <div><strong>蛇身长度:</strong> ${this.snake.length}</div>
            <div><strong>当前方向:</strong> (${this.direction.x.toFixed(2)}, ${this.direction.y.toFixed(2)})</div>
            <div><strong>输入类型:</strong> ${this.lastInputType}</div>
            <div><strong>鼠标位置:</strong> (${Math.floor(this.mousePos.x)}, ${Math.floor(this.mousePos.y)})</div>
            <div><strong>Logo位置:</strong> (${Math.floor(this.logoPos.x)}, ${Math.floor(this.logoPos.y)})</div>
            <hr style="margin: 10px 0; border: 1px solid #333;">
            <h4 style="margin: 0 0 5px 0; color: #00ff00;">🍎 食物生成监控</h4>
            <div>当前食物数量: ${this.foodPool.length}/${this.MAX_FOOD_COUNT}</div>
            <div>生成开关: ${this.foodSpawnEnabled ? '✅' : '❌'}</div>
            <div>定时器状态: ${timerStatus}</div>
            <div>距上次生成: ${Math.floor(timeSinceLastGeneration / 1000)}秒</div>
            <div>紧急模式: ${emergencyStatus}</div>
            <div>成功率: ${this.foodGenerationStats.totalAttempts > 0 ? 
                Math.floor((this.foodGenerationStats.successfulGenerations / this.foodGenerationStats.totalAttempts) * 100) : 0}%</div>
            <div style="margin-top: 10px;">
                <strong>区域分布统计:</strong><br>
                ${Object.entries(this.regionGenerationStats || {}).map(([region, count]) => 
                    `${region}: ${count}次`
                ).join('<br>') || '暂无数据'}
            </div>
            <div style="margin-top: 10px;">
                <strong>最近5次尝试:</strong><br>
                ${this.foodGenerationStats.recentAttempts.map(attempt => 
                    `${attempt.success ? '✅' : '❌'} ${attempt.reason}`
                ).join('<br>')}
            </div>
            <hr style="margin: 10px 0; border: 1px solid #333;">
            <h4 style="margin: 0 0 5px 0; color: #ff6b6b;">🎯 V4.1 新功能</h4>
            <div><strong>Logo中介跟随:</strong> ${this.lastInputType === 'logo' ? '✅ 激活' : '❌ 未激活'}</div>
            <div><strong>边界限制:</strong> ✅ 已启用</div>
            <div><strong>防碰撞算法:</strong> ✅ 已强化（40px距离）</div>
            <div><strong>蛇身跟随:</strong> ✅ 已优化</div>
            <div><strong>空间分区检测:</strong> ✅ 已启用</div>
            <div style="margin-top: 10px;">
                <button onclick="game.triggerEmergencyMode()" style="background: #ff0000; color: white; border: none; padding: 5px; border-radius: 3px; cursor: pointer; margin-right: 5px;">
                    触发紧急模式
                </button>
                <button onclick="game.toggleMovement()" style="background: #2196F3; color: white; border: none; padding: 5px; border-radius: 3px; cursor: pointer; margin-right: 5px;">
                    切换移动状态
                </button>
                <button onclick="game.testLogoFollow()" style="background: #9C27B0; color: white; border: none; padding: 5px; border-radius: 3px; cursor: pointer;">
                    测试Logo跟随
                </button>
            </div>
        `;
    }
    
    // 触发紧急模式
    triggerEmergencyMode() {
        console.log('🚨 手动触发紧急模式...');
        this.emergencyModeTriggered = true;
        
        // 强制清除所有食物
        this.foodPool = [];
        this.foods = [];
        
        // 在地图中心生成3个基础食物
        const centerX = Math.floor(this.tileCount.x / 2);
        const centerY = Math.floor(this.tileCount.y / 2);
        
        const positions = [
            { x: centerX - 5, y: centerY - 5 },
            { x: centerX, y: centerY },
            { x: centerX + 5, y: centerY + 5 }
        ];
        
        for (const pos of positions) {
            if (pos.x >= 0 && pos.x < this.tileCount.x && pos.y >= 0 && pos.y < this.tileCount.y) {
                const food = {
                    x: pos.x,
                    y: pos.y,
                    type: 'apple',
                    spawnTime: Date.now(),
                    special: false
                };
                
                this.foodPool.push(food);
                this.foods.push(food);
                this.drawFoodItem(food);
            }
        }
        
        console.log('✅ 紧急模式完成，生成食物数量:', this.foodPool.length);
        this.updateDebugPanel();
    }
    
    // 检查兜底机制
    checkEmergencyFallback() {
        const now = Date.now();
        const timeSinceLastGeneration = now - this.lastFoodGenerationTime;
        
        // 如果连续30秒未生成任何食物，触发紧急模式
        if (timeSinceLastGeneration > 30000 && !this.emergencyModeTriggered) {
            console.log('🚨 连续30秒未生成食物，触发紧急模式');
            this.triggerEmergencyMode();
        }
    }
    
    // 切换调试面板
    toggleDebugPanel() {
        this.createDebugPanel();
        this.showDebugPanel = !this.showDebugPanel;
        this.debugPanel.style.display = this.showDebugPanel ? 'block' : 'none';
        
        if (this.showDebugPanel) {
            console.log('🔍 调试面板已显示，按F1可关闭');
        } else {
            console.log('🔍 调试面板已隐藏，按F1可显示');
        }
    }
    
    // 切换移动状态
    toggleMovement() {
        this.isMoving = !this.isMoving;
        console.log(`🐍 移动状态已${this.isMoving ? '激活' : '停用'}`);
        this.updateDebugPanel();
    }
    
    // V4.1 测试logo中介跟随
    testLogoFollow() {
        console.log('🎯 测试logo中介跟随功能...');
        
        // 模拟logo移动到不同位置
        const testPositions = [
            { x: 100, y: 100, name: '左上角' },
            { x: 400, y: 100, name: '中上' },
            { x: 700, y: 100, name: '右上角' },
            { x: 100, y: 300, name: '左中' },
            { x: 400, y: 300, name: '中心' },
            { x: 700, y: 300, name: '右中' },
            { x: 100, y: 500, name: '左下角' },
            { x: 400, y: 500, name: '中下' },
            { x: 700, y: 500, name: '右下角' }
        ];
        
        let index = 0;
        const testInterval = setInterval(() => {
            if (index >= testPositions.length) {
                clearInterval(testInterval);
                console.log('✅ logo中介跟随测试完成');
                return;
            }
            
            const pos = testPositions[index];
            this.logoPos = pos;
            this.mousePos = pos;
            this.lastMouseTime = Date.now();
            this.lastInputType = 'logo';
            
            console.log(`🎯 测试位置 ${index + 1}: ${pos.name} (${pos.x}, ${pos.y})`);
            
            // 计算方向向量
            const direction = this.getLogoDirection();
            console.log(`方向向量: (${direction.x.toFixed(2)}, ${direction.y.toFixed(2)})`);
            
            index++;
        }, 1000);
    }
    
    // V4.0 测试鼠标跟随（保留兼容性）
    testMouseFollow() {
        return this.testLogoFollow();
    }
    
    
    // 键盘控制系统 - 完全重构
    setupKeyboardControl() {
        // 清除旧事件监听（防止重复绑定）
        if (this.keyboardHandler) {
            document.removeEventListener('keydown', this.keyboardHandler);
        }
        
        // 创建键盘事件处理器
        this.keyboardHandler = (e) => {
            if (this.gameState !== 'playing' && this.gameState !== 'running') return;
            
            if (!this.isMoving) {
                console.log('移动状态未激活，忽略键盘输入');
                return;
            }
            
            const { key } = e;
            this.lastKeyTime = Date.now();
            this.lastInputType = 'keyboard';
            
            // 禁止180度反向（如向右时不能直接向左），避免自撞
            if (key === 'ArrowUp' && this.direction.y !== 1) {
                this.direction = { x: 0, y: -1 }; // 上
                console.log('🔼 方向改变：向上');
            } else if (key === 'ArrowDown' && this.direction.y !== -1) {
                this.direction = { x: 0, y: 1 };  // 下
                console.log('🔽 方向改变：向下');
            } else if (key === 'ArrowLeft' && this.direction.x !== 1) {
                this.direction = { x: -1, y: 0 }; // 左
                console.log('◀️ 方向改变：向左');
            } else if (key === 'ArrowRight' && this.direction.x !== -1) {
                this.direction = { x: 1, y: 0 };  // 右
                console.log('▶️ 方向改变：向右');
            }
            // WASD与方向键逻辑一致
            else if (key === 'w' && this.direction.y !== 1) {
                this.direction = { x: 0, y: -1 };
                console.log('🔼 方向改变：向上(W)');
            } else if (key === 's' && this.direction.y !== -1) {
                this.direction = { x: 0, y: 1 };
                console.log('🔽 方向改变：向下(S)');
            } else if (key === 'a' && this.direction.x !== 1) {
                this.direction = { x: -1, y: 0 };
                console.log('◀️ 方向改变：向左(A)');
            } else if (key === 'd' && this.direction.x !== -1) {
                this.direction = { x: 1, y: 0 };
                console.log('▶️ 方向改变：向右(D)');
            }
            // 其他功能键
            else if (key === ' ') {
                e.preventDefault();
                this.accelerate();
            } else if (key === 'p' || key === 'P') {
                this.pauseGame();
            } else if (key === 'F1') {
                e.preventDefault();
                this.toggleDebugPanel();
            }
        };
        
        // 绑定新事件
        document.addEventListener('keydown', this.keyboardHandler);
        console.log('✅ 键盘控制已设置');
    }
    
    // 鼠标logo跟随控制系统 - 完全重构
    setupMouseLogoControl() {
        // 鼠标位置监听，logo实时跟随鼠标
        this.canvas.addEventListener('mousemove', (e) => {
            // 获取鼠标在画布内的坐标（相对于画布左上角）
            const rect = this.canvas.getBoundingClientRect();
            let mouseX = e.clientX - rect.left;
            let mouseY = e.clientY - rect.top;
            
            // 限制logo在画布安全区内（x∈[50,1870]、y∈[50,1030]）
            mouseX = Math.max(50, Math.min(1870, mouseX));
            mouseY = Math.max(50, Math.min(1030, mouseY));
            
            this.mousePos = { x: mouseX, y: mouseY };
            this.logoPos = { x: mouseX, y: mouseY }; // logo同步跟随鼠标
            this.lastMouseTime = Date.now();
            this.lastInputType = 'logo';
        });
        
        console.log('✅ 鼠标logo跟随控制已设置');
    }
    
    // 绘制logo（32×32像素的像素化图标）
    drawLogo(ctx, x, y) {
        // 绘制logo（金色圆形+红色中心点）
        ctx.fillStyle = "#FFD700"; // 金色
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, 2 * Math.PI); // 32px直径圆形
        ctx.fill();
        ctx.fillStyle = "#FF0000"; // 红色中心点
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
    }
    
    // 获取logo方向向量
    getLogoDirection() {
        const head = this.snake[0];
        const dx = this.logoPos.x - head.x; // x方向差值
        const dy = this.logoPos.y - head.y; // y方向差值
        const distance = Math.hypot(dx, dy); // 直线距离
        
        // 若距离过近（<30px），降低转向灵敏度（避免蛇头频繁抖动）
        if (distance < 30) {
            return { x: 0, y: 0 }; // 接近时暂停转向
        }
        
        // 归一化方向向量（确保移动速度一致）
        return {
            x: dx / distance,
            y: dy / distance
        };
    }
    
    // 获取鼠标方向向量（保留兼容性）
    getMouseDirection() {
        return this.getLogoDirection();
    }
    
    // 丝滑转向过渡 - 限制每秒最大转向角度60°
    smoothDirectionTransition(targetDir) {
        const currentDir = this.direction;
        // 计算当前方向与目标方向的角度差（弧度）
        const currentAngle = Math.atan2(currentDir.y, currentDir.x);
        const targetAngle = Math.atan2(targetDir.y, targetDir.x);
        let angleDiff = targetAngle - currentAngle;
        
        // 处理角度差超过180°的情况（取最短路径）
        if (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
        if (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
        
        // 限制最大转向角度（60°/秒，基于帧率计算每帧最大变化）
        const maxAngleStep = (Math.PI / 3) / 60; // 60帧/秒
        const angleStep = Math.max(-maxAngleStep, Math.min(maxAngleStep, angleDiff));
        const newAngle = currentAngle + angleStep;
        
        // 更新方向向量
        return {
            x: Math.cos(newAngle),
            y: Math.sin(newAngle)
        };
    }
    
    // 更新方向（键盘控制）
    updateDirection() {
        // 键盘控制无需更新方向，方向由键盘事件直接设置
        // 保持当前方向不变
    }
    
    // 边界检查（限制蛇身活动范围）
    checkBoundary(head) {
        // 穿透状态下可以穿墙
        if (this.activeBuffs.phase > 0) {
            // 穿墙：从一边传送到另一边
            if (head.x < 50) head.x = 1870;
            if (head.x > 1870) head.x = 50;
            if (head.y < 50) head.y = 1030;
            if (head.y > 1030) head.y = 50;
            return head;
        }
        
        // 明确地图有效范围（1920×1080px），蛇头中心坐标需保持在[50, 1870]（x轴）和[50, 1030]（y轴）内
        // 左边界
        if (head.x < 50) head.x = 50;
        // 右边界
        if (head.x > 1870) head.x = 1870;
        // 上边界
        if (head.y < 50) head.y = 50;
        // 下边界
        if (head.y > 1030) head.y = 1030;
        
        return head;
    }
    
    // 蛇身跟随动画优化（适配鼠标转圈动作）
    updateSnakeBody() {
        // 采用"分段延迟跟随"算法，确保蛇身弯曲自然，转圈时无脱节
        // 从尾部到头部，每节跟随前一节（延迟0.05秒）
        for (let i = this.snake.length - 1; i > 0; i--) {
            const prev = this.snake[i - 1];
            const curr = this.snake[i];
            // 每节向第一节移动一小段距离（平滑跟随）
            curr.x += (prev.x - curr.x) * 0.2;
            curr.y += (prev.y - curr.y) * 0.2;
        }
    }
    
    // 简单随机位置生成（备用方案）
    generateSimplePosition() {
        const maxAttempts = 20;
        
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const x = Math.floor(Math.random() * this.tileCount.x);
            const y = Math.floor(Math.random() * this.tileCount.y);
            
            // 只检查与蛇身碰撞，不检查与其他物品重叠
            if (!this.checkCollision(x, y)) {
                console.log('✅ 使用简单随机位置:', {x, y});
                return { x, y };
            }
        }
        
        console.error('❌ 连简单随机位置都无法生成');
        return null;
    }
    
    // 获取最大食物数量
    getMaxFoodCount() {
        const gamePhase = this.getGamePhase();
        switch (gamePhase) {
            case 'early': return 10;
            case 'middle': return 15;
            case 'late': return 20;
            default: return 10;
        }
    }
    
    // 创建食物在指定位置
    createFoodAtPosition(foodType) {
        // 生成安全位置（防重叠算法）
        let position = this.generateSafePosition();
        if (!position) {
            // 如果找不到安全位置，使用简单随机位置
            position = {
                x: Math.floor(Math.random() * this.tileCount.x),
                y: Math.floor(Math.random() * this.tileCount.y)
            };
            console.warn('使用随机位置生成食物:', position);
        }
        
        // 验证坐标有效性
        if (position.x < 0 || position.x >= this.tileCount.x || 
            position.y < 0 || position.y >= this.tileCount.y) {
            console.error('食物坐标超出范围:', position, '地图大小:', this.tileCount);
            return false;
        }
        
        const food = {
            x: position.x,
            y: position.y,
            type: foodType,
            spawnTime: Date.now(),
            special: this.shouldGenerateSpecialFood()
        };
        
        this.foods.push(food);
        console.log('✅ 成功生成食物:', {
            type: foodType,
            position: position,
            total: this.foods.length,
            special: food.special
        });
        
        // 触发得分反馈校验
        this.validateFoodGeneration();
        
        return true;
    }
    
    // 验证食物生成有效性
    validateFoodGeneration() {
        const now = Date.now();
        const oldFoods = this.foods.filter(food => now - food.spawnTime > 10000);
        
        if (oldFoods.length > 0) {
            console.log('清理过期食物:', oldFoods.length);
            this.foods = this.foods.filter(food => now - food.spawnTime <= 10000);
        }
        
        // 如果食物数量过少，强制生成
        if (this.foods.length < 2) {
            console.log('食物数量不足，强制生成');
            this.spawnFood();
        }
    }
    
    // 生成安全位置（防重叠算法）
    generateSafePosition() {
        const maxAttempts = 50;
        let minDistance = 2; // 初始最小距离（对应2个格子）
        
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const x = Math.floor(Math.random() * this.tileCount.x);
            const y = Math.floor(Math.random() * this.tileCount.y);
            
            // 检查是否与蛇身重叠
            if (this.checkCollision(x, y)) continue;
            
            // 检查是否与其他物品重叠
            if (this.checkItemOverlap(x, y, minDistance)) {
                // 如果连续5次失败，放宽距离限制
                if (attempt > 5 && minDistance > 1) {
                    minDistance = 1;
                    console.log('放宽距离限制至1格');
                }
                continue;
            }
            
            return { x, y };
        }
        
        console.warn('无法找到安全位置，将使用随机位置');
        return null; // 找不到安全位置
    }
    
    // 检查物品重叠
    checkItemOverlap(x, y, minDistance) {
        // 检查与食物重叠
        for (const food of this.foods) {
            const distance = Math.sqrt((food.x - x) ** 2 + (food.y - y) ** 2);
            if (distance < minDistance) return true;
        }
        
        // 检查与负面物品重叠
        for (const negative of this.negativeItems) {
            const distance = Math.sqrt((negative.x - x) ** 2 + (negative.y - y) ** 2);
            if (distance < minDistance) return true;
        }
        
        return false;
    }
    
    // 是否生成特殊食物
    shouldGenerateSpecialFood() {
        const gamePhase = this.getGamePhase();
        // 末期大型/特殊食物概率提升至50%
        if (gamePhase === 'late') {
            return Math.random() < 0.5;
        }
        // 其他阶段保持较低概率
        return Math.random() < 0.1;
    }
    
    // 获取游戏阶段
    getGamePhase() {
        const timeElapsed = 90 - this.timeLeft;
        if (timeElapsed < 45) return 'early';       // 前45秒
        if (timeElapsed < 80) return 'middle';      // 45-80秒
        return 'late';                               // 最后10秒
    }
    
    // 开始动态食物生成
    startDynamicFoodSpawn() {
        const baseInterval = this.practiceMode ? 800 : 2000; // 练习模式更快
        
        const spawnFood = () => {
            this.spawnFood();
            this.foodCount++;
            // 练习模式不生成负面
            if (!this.practiceMode && this.foodCount % 5 === 0) {
                this.spawnNegativeItem();
            }
            
            // 根据游戏阶段调整下次生成时间
            const gamePhase = this.practiceMode ? 'early' : this.getGamePhase();
            let interval = baseInterval;
            
            switch(gamePhase) {
                case 'early':
                    interval = 2000; // 前45秒：2秒/次
                    break;
                case 'middle':
                    interval = 1500; // 45-80秒：1.5秒/次
                    break;
                case 'late':
                    interval = 1000; // 最后10秒：1秒/次
                    break;
            }
            
            this.foodSpawnTimer = setTimeout(spawnFood, interval);
        };
        
        spawnFood();
    }
    
    // 开始动态负面物品生成
    startDynamicNegativeSpawn() {
        console.log('🚀 启动负面物品生成系统...');
        const baseInterval = 1000; // 1秒基础间隔（与食物保持一致）
        
        const spawnNegative = () => {
            this.spawnNegativeItem();
            
            // 根据游戏阶段调整下次生成时间
            const gamePhase = this.getGamePhase();
            let interval = baseInterval;
            
            switch(gamePhase) {
                case 'early':
                    interval = baseInterval; // 1秒（与食物保持一致）
                    break;
                case 'middle':
                    interval = baseInterval * 0.75; // 0.75秒
                    break;
                case 'late':
                    interval = baseInterval * 0.5; // 0.5秒
                    break;
            }
            
            this.negativeSpawnTimer = setTimeout(spawnNegative, interval);
        };
        
        // 延迟3秒后开始生成负面物品（与食物同时开始）
        setTimeout(spawnNegative, 3000);
    }
    
    // 开始增益食物生成系统
    startBuffFoodGeneration() {
        console.log('🌟 启动增益食物生成系统...');
        
        const spawnBuffFood = () => {
            this.spawnBuffFood();
            
            // 每30秒生成一次增益食物
            this.buffSpawnTimer = setTimeout(spawnBuffFood, 30000);
        };
        
        // 延迟15秒后开始生成增益食物
        setTimeout(spawnBuffFood, 15000);
    }
    
    // 生成增益食物
    spawnBuffFood() {
        try {
            if (this.practiceMode) {
                return; // 练习模式禁用增益食物
            }
            if (this.buffFoods.length >= 2) {
                console.log('增益食物数量已达上限:', this.buffFoods.length);
                return;
            }
            
            // 随机选择增益类型
            const buffTypes = Object.keys(this.buffConfigs);
            const buffType = buffTypes[Math.floor(Math.random() * buffTypes.length)];
            const config = this.buffConfigs[buffType];
            
            // 生成位置（避开蛇身和现有物品）
            const position = this.generateBuffFoodPosition();
            if (!position) {
                console.warn('无法生成增益食物位置');
                return;
            }
            
            const buffFood = {
                x: position.x,
                y: position.y,
                type: buffType,
                config: config,
                spawnTime: Date.now(),
                size: 20, // 增益食物稍大一些
                flashTime: Date.now()
            };
            
            this.buffFoods.push(buffFood);
            console.log(`✅ 生成增益食物：${config.name}，坐标(x:${position.x}, y:${position.y})`);
            
        } catch (error) {
            console.error('❌ 增益食物生成失败:', error);
        }
    }
    
    // 生成增益食物位置
    generateBuffFoodPosition() {
        const maxAttempts = 20;
        const centerX = 960;
        const centerY = 540;
        const avoidRadius = 200; // 避开中心区域
        
        for (let i = 0; i < maxAttempts; i++) {
            let x, y;
            
            // 在画布范围内生成位置
            if (Math.random() < 0.5) {
                x = Math.random() * (centerX - avoidRadius);
            } else {
                x = centerX + avoidRadius + Math.random() * (1920 - centerX - avoidRadius);
            }
            
            if (Math.random() < 0.5) {
                y = Math.random() * (centerY - avoidRadius);
            } else {
                y = centerY + avoidRadius + Math.random() * (1080 - centerY - avoidRadius);
            }
            
            // 确保在安全区域内
            x = Math.max(50, Math.min(1870, x));
            y = Math.max(50, Math.min(1030, y));
            
            // 检查是否与现有物品重叠
            if (!this.checkItemOverlap(x, y, 50)) {
                return { x, y };
            }
        }
        
        return null;
    }
    
    spawnNegativeItem() {
        try {
            console.log('🍎 尝试生成负面物品...');
            if (this.practiceMode) {
                console.log('练习模式，跳过负面物品生成');
                return; // 练习模式禁用负面物品
            }
            if (this.negativeItems.length >= 8) {
                console.log('负面物品数量已达上限:', this.negativeItems.length);
                return;
            }
            
            const config = this.mapConfigs[this.currentMap];
            console.log('当前地图配置:', this.currentMap, config);
            if (!config || !config.negativeTypes || config.negativeTypes.length === 0) {
                console.error('地图负面物品配置无效:', config);
                return;
            }
            
            // 强制生成负面物品（每5个食物必出1个）
            const negativeType = config.negativeTypes[Math.floor(Math.random() * config.negativeTypes.length)];
            
            // 生成位置避开蛇身初始区域（中心300×300px范围）
            const position = this.generateNegativePosition();
            if (!position) {
                console.warn('无法生成负面物品位置');
                return;
            }
            
            // 根据类型设置明确的标识
            let itemType, itemConfig;
            if (negativeType === 'poison_berry') {
                itemType = 'poison';
                itemConfig = this.negativeConfigs[negativeType];
            } else if (negativeType === 'bomb') {
                itemType = 'bomb';
                itemConfig = this.negativeConfigs[negativeType];
            } else {
                // 对于 poop, rotten_fruit, hot_bun, moldy_cheese 等，直接使用原始类型
                itemType = negativeType;
                itemConfig = this.negativeConfigs[negativeType];
            }
            
            const negative = {
                x: position.x,
                y: position.y,
                type: itemType, // 明确的类型标识
                originalType: negativeType, // 原始配置类型
                spawnTime: Date.now(),
                size: itemConfig.size || 12, // 碰撞检测尺寸
                flashTime: Date.now() // 闪烁效果开始时间
            };
            
            this.negativeItems.push(negative);
            console.log(`✅ 生成负面食物：${negativeType}，坐标(x:${position.x}, y:${position.y})`);
            console.log('当前负面物品数量:', this.negativeItems.length);
            
        } catch (error) {
            console.error('❌ 负面物品生成失败:', error);
        }
    }
    
    // 生成负面物品位置（避开蛇身初始区域）
    generateNegativePosition() {
        const maxAttempts = 20;
        const centerX = 960;
        const centerY = 540;
        const avoidRadius = 150; // 避开中心300×300px范围
        
        for (let i = 0; i < maxAttempts; i++) {
            let x, y;
            
            // 在画布范围内生成位置
            if (Math.random() < 0.5) {
                // 左侧区域
                x = Math.random() * (centerX - avoidRadius);
            } else {
                // 右侧区域
                x = centerX + avoidRadius + Math.random() * (1920 - centerX - avoidRadius);
            }
            
            if (Math.random() < 0.5) {
                // 上侧区域
                y = Math.random() * (centerY - avoidRadius);
            } else {
                // 下侧区域
                y = centerY + avoidRadius + Math.random() * (1080 - centerY - avoidRadius);
            }
            
            // 确保在安全区域内
            x = Math.max(50, Math.min(1870, x));
            y = Math.max(50, Math.min(1030, y));
            
            // 检查是否与现有物品重叠
            if (!this.checkItemOverlap(x, y, 40)) {
                return { x, y };
            }
        }
        
        // 如果无法找到合适位置，使用简单随机位置
        return this.generateSimplePosition();
    }
    
    // 绘制增益食物
    drawBuffFood(buffFood) {
        const config = buffFood.config;
        const x = buffFood.x;
        const y = buffFood.y;
        const size = buffFood.size;
        
        // 增益食物背景（金色渐变）
        const gradient = this.ctx.createRadialGradient(x + size/2, y + size/2, 0, x + size/2, y + size/2, size/2);
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(1, '#FFA500');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, size, size);
        
        // 增益食物图标
        this.ctx.font = `${size * 0.7}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = 'white';
        this.ctx.fillText(config.emoji, x + size / 2, y + size / 2);
        
        // 金色边框
        this.ctx.strokeStyle = '#FFD700';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(x - 1, y - 1, size + 2, size + 2);
        
        // 闪烁效果
        const flashTime = Date.now() - buffFood.spawnTime;
        const flashCycle = Math.floor(flashTime / 300) % 2; // 每300ms切换一次
        if (flashCycle === 0) {
            this.ctx.strokeStyle = '#FFFF00'; // 亮黄色闪烁
            this.ctx.lineWidth = 4;
            this.ctx.strokeRect(x - 2, y - 2, size + 4, size + 4);
        }
    }
    
    accelerate() {
        if (this.statusEffects.speedBoost <= 0) {
            this.statusEffects.speedBoost = 1000; // 1秒加速
            this.stats.totalAccelerationTime += 1;
        }
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.clearTimers();
            document.getElementById('pausePanel').classList.add('active');
        }
    }
    
    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            document.getElementById('pausePanel').classList.remove('active');
            this.startGameLoop();
        }
    }
    
    endGame() {
        this.gameState = 'gameOver';
        this.clearTimers();
        this.saveGameData();
        
        // 检查地图解锁
        this.checkMapUnlocks();
        
        this.showGameOverScreen();
    }
    
    // 检查地图解锁
    checkMapUnlocks() {
        if (this.currentMap === 'fruit' && this.score >= 500) {
            // 检查是否解锁了主食地图和美食地图
            const mapManager = window.mapManager;
            if (mapManager) {
                const mainUnlocked = mapManager.isMapUnlocked('main');
                const gourmetUnlocked = mapManager.isMapUnlocked('gourmet');
                
                if (!mainUnlocked || !gourmetUnlocked) {
                    // 显示双地图解锁提示
                    this.showDualMapUnlockNotification();
                }
            }
        }
    }
    
    // 显示双地图解锁提示
    showDualMapUnlockNotification() {
        const notification = document.createElement('div');
        notification.className = 'dual-map-unlock-notification';
        notification.innerHTML = `
            <div class="unlock-content">
                <h3>🎉 双地图解锁！</h3>
                <p>恭喜！您已解锁主食地图和美食地图！</p>
                <div class="map-previews">
                    <div class="map-preview main-preview">
                        <div class="map-icon">🍞</div>
                        <span>主食地图</span>
                    </div>
                    <div class="map-preview gourmet-preview">
                        <div class="map-icon">🍽️</div>
                        <span>美食地图</span>
                    </div>
                </div>
            </div>
        `;
        
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .dual-map-unlock-notification {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 20px;
                padding: 2rem;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                z-index: 1000;
                animation: unlockSlideIn 0.5s ease-out;
            }
            
            .unlock-content h3 {
                color: #FFD700;
                font-size: 2rem;
                text-align: center;
                margin-bottom: 1rem;
                text-shadow: 0 2px 4px rgba(0,0,0,0.3);
            }
            
            .unlock-content p {
                color: white;
                text-align: center;
                margin-bottom: 1.5rem;
                font-size: 1.2rem;
            }
            
            .map-previews {
                display: flex;
                gap: 2rem;
                justify-content: center;
            }
            
            .map-preview {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 1rem;
                background: rgba(255,255,255,0.1);
                border-radius: 15px;
                border: 2px solid rgba(255,255,255,0.2);
            }
            
            .map-icon {
                font-size: 3rem;
                margin-bottom: 0.5rem;
            }
            
            .map-preview span {
                color: white;
                font-size: 1rem;
                font-weight: 500;
            }
            
            @keyframes unlockSlideIn {
                0% {
                    transform: translate(-50%, -50%) scale(0.5);
                    opacity: 0;
                }
                100% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
        }, 3000);
    }
    
    clearTimers() {
        if (this.gameTimer) clearInterval(this.gameTimer);
        if (this.moveTimer) clearInterval(this.moveTimer);
        if (this.foodSpawnTimer) clearInterval(this.foodSpawnTimer);
        if (this.negativeSpawnTimer) clearInterval(this.negativeSpawnTimer);
        if (this.timeTimer) clearInterval(this.timeTimer);
    }
    
    updateDisplay() {
        document.getElementById('currentScore').textContent = this.score;
        document.getElementById('snakeLength').textContent = this.snake.length;
    }
    
    updateTimerDisplay() {
        // 显示为纯秒数（SS）
        const seconds = this.timeLeft;
        const timeLeftEl = document.getElementById('timeLeft');
        timeLeftEl.textContent = `${seconds}`;
        
        // 更新进度条（90秒）
        const progress = this.timeLeft / 90;
        const progressBar = document.getElementById('timerProgress');
        progressBar.style.background = `conic-gradient(#4CAF50 ${progress * 360}deg, transparent ${progress * 360}deg)`;
        
        // 最后10秒红色闪烁
        if (this.timeLeft <= 10) {
            progressBar.classList.add('danger');
            if (!this._blinkFlag) this._blinkFlag = false;
            this._blinkFlag = !this._blinkFlag;
            timeLeftEl.style.color = this._blinkFlag ? '#F44336' : '#FFFFFF';
        } else {
            progressBar.classList.remove('danger');
            timeLeftEl.style.color = '#FFFFFF';
        }
    }
    
    flashScore() {
        const scoreElement = document.getElementById('currentScore');
        scoreElement.classList.add('pulse');
        setTimeout(() => {
            scoreElement.classList.remove('pulse');
        }, 500);
    }
    
    showStatusMessage(message) {
        const statusMessage = document.getElementById('statusMessage');
        statusMessage.textContent = message;
        statusMessage.classList.add('active');
        
        setTimeout(() => {
            statusMessage.classList.remove('active');
        }, 2000);
    }
    
    addParticle(x, y, color, type) {
        const particle = {
            x: x * this.gridSize + this.gridSize / 2,
            y: y * this.gridSize + this.gridSize / 2,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            life: 1,
            color: color,
            type: type
        };
        this.particles.push(particle);
    }
    
    addEffect(type, x, y) {
        const effect = {
            type: type,
            x: x * this.gridSize + this.gridSize / 2,
            y: y * this.gridSize + this.gridSize / 2,
            life: 1,
            size: 20
        };
        this.effects.push(effect);
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            particle.vy += 0.1; // 重力
            return particle.life > 0;
        });
    }
    
    updateEffects() {
        this.effects = this.effects.filter(effect => {
            effect.life -= 0.05;
            effect.size += 2;
            return effect.life > 0;
        });
    }
    
    render() {
        // 清空画布
        this.ctx.fillStyle = this.mapConfigs[this.currentMap].bgColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制地图背景
        this.drawMapBackground();
        
        // 绘制网格（可选）
        this.drawGrid();
        
        // 绘制食物
        this.foods.forEach(food => {
            this.drawFood(food);
        });
        
        // 绘制负面物品
        this.negativeItems.forEach(negative => {
            this.drawNegativeItem(negative);
        });
        
        // 绘制增益食物
        this.buffFoods.forEach(buffFood => {
            this.drawBuffFood(buffFood);
        });
        
        // 绘制障碍物
        this.drawObstacles();
        
        // 绘制传送门
        this.drawTeleportGates();
        
        // 绘制减速带
        this.drawSpeedZones();
        
        // 键盘控制无需绘制logo
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制辅助功能
        this.drawTrajectoryLine();
        this.drawDirectionArrow();
        
        // 绘制粒子效果
        this.particles.forEach(particle => {
            this.drawParticle(particle);
        });
        
        // 绘制特效
        this.effects.forEach(effect => {
            this.drawEffect(effect);
        });
    }
    
    // 绘制地图背景
    drawMapBackground() {
        if (window.mapManager) {
            window.mapManager.drawMapBackground(this.ctx, this.canvas);
        }
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.tileCount.x; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.gridSize, 0);
            this.ctx.lineTo(x * this.gridSize, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.tileCount.y; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.gridSize);
            this.ctx.lineTo(this.canvas.width, y * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawFood(food) {
        const config = this.foodConfigs[food.type];
        if (!config) {
            console.warn('食物配置不存在:', food.type);
            return;
        }
        const x = food.x;
        const y = food.y;
        const size = (config.size || 1) * this.snakeSegmentSize;
        
        // 像素风绘制
        this.ctx.imageSmoothingEnabled = false;
        
        // 食物背景（像素化）
        this.ctx.fillStyle = config.color;
        this.drawPixelatedRect(x, y, size, size);
        
        // 食物图标
        this.ctx.font = `${size * 0.8}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = 'white';
        this.ctx.fillText(config.emoji, x + size / 2, y + size * 0.7);
        
        // 特殊效果
        if (config.special) {
            this.ctx.strokeStyle = '#FFD700';
            this.ctx.lineWidth = 3;
            this.drawPixelatedStrokeRect(x - 2, y - 2, size + 4, size + 4);
        }
        
        // 恢复平滑
        this.ctx.imageSmoothingEnabled = true;
    }
    
    // 绘制像素化矩形
    drawPixelatedRect(x, y, width, height) {
        const pixelSize = this.pixelSize;
        for (let px = 0; px < width; px += pixelSize) {
            for (let py = 0; py < height; py += pixelSize) {
                this.ctx.fillRect(
                    Math.floor(x + px),
                    Math.floor(y + py),
                    pixelSize,
                    pixelSize
                );
            }
        }
    }
    
    // 绘制像素化描边矩形
    drawPixelatedStrokeRect(x, y, width, height) {
        const pixelSize = this.pixelSize;
        
        // 上边
        for (let px = 0; px < width; px += pixelSize) {
            this.ctx.fillRect(Math.floor(x + px), Math.floor(y), pixelSize, pixelSize);
        }
        
        // 下边
        for (let px = 0; px < width; px += pixelSize) {
            this.ctx.fillRect(Math.floor(x + px), Math.floor(y + height - pixelSize), pixelSize, pixelSize);
        }
        
        // 左边
        for (let py = 0; py < height; py += pixelSize) {
            this.ctx.fillRect(Math.floor(x), Math.floor(y + py), pixelSize, pixelSize);
        }
        
        // 右边
        for (let py = 0; py < height; py += pixelSize) {
            this.ctx.fillRect(Math.floor(x + width - pixelSize), Math.floor(y + py), pixelSize, pixelSize);
        }
    }
    
    drawNegativeItem(negative) {
        const config = this.negativeConfigs[negative.type];
        if (!config) {
            console.warn('负面物品配置不存在:', negative.type);
            return;
        }
        const x = negative.x;
        const y = negative.y;
        const size = 30 * (config.size || 1); // 使用30px作为基础大小，默认size为1
        
        // 负面物品背景
        this.ctx.fillStyle = config.color;
        this.ctx.fillRect(x, y, size, size);
        
        // 特殊效果：毒浆果白色闪烁点
        if (negative.type === 'poison_berry') {
            const flashTime = Date.now() - negative.spawnTime;
            const flashCycle = Math.floor(flashTime / 100) % 2; // 每100ms切换一次
            if (flashCycle === 0) {
                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.fillRect(x + size/2 - 1.5, y + size/2 - 1.5, 3, 3);
            }
        }
        
        // 负面物品图标 - 优化emoji显示
        this.ctx.font = `${size * 0.6}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = 'white';
        this.ctx.fillText(config.emoji, x + size / 2, y + size / 2);
        
        // 边框效果
        if (config.borderColor) {
            this.ctx.strokeStyle = config.borderColor;
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x - 1, y - 1, size + 2, size + 2);
        }
        
        // 新生成闪烁效果
        if (negative.flashTime && Date.now() - negative.flashTime < 1000) {
            const flashTime = Date.now() - negative.flashTime;
            const flashCycle = Math.floor(flashTime / 200) % 2; // 每200ms切换一次
            if (flashCycle === 0) {
                this.ctx.strokeStyle = '#FFD700'; // 黄色闪烁
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(x - 2, y - 2, size + 4, size + 4);
            }
        }
    }
    
    drawObstacles() {
        this.obstacles.forEach(obstacle => {
            this.drawObstacle(obstacle);
        });
    }
    
    drawTeleportGates() {
        this.teleportGates.forEach(gatePair => {
            // 更新旋转角度
            gatePair.gate1.rotation += 0.05; // A门顺时针
            gatePair.gate2.rotation -= 0.05; // B门逆时针
            
            this.drawTeleportGate(gatePair.gate1);
            this.drawTeleportGate(gatePair.gate2);
        });
    }
    
    drawTeleportGate(gate) {
        if (!gate.active) return;
        
        const x = gate.x;
        const y = gate.y;
        const size = 30;
        
        this.ctx.save();
        this.ctx.translate(x + size/2, y + size/2);
        this.ctx.rotate(gate.rotation);
        
        // 根据地图类型选择颜色
        let outerColor, innerColor, borderColor;
        if (this.currentMap === 'fruit') {
            // 水果地图：紫色漩涡
            outerColor = '#BA68C8';
            innerColor = '#6A1B9A';
            borderColor = '#9C27B0';
        } else if (this.currentMap === 'gourmet') {
            // 美食地图：金色漩涡
            outerColor = '#FFD700';
            innerColor = '#FFA000';
            borderColor = '#FF8F00';
        } else {
            // 主食地图：蓝色漩涡
            outerColor = '#42A5F5';
            innerColor = '#1976D2';
            borderColor = '#0D47A1';
        }
        
        // 边缘闪烁效果（每300ms明暗切换）
        const flashIntensity = Math.sin(Date.now() * 0.01) * 0.3 + 0.7;
        
        // 外圈
        this.ctx.fillStyle = outerColor;
        this.ctx.globalAlpha = flashIntensity;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size/2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 内圈
        this.ctx.fillStyle = innerColor;
        this.ctx.globalAlpha = 1;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size/3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 边框
        this.ctx.strokeStyle = borderColor;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size/2, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // 中心标识
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(gate.id, 0, 0);
        
        this.ctx.restore();
    }
    
    
    drawSpeedZones() {
        this.speedZones.forEach(zone => {
            this.drawSpeedZone(zone);
        });
    }
    
    drawSpeedZone(zone) {
        const x = zone.x;
        const y = zone.y;
        const size = 50;
        
        // 计算透明度（淡出效果）
        let opacity = 1;
        if (Date.now() > zone.fadeStart) {
            const fadeProgress = (Date.now() - zone.fadeStart) / 5000; // 5秒淡出
            opacity = Math.max(0, 1 - fadeProgress);
        }
        
        if (opacity <= 0) return;
        
        // 减速带主体（浅棕色，更明显）
        this.ctx.fillStyle = `rgba(141, 110, 99, ${opacity * 0.8})`;
        this.ctx.fillRect(x, y, size, size);
        
        // 边框（深棕色，更明显）
        this.ctx.strokeStyle = `rgba(101, 67, 33, ${opacity})`;
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(x, y, size, size);
        
        // 糖浆滴落效果（深棕像素，固定位置）
        this.ctx.fillStyle = `rgba(101, 67, 33, ${opacity})`;
        const drops = [
            {x: x + 10, y: y + 15, size: 5},
            {x: x + 25, y: y + 8, size: 4},
            {x: x + 35, y: y + 20, size: 6},
            {x: x + 15, y: y + 35, size: 4},
            {x: x + 30, y: y + 30, size: 5}
        ];
        
        drops.forEach(drop => {
            this.ctx.fillRect(drop.x, drop.y, drop.size, drop.size);
        });
        
        // 激活状态边框和闪烁效果
        if (zone.active) {
            // 红色边框
            this.ctx.strokeStyle = `rgba(255, 0, 0, ${opacity})`;
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(x - 2, y - 2, size + 4, size + 4);
            
            // 闪烁效果
            const flashIntensity = Math.sin(Date.now() * 0.01) * 0.3 + 0.7;
            this.ctx.fillStyle = `rgba(255, 255, 0, ${opacity * flashIntensity * 0.3})`;
            this.ctx.fillRect(x, y, size, size);
        }
    }
    
    drawObstacle(obstacle) {
        const x = obstacle.x;
        const y = obstacle.y;
        const size = 100;
        
        // 障碍物主体
        if (obstacle.type === 'bread_block') {
            // 面包块：浅棕像素块
            this.ctx.fillStyle = '#DEB887';
            this.ctx.fillRect(x, y, size, size);
            
            // 芝麻点缀
            this.ctx.fillStyle = '#8B4513';
            for (let i = 0; i < 9; i++) {
                const px = x + 20 + (i % 3) * 20;
                const py = y + 20 + Math.floor(i / 3) * 20;
                this.ctx.fillRect(px, py, 3, 3);
            }
        } else if (obstacle.type === 'cake_block') {
            // 蛋糕胚：米白像素块
            this.ctx.fillStyle = '#FFF8DC';
            this.ctx.fillRect(x, y, size, size);
            
            // 奶油边缘
            this.ctx.fillStyle = '#FFE4B5';
            this.ctx.fillRect(x, y, size, 10);
            this.ctx.fillRect(x, y + size - 10, size, 10);
            this.ctx.fillRect(x, y, 10, size);
            this.ctx.fillRect(x + size - 10, y, 10, size);
        }
        
        // 撞击闪烁效果
        if (obstacle.flashTime && Date.now() - obstacle.flashTime < 300) {
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x - 2, y - 2, size + 4, size + 4);
        }
        
        // 撞击次数显示
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`${obstacle.hits}/${obstacle.maxHits}`, x + size/2, y + size/2);
    }
    
    drawSnake() {
        this.snake.forEach((segment, index) => {
            const x = segment.x;
            const y = segment.y;
            
            if (index === 0) {
                // 蛇头
                this.drawSnakeHead(x, y);
            } else {
                // 蛇身
                this.drawSnakeBody(x, y, index);
            }
        });
        
        // 状态效果
        this.drawStatusEffects();
    }
    
    drawSnakeHead(x, y) {
        const size = this.snakeSegmentSize;
        
        // 像素风绘制
        this.ctx.imageSmoothingEnabled = false;
        
        // 根据负面效果调整颜色
        let headColor = this.getSnakeColor();
        let borderColor = 'rgba(255,255,255,0.3)';
        
        if (this.snake.isPoisoned) {
            // 毒浆果效果：蛇头变紫色
            headColor = '#6A1B9A';
            borderColor = '#9C27B0';
        } else if (this.snake.isBombed) {
            // 炸弹效果：蛇头闪烁红色
            const flashIntensity = Math.sin(Date.now() * 0.02) * 0.5 + 0.5;
            headColor = `rgba(220, 20, 60, ${flashIntensity})`;
            borderColor = '#FF0000';
        }
        
        // 蛇头背景（像素化）
        this.ctx.fillStyle = headColor;
        this.drawPixelatedRect(x, y, size, size);
        
        // 蛇头边框
        this.ctx.strokeStyle = borderColor;
        this.ctx.lineWidth = 2;
        this.drawPixelatedStrokeRect(x, y, size, size);
        
        // 眼睛（像素化）
        this.ctx.fillStyle = 'white';
        this.drawPixelatedRect(x + 4, y + 4, 4, 4);
        this.drawPixelatedRect(x + 12, y + 4, 4, 4);
        
        this.ctx.fillStyle = 'black';
        this.drawPixelatedRect(x + 5, y + 5, 2, 2);
        this.drawPixelatedRect(x + 13, y + 5, 2, 2);
        
        // 恢复平滑
        this.ctx.imageSmoothingEnabled = true;
    }
    
    drawSnakeBody(x, y, index) {
        const size = this.snakeSegmentSize;
        
        // 像素风绘制
        this.ctx.imageSmoothingEnabled = false;
        
        // 蛇身背景（像素化）
        this.ctx.fillStyle = this.getSnakeColor();
        this.drawPixelatedRect(x, y, size, size);
        
        // 蛇身边框
        this.ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        this.ctx.lineWidth = 1;
        this.drawPixelatedStrokeRect(x, y, size, size);
        
        // 恢复平滑
        this.ctx.imageSmoothingEnabled = true;
    }
    
    getSnakeColor() {
        // 根据当前皮肤返回颜色
        const skinColors = {
            default: '#4CAF50',
            strawberry: '#FF6B6B',
            bread: '#DEB887',
            blueberry: '#4A90E2',
            noodle: '#F5F5DC',
            cake: '#FFB6C1'
        };
        return skinColors[this.currentSkin] || '#4CAF50';
    }
    
    drawStatusEffects() {
        if (this.statusEffects.slow > 0) {
            this.ctx.strokeStyle = 'rgba(128,128,128,0.5)';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        if (this.statusEffects.dizzy > 0) {
            this.ctx.save();
            this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.rotate(Date.now() * 0.01);
            this.ctx.fillStyle = 'rgba(255,0,0,0.1)';
            this.ctx.fillRect(-50, -50, 100, 100);
            this.ctx.restore();
        }
        
        if (this.statusEffects.invincible > 0) {
            this.ctx.strokeStyle = 'rgba(255,215,0,0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
    
    drawParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
        this.ctx.restore();
    }
    
    drawEffect(effect) {
        this.ctx.save();
        this.ctx.globalAlpha = effect.life;
        
        switch(effect.type) {
            case 'special':
                this.ctx.strokeStyle = '#FFD700';
                this.ctx.lineWidth = 3;
                this.ctx.strokeRect(effect.x - effect.size/2, effect.y - effect.size/2, effect.size, effect.size);
                break;
            case 'timeBonus':
                this.ctx.fillStyle = '#00FF00';
                this.ctx.fillRect(effect.x - effect.size/2, effect.y - effect.size/2, effect.size, effect.size);
                break;
            case 'speedBoost':
                this.ctx.fillStyle = '#FF4500';
                this.ctx.fillRect(effect.x - effect.size/2, effect.y - effect.size/2, effect.size, effect.size);
                break;
        }
        
        this.ctx.restore();
    }
    
    playSound(type) {
        // 音效播放逻辑将在audio.js中实现
        if (window.audioManager) {
            window.audioManager.playSound(type);
        }
    }
    
    showGameOverScreen() {
        // 计算详细分数信息
        const scoreBreakdown = this.calculateScoreBreakdown();
        const isNewRecord = this.checkIfNewRecord();
        const gameResult = this.determineGameResult();
        
        // 更新游戏结束界面显示
        this.updateGameOverDisplay(scoreBreakdown, isNewRecord, gameResult);
        
        // 新增：每分钟得分效率（按1.5分钟计算）
        this.addScoreEfficiencyDisplay();
        
        // 更新排行榜预览
        this.updateLeaderboardPreview();
        
        // 保存游戏记录
        this.saveGameRecord(scoreBreakdown);
        
        // 检查皮肤解锁
        this.checkSkinUnlocks();
        
        // 切换到游戏结束界面
        this.switchScreen('gameOverScreen');
        
        // 播放结束音效
        this.playGameEndSound(gameResult, isNewRecord);
    }

    // 每分钟得分效率
    addScoreEfficiencyDisplay() {
        const gameOverContent = document.querySelector('.game-over-content');
        if (!gameOverContent) return;
        let efficiencyEl = document.getElementById('scoreEfficiency');
        if (!efficiencyEl) {
            efficiencyEl = document.createElement('div');
            efficiencyEl.id = 'scoreEfficiency';
            efficiencyEl.className = 'historical-comparison';
            gameOverContent.insertBefore(efficiencyEl, gameOverContent.querySelector('.leaderboard-preview'));
        }
        const efficiency = (this.score / 1.5).toFixed(1);
        efficiencyEl.innerHTML = `<div class="comparison-difference">每分钟得分效率：${efficiency}</div>`;
    }
    
    // 计算分数明细
    calculateScoreBreakdown() {
        const foodScore = this.stats.foodsEaten * 5; // 基础食物分数
        const specialScore = this.stats.specialFoodEaten * 20; // 特殊食物额外分数
        const timeBonus = this.calculateTimeBonus();
        const negativePenalty = this.stats.negativeItemsHit * 10; // 负面物品扣分
        
        return {
            totalScore: this.score,
            foodScore: foodScore,
            specialScore: specialScore,
            timeBonus: timeBonus,
            negativePenalty: negativePenalty,
            finalLength: this.snake.length,
            specialFoodCount: this.stats.specialFoodEaten,
            gameDuration: 180 - this.timeLeft,
            isNewRecord: false
        };
    }
    
    // 计算时间奖励
    calculateTimeBonus() {
        // 根据剩余时间给予奖励
        const timeLeft = this.timeLeft;
        if (timeLeft >= 60) return 0; // 前1分钟无奖励
        if (timeLeft >= 30) return 10; // 1-2分钟奖励
        return 20; // 最后30秒奖励
    }
    
    // 检查是否创造新纪录
    checkIfNewRecord() {
        const leaderboards = JSON.parse(localStorage.getItem('leaderboards') || '{}');
        const mapLeaderboard = leaderboards[this.currentMap] || [];
        
        if (mapLeaderboard.length === 0) return true;
        
        const currentHighScore = mapLeaderboard[0].score;
        return this.score > currentHighScore;
    }
    
    // 确定游戏结果
    determineGameResult() {
        if (this.timeLeft <= 0) {
            return 'time_up';
        } else {
            return 'collision';
        }
    }
    
    // 更新游戏结束界面显示
    updateGameOverDisplay(scoreBreakdown, isNewRecord, gameResult) {
        // 更新基础数据
        document.getElementById('finalScore').textContent = scoreBreakdown.totalScore;
        document.getElementById('finalLength').textContent = scoreBreakdown.finalLength;
        document.getElementById('specialFoodCount').textContent = scoreBreakdown.specialFoodCount;
        
        // 更新标题和描述
        const titleElement = document.getElementById('gameOverTitle');
        const resultClass = gameResult === 'time_up' ? 'success' : 'failure';
        
        if (isNewRecord) {
            titleElement.textContent = '🏆 新纪录！';
            titleElement.className = 'new-record';
        } else if (gameResult === 'time_up') {
            titleElement.textContent = '时间到！';
            titleElement.className = 'time-up';
        } else {
            titleElement.textContent = '游戏结束';
            titleElement.className = 'collision';
        }
        
        // 添加分数明细显示
        this.addScoreBreakdownDisplay(scoreBreakdown);
        
        // 添加历史对比
        this.addHistoricalComparison(scoreBreakdown);
    }
    
    // 添加分数明细显示
    addScoreBreakdownDisplay(scoreBreakdown) {
        const gameOverContent = document.querySelector('.game-over-content');
        let breakdownElement = document.getElementById('scoreBreakdown');
        
        if (!breakdownElement) {
            breakdownElement = document.createElement('div');
            breakdownElement.id = 'scoreBreakdown';
            breakdownElement.className = 'score-breakdown';
            gameOverContent.insertBefore(breakdownElement, gameOverContent.querySelector('.leaderboard-preview'));
        }
        
        breakdownElement.innerHTML = `
            <h4>分数明细</h4>
            <div class="breakdown-item">
                <span class="breakdown-label">基础食物得分</span>
                <span class="breakdown-value">+${scoreBreakdown.foodScore}</span>
            </div>
            <div class="breakdown-item">
                <span class="breakdown-label">特殊食物得分</span>
                <span class="breakdown-value">+${scoreBreakdown.specialScore}</span>
            </div>
            <div class="breakdown-item">
                <span class="breakdown-label">时间奖励</span>
                <span class="breakdown-value">+${scoreBreakdown.timeBonus}</span>
            </div>
            <div class="breakdown-item">
                <span class="breakdown-label">负面物品扣分</span>
                <span class="breakdown-value">-${scoreBreakdown.negativePenalty}</span>
            </div>
            <div class="breakdown-total">
                <span class="breakdown-label">最终得分</span>
                <span class="breakdown-value">${scoreBreakdown.totalScore}</span>
            </div>
        `;
    }
    
    // 添加历史对比
    addHistoricalComparison(scoreBreakdown) {
        const leaderboards = JSON.parse(localStorage.getItem('leaderboards') || '{}');
        const mapLeaderboard = leaderboards[this.currentMap] || [];
        const historicalHigh = mapLeaderboard.length > 0 ? mapLeaderboard[0].score : 0;
        
        const comparisonElement = document.createElement('div');
        comparisonElement.className = 'historical-comparison';
        
        if (historicalHigh > 0) {
            const difference = scoreBreakdown.totalScore - historicalHigh;
            const arrow = difference >= 0 ? '↑' : '↓';
            const color = difference >= 0 ? '#4CAF50' : '#F44336';
            
            comparisonElement.innerHTML = `
                <div class="comparison-item">
                    <span class="comparison-label">历史最高分</span>
                    <span class="comparison-value">${historicalHigh}</span>
                </div>
                <div class="comparison-item">
                    <span class="comparison-label">本次得分</span>
                    <span class="comparison-value">${scoreBreakdown.totalScore}</span>
                </div>
                <div class="comparison-difference" style="color: ${color}">
                    ${arrow} ${Math.abs(difference)}分
                </div>
            `;
        } else {
            comparisonElement.innerHTML = `
                <div class="comparison-item">
                    <span class="comparison-label">首次游戏</span>
                    <span class="comparison-value">${scoreBreakdown.totalScore}分</span>
                </div>
            `;
        }
        
        const gameOverContent = document.querySelector('.game-over-content');
        gameOverContent.insertBefore(comparisonElement, gameOverContent.querySelector('.leaderboard-preview'));
    }
    
    // 保存游戏记录
    saveGameRecord(scoreBreakdown) {
        const gameRecord = {
            score: this.score,
            length: this.snake.length,
            map: this.currentMap,
            skin: this.currentSkin,
            stats: this.stats,
            scoreBreakdown: scoreBreakdown,
            timestamp: Date.now(),
            gameDuration: scoreBreakdown.gameDuration
        };
        
        // 保存到游戏记录
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        savedGames.push(gameRecord);
        localStorage.setItem('snakeGames', JSON.stringify(savedGames));
        
        // 更新排行榜
        if (window.leaderboardManager) {
            window.leaderboardManager.addGameRecord(gameRecord);
        }
        
        // 更新个人中心
        if (window.personalCenterManager) {
            window.personalCenterManager.addGameRecord(gameRecord);
        }
    }
    
    // 检查皮肤解锁
    checkSkinUnlocks() {
        if (window.personalCenterManager) {
            const newUnlocks = window.personalCenterManager.checkNewSkinUnlocks();
            if (newUnlocks.length > 0) {
                console.log('解锁的皮肤:', newUnlocks); // 调试日志
                // 皮肤解锁通知已在PersonalCenterManager中处理
            }
        }
    }
    
    // 实时检测皮肤解锁（游戏过程中）
    checkRealTimeSkinUnlocks() {
        if (window.personalCenterManager) {
            const newUnlocks = window.personalCenterManager.checkRealTimeUnlocks();
            if (newUnlocks.length > 0) {
                console.log('🎉 实时解锁皮肤:', newUnlocks);
            }
        }
    }
    
    // 播放游戏结束音效
    playGameEndSound(gameResult, isNewRecord) {
        if (window.audioManager) {
            if (isNewRecord) {
                window.audioManager.playGameSound('newRecord');
            } else if (gameResult === 'time_up') {
                window.audioManager.playGameSound('victory');
            } else {
                window.audioManager.playGameSound('gameOver');
            }
        }
    }
    
    updateLeaderboardPreview() {
        // 排行榜预览逻辑将在leaderboard.js中实现
        if (window.leaderboardManager) {
            window.leaderboardManager.updatePreview(this.currentMap, this.score);
        }
    }
    
    switchScreen(screenId) {
        // 隐藏所有屏幕
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // 显示目标屏幕
        document.getElementById(screenId).classList.add('active');
    }
    
    saveGameData() {
        const gameData = {
            score: this.score,
            length: this.snake.length,
            mapId: this.currentMap,
            map: this.currentMap,
            skin: this.currentSkin,
            stats: this.stats,
            timeUsed: 180 - this.timeLeft, // 已使用时间（秒）
            timeLeft: this.timeLeft,
            timestamp: Date.now()
        };
        
        // 保存到localStorage
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        savedGames.push(gameData);
        localStorage.setItem('snakeGames', JSON.stringify(savedGames));
    }
    
    loadGameData() {
        // 从localStorage加载游戏数据
        const savedGames = JSON.parse(localStorage.getItem('snakeGames') || '[]');
        // 处理加载的数据...
    }
    
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        
        switch(difficulty) {
            case 'easy':
                this.speed = 200;
                break;
            case 'normal':
                this.speed = 150;
                break;
            case 'hard':
                this.speed = 100;
                break;
        }
    }
    
    setMap(map) {
        this.currentMap = map;
    }
    
    setSkin(skin) {
        this.currentSkin = skin;
    }
}
