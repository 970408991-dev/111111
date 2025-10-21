// 每日任务系统
class DailyTaskManager {
    constructor() {
        this.tasks = [];
        this.completedTasks = [];
        this.streakDays = 0;
        this.lastCompletedDate = null;
        this.coins = 0;
        this.tempSkins = []; // 限时皮肤体验卡
        
        this.taskPool = [
            // 参与类任务
            { id: 'play_2_games', description: '玩2局游戏', type: 'participation', target: 2, reward: { type: 'coins', amount: 50 } },
            { id: 'switch_3_maps', description: '切换3次地图', type: 'participation', target: 3, reward: { type: 'coins', amount: 30 } },
            { id: 'play_5_minutes', description: '累计游戏时长5分钟', type: 'participation', target: 300, reward: { type: 'coins', amount: 40 } },
            
            // 得分类任务
            { id: 'score_200', description: '单局得分200+', type: 'score', target: 200, reward: { type: 'coins', amount: 60 } },
            { id: 'main_map_300', description: '主食地图得分300+', type: 'score', target: 300, map: 'main', reward: { type: 'coins', amount: 80 } },
            { id: 'eat_10_large', description: '1局内吃10个大型食物', type: 'score', target: 10, reward: { type: 'skin', skin: 'cake' } },
            
            // 互动类任务
            { id: 'use_teleport', description: '使用1次传送门', type: 'interaction', target: 1, reward: { type: 'coins', amount: 40 } },
            { id: 'break_2_obstacles', description: '撞碎2个障碍物', type: 'interaction', target: 2, reward: { type: 'coins', amount: 50 } },
            { id: 'enter_3_speed_zones', description: '进入3次减速带', type: 'interaction', target: 3, reward: { type: 'coins', amount: 35 } },
            
            // 更多任务变体
            { id: 'score_500', description: '单局得分500+', type: 'score', target: 500, reward: { type: 'coins', amount: 100 } },
            { id: 'gourmet_map_400', description: '美食地图得分400+', type: 'score', target: 400, map: 'gourmet', reward: { type: 'skin', skin: 'golden' } },
            { id: 'avoid_5_negative', description: '避开5个负面物品', type: 'interaction', target: 5, reward: { type: 'coins', amount: 45 } },
            { id: 'play_10_minutes', description: '累计游戏时长10分钟', type: 'participation', target: 600, reward: { type: 'coins', amount: 70 } },
            { id: 'switch_5_skins', description: '切换5次皮肤', type: 'participation', target: 5, reward: { type: 'coins', amount: 25 } },
            { id: 'eat_20_foods', description: '1局内吃20个食物', type: 'score', target: 20, reward: { type: 'coins', amount: 55 } },
            { id: 'survive_2_minutes', description: '单局存活2分钟', type: 'participation', target: 120, reward: { type: 'coins', amount: 35 } }
        ];
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.checkDailyReset();
        this.generateDailyTasks();
        this.setupEventListeners();
    }
    
    loadData() {
        const savedData = localStorage.getItem('dailyTasks');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.completedTasks = data.completedTasks || [];
            this.streakDays = data.streakDays || 0;
            this.lastCompletedDate = data.lastCompletedDate ? new Date(data.lastCompletedDate) : null;
            this.coins = data.coins || 0;
            this.tempSkins = data.tempSkins || [];
        }
    }
    
    saveData() {
        const data = {
            completedTasks: this.completedTasks,
            streakDays: this.streakDays,
            lastCompletedDate: this.lastCompletedDate,
            coins: this.coins,
            tempSkins: this.tempSkins
        };
        localStorage.setItem('dailyTasks', JSON.stringify(data));
    }
    
    checkDailyReset() {
        const today = new Date().toDateString();
        const lastDate = this.lastCompletedDate ? this.lastCompletedDate.toDateString() : null;
        
        if (lastDate !== today) {
            // 新的一天，重置任务
            this.completedTasks = [];
            this.tasks = [];
            
            // 检查连续完成天数
            if (lastDate && this.isConsecutiveDay(lastDate, today)) {
                // 连续完成，保持或增加天数
                if (this.completedTasks.length === 3) {
                    this.streakDays++;
                }
            } else {
                // 不连续，重置天数
                this.streakDays = 0;
            }
            
            this.lastCompletedDate = new Date();
            this.saveData();
        }
    }
    
    isConsecutiveDay(lastDate, today) {
        const last = new Date(lastDate);
        const current = new Date(today);
        const diffTime = current - last;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays === 1;
    }
    
    generateDailyTasks() {
        if (this.tasks.length > 0) return; // 已有今日任务
        
        // 随机选择3个任务
        const shuffled = [...this.taskPool].sort(() => Math.random() - 0.5);
        this.tasks = shuffled.slice(0, 3).map(task => ({
            ...task,
            progress: 0,
            completed: false
        }));
        
        this.saveData();
    }
    
    setupEventListeners() {
        // 任务按钮
        document.getElementById('dailyTaskBtn')?.addEventListener('click', () => {
            this.showTaskPanel();
        });
        
        // 关闭任务面板
        document.getElementById('closeTaskBtn')?.addEventListener('click', () => {
            this.hideTaskPanel();
        });
        
        // 宝箱点击
        document.getElementById('treasureBox')?.addEventListener('click', () => {
            this.openTreasureBox();
        });
    }
    
    showTaskPanel() {
        const panel = document.getElementById('dailyTaskPanel');
        if (panel) {
            panel.classList.add('active');
            this.updateTaskDisplay();
        }
    }
    
    hideTaskPanel() {
        const panel = document.getElementById('dailyTaskPanel');
        if (panel) {
            panel.classList.remove('active');
        }
    }
    
    updateTaskDisplay() {
        // 更新任务进度
        const taskProgress = document.getElementById('taskProgress');
        if (taskProgress) {
            const completedCount = this.tasks.filter(task => task.completed).length;
            taskProgress.textContent = `${completedCount}/3`;
        }
        
        // 更新连续天数
        const streakDays = document.getElementById('streakDays');
        if (streakDays) {
            streakDays.textContent = this.streakDays;
        }
        
        // 更新任务列表
        const taskList = document.getElementById('taskList');
        if (taskList) {
            taskList.innerHTML = '';
            this.tasks.forEach(task => {
                const taskItem = this.createTaskItem(task);
                taskList.appendChild(taskItem);
            });
        }
        
        // 更新宝箱状态
        this.updateTreasureBox();
        
        // 更新任务徽章
        this.updateTaskBadge();
    }
    
    createTaskItem(task) {
        const item = document.createElement('div');
        item.className = 'task-item' + (task.completed ? ' completed' : '');
        
        const progress = Math.min(task.progress / task.target, 1);
        const rewardText = task.reward.type === 'coins' ? 
            `💰 ${task.reward.amount}` : 
            `🎨 ${task.reward.skin}`;
        
        item.innerHTML = `
            <div class="task-header">
                <div class="task-description">${task.description}</div>
                <div class="task-check">${task.completed ? '✔️' : ''}</div>
            </div>
            <div class="task-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress * 100}%"></div>
                </div>
                <div class="task-reward">${rewardText}</div>
            </div>
        `;
        
        if (task.completed) {
            item.style.opacity = '0.7';
            item.style.background = 'rgba(76, 175, 80, 0.18)';
            const fill = item.querySelector('.progress-fill');
            if (fill) fill.style.width = '100%';
        }
        
        return item;
    }
    
    updateTreasureBox() {
        const treasureBox = document.getElementById('treasureBox');
        const treasureStatus = document.getElementById('treasureStatus');
        
        if (this.streakDays >= 3) {
            treasureBox.classList.add('available');
            treasureStatus.textContent = '可领取';
        } else {
            treasureBox.classList.remove('available');
            treasureStatus.textContent = `还需 ${3 - this.streakDays} 天`;
        }
    }
    
    updateTaskBadge() {
        const badge = document.getElementById('taskBadge');
        if (badge) {
            const completedCount = this.tasks.filter(task => task.completed).length;
            badge.textContent = completedCount;
            badge.style.display = completedCount > 0 ? 'flex' : 'none';
        }
    }
    
    // 更新任务进度
    updateTaskProgress(taskId, amount = 1) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && !task.completed) {
            task.progress += amount;
            
            if (task.progress >= task.target) {
                task.completed = true;
                this.completeTask(task);
            }
            
            this.updateTaskDisplay();
            this.saveData();
        }
    }
    
    completeTask(task) {
        // 发放奖励
        if (task.reward.type === 'coins') {
            this.coins += task.reward.amount;
            this.showRewardNotification(`获得 ${task.reward.amount} 金币！`);
        } else if (task.reward.type === 'skin') {
            this.tempSkins.push({
                skin: task.reward.skin,
                expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24小时
            });
            this.showRewardNotification(`获得限时皮肤：${task.reward.skin}！`);
        }
        
        // 播放完成音效
        this.playSound('taskComplete');
        
        // 检查是否完成所有任务
        const allCompleted = this.tasks.every(t => t.completed);
        if (allCompleted) {
            this.streakDays++;
            this.showRewardNotification('完成所有任务！连续天数+1');
        }
        
        this.saveData();
    }
    
    showRewardNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'reward-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(76, 175, 80, 0.9);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 3000;
            animation: slideInRight 0.5s ease-out;
            font-family: 'Press Start 2P', monospace;
            font-size: 12px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 500);
        }, 2000);
    }
    
    openTreasureBox() {
        if (this.streakDays < 3) return;
        
        // 随机奖励
        const rewards = [
            { type: 'coins', amount: Math.floor(Math.random() * 101) + 100 }, // 100-200金币
            { type: 'skin', skin: 'special' }, // 特殊皮肤
            { type: 'fragment', amount: Math.floor(Math.random() * 3) + 1 } // 1-3个皮肤碎片
        ];
        
        const reward = rewards[Math.floor(Math.random() * rewards.length)];
        
        // 发放奖励
        if (reward.type === 'coins') {
            this.coins += reward.amount;
            this.showRewardNotification(`宝箱奖励：${reward.amount} 金币！`);
        } else if (reward.type === 'skin') {
            this.tempSkins.push({
                skin: reward.skin,
                expiresAt: Date.now() + 24 * 60 * 60 * 1000
            });
            this.showRewardNotification(`宝箱奖励：限时皮肤 ${reward.skin}！`);
        } else if (reward.type === 'fragment') {
            // 皮肤碎片逻辑
            this.showRewardNotification(`宝箱奖励：${reward.amount} 个皮肤碎片！`);
        }
        
        // 重置连续天数
        this.streakDays = 0;
        this.updateTaskDisplay();
        this.saveData();
        
        // 播放宝箱音效
        this.playSound('treasureOpen');
    }
    
    playSound(soundName) {
        // 播放音效的逻辑
        const audio = new Audio(`audio/sfx-${soundName}.mp3`);
        audio.volume = 0.5;
        audio.play().catch(e => console.log('音效播放失败:', e));
    }
    
    // 游戏事件处理
    onGameStart() {
        this.updateTaskProgress('play_2_games');
    }
    
    onMapSwitch() {
        this.updateTaskProgress('switch_3_maps');
    }
    
    onScoreUpdate(score, map) {
        this.updateTaskProgress('score_200');
        this.updateTaskProgress('score_500');
        
        if (map === 'main') {
            this.updateTaskProgress('main_map_300');
        } else if (map === 'gourmet') {
            this.updateTaskProgress('gourmet_map_400');
        }
    }
    
    onFoodEaten(foodType) {
        if (foodType.includes('large') || foodType.includes('watermelon') || foodType.includes('pizza') || foodType.includes('steak')) {
            this.updateTaskProgress('eat_10_large');
        }
        this.updateTaskProgress('eat_20_foods');
    }
    
    onTeleportUsed() {
        this.updateTaskProgress('use_teleport');
    }
    
    onObstacleBroken() {
        this.updateTaskProgress('break_2_obstacles');
    }
    
    onSpeedZoneEntered() {
        this.updateTaskProgress('enter_3_speed_zones');
    }
    
    onNegativeItemAvoided() {
        this.updateTaskProgress('avoid_5_negative');
    }
    
    onSkinSwitch() {
        this.updateTaskProgress('switch_5_skins');
    }
    
    onGameTimeUpdate(timeInSeconds) {
        this.updateTaskProgress('play_5_minutes', timeInSeconds);
        this.updateTaskProgress('play_10_minutes', timeInSeconds);
        this.updateTaskProgress('survive_2_minutes', timeInSeconds);
    }
    
    // 获取当前金币数量
    getCoins() {
        return this.coins;
    }
    
    // 消费金币
    spendCoins(amount) {
        if (this.coins >= amount) {
            this.coins -= amount;
            this.saveData();
            return true;
        }
        return false;
    }
    
    // 获取限时皮肤
    getTempSkins() {
        const now = Date.now();
        this.tempSkins = this.tempSkins.filter(skin => skin.expiresAt > now);
        this.saveData();
        return this.tempSkins;
    }
}

// 创建全局实例
window.dailyTaskManager = new DailyTaskManager();
