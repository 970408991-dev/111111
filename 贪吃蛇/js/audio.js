// 音效管理系统
class AudioManager {
    constructor() {
        this.sounds = {};
        this.bgmAudio = null;
        this.currentBGM = null;
        this.isMuted = false;
        this.bgmVolume = 0.7;
        this.sfxVolume = 0.8;
        this.vibrationEnabled = true;
        
        this.loadSettings();
        this.initializeAudio();
    }
    
    // 初始化音频
    initializeAudio() {
        // 创建音频上下文
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API not supported');
        }
        
        // 预加载音效
        this.preloadSounds();
        
        // 设置背景音乐
        this.bgmAudio = document.getElementById('bgmAudio');
        if (this.bgmAudio) {
            this.bgmAudio.volume = this.bgmVolume;
        }
    }
    
    // 预加载音效
    preloadSounds() {
        const soundFiles = {
            move: 'audio/sfx-move.mp3',
            eat: 'audio/sfx-eat.mp3',
            special: 'audio/sfx-special.mp3',
            negative: 'audio/sfx-negative.mp3',
            countdown: 'audio/sfx-countdown.mp3',
            newRecord: 'audio/sfx-new-record.mp3',
            unlock: 'audio/sfx-unlock.mp3',
            button: 'audio/sfx-button.mp3',
            pause: 'audio/sfx-pause.mp3',
            resume: 'audio/sfx-resume.mp3',
            gameOver: 'audio/sfx-game-over.mp3',
            victory: 'audio/sfx-victory.mp3'
        };
        
        Object.keys(soundFiles).forEach(key => {
            this.loadSound(key, soundFiles[key]);
        });
    }
    
    // 加载单个音效
    loadSound(key, src) {
        const audio = new Audio();
        audio.src = src;
        audio.preload = 'auto';
        audio.volume = this.sfxVolume;
        
        // 处理加载错误
        audio.addEventListener('error', () => {
            console.warn(`Failed to load sound: ${src}`);
        });
        
        this.sounds[key] = audio;
    }
    
    // 播放音效
    playSound(soundKey, options = {}) {
        if (this.isMuted || !this.sounds[soundKey]) return;
        
        const sound = this.sounds[soundKey];
        const volume = options.volume !== undefined ? options.volume : this.sfxVolume;
        
        // 克隆音频以避免重叠播放问题
        const audioClone = sound.cloneNode();
        audioClone.volume = volume;
        
        // 播放
        audioClone.play().catch(error => {
            console.warn(`Failed to play sound: ${soundKey}`, error);
        });
        
        // 清理
        audioClone.addEventListener('ended', () => {
            audioClone.remove();
        });
    }
    
    // 播放背景音乐
    playBGM(bgmKey) {
        if (this.isMuted || this.currentBGM === bgmKey) return;
        
        // 停止当前背景音乐
        this.stopBGM();
        
        // 设置新的背景音乐
        const bgmFiles = {
            'bgm-fruit': 'audio/bgm-fruit.mp3',
            'bgm-main': 'audio/bgm-main.mp3',
            'bgm-gourmet': 'audio/bgm-gourmet.mp3'
        };
        
        if (bgmFiles[bgmKey]) {
            this.bgmAudio.src = bgmFiles[bgmKey];
            this.bgmAudio.volume = this.bgmVolume;
            this.bgmAudio.loop = true;
            
            // 播放
            this.bgmAudio.play().then(() => {
                this.currentBGM = bgmKey;
            }).catch(error => {
                console.warn(`Failed to play BGM: ${bgmKey}`, error);
            });
        }
    }
    
    // 停止背景音乐
    stopBGM() {
        if (this.bgmAudio) {
            this.bgmAudio.pause();
            this.bgmAudio.currentTime = 0;
            this.currentBGM = null;
        }
    }
    
    // 暂停背景音乐
    pauseBGM() {
        if (this.bgmAudio && !this.bgmAudio.paused) {
            this.bgmAudio.pause();
        }
    }
    
    // 恢复背景音乐
    resumeBGM() {
        if (this.bgmAudio && this.bgmAudio.paused) {
            this.bgmAudio.play().catch(error => {
                console.warn('Failed to resume BGM', error);
            });
        }
    }
    
    // 设置静音
    setMuted(muted) {
        this.isMuted = muted;
        
        if (muted) {
            this.pauseBGM();
        } else {
            this.resumeBGM();
        }
        
        this.saveSettings();
    }
    
    // 设置背景音乐音量
    setBGMVolume(volume) {
        this.bgmVolume = Math.max(0, Math.min(1, volume));
        
        if (this.bgmAudio) {
            this.bgmAudio.volume = this.bgmVolume;
        }
        
        this.saveSettings();
    }
    
    // 设置音效音量
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        
        // 更新所有音效的音量
        Object.values(this.sounds).forEach(sound => {
            sound.volume = this.sfxVolume;
        });
        
        this.saveSettings();
    }
    
    // 设置震动反馈
    setVibrationEnabled(enabled) {
        this.vibrationEnabled = enabled;
        this.saveSettings();
    }
    
    // 触发震动反馈
    vibrate(pattern = [100]) {
        if (!this.vibrationEnabled || !navigator.vibrate) return;
        
        navigator.vibrate(pattern);
    }
    
    // 播放游戏音效
    playGameSound(type, data = {}) {
        switch(type) {
            case 'move':
                this.playSound('move', { volume: 0.3 });
                break;
            case 'eat':
                this.playSound('eat', { volume: 0.6 });
                this.vibrate([50]);
                break;
            case 'special':
                this.playSound('special', { volume: 0.8 });
                this.vibrate([100, 50, 100]);
                break;
            case 'negative':
                this.playSound('negative', { volume: 0.7 });
                this.vibrate([200]);
                break;
            case 'countdown':
                this.playSound('countdown', { volume: 0.5 });
                break;
            case 'newRecord':
                this.playSound('newRecord', { volume: 1.0 });
                this.vibrate([100, 50, 100, 50, 200]);
                break;
            case 'unlock':
                this.playSound('unlock', { volume: 0.8 });
                this.vibrate([100, 50, 100]);
                break;
            case 'button':
                this.playSound('button', { volume: 0.4 });
                break;
            case 'pause':
                this.playSound('pause', { volume: 0.5 });
                break;
            case 'resume':
                this.playSound('resume', { volume: 0.5 });
                break;
            case 'gameOver':
                this.playSound('gameOver', { volume: 0.7 });
                this.vibrate([300]);
                break;
            case 'victory':
                this.playSound('victory', { volume: 0.8 });
                this.vibrate([100, 50, 100, 50, 100, 50, 200]);
                break;
        }
    }
    
    // 播放倒计时音效
    playCountdownSound(seconds) {
        if (seconds <= 3 && seconds > 0) {
            this.playGameSound('countdown');
        }
    }
    
    // 播放食物音效
    playFoodSound(foodType) {
        if (foodType.includes('special') || foodType.includes('rainbow') || 
            foodType.includes('golden') || foodType.includes('magic')) {
            this.playGameSound('special');
        } else {
            this.playGameSound('eat');
        }
    }
    
    // 播放负面物品音效
    playNegativeSound(negativeType) {
        if (negativeType === 'bomb') {
            this.playGameSound('negative');
        } else {
            this.playGameSound('negative');
        }
    }
    
    // 播放状态效果音效
    playStatusEffectSound(effect) {
        switch(effect) {
            case 'slow':
                this.playSound('negative', { volume: 0.3 });
                break;
            case 'dizzy':
                this.playSound('negative', { volume: 0.5 });
                break;
            case 'invincible':
                this.playSound('special', { volume: 0.4 });
                break;
            case 'speedBoost':
                this.playSound('special', { volume: 0.6 });
                break;
        }
    }
    
    // 播放UI音效
    playUISound(action) {
        switch(action) {
            case 'buttonClick':
                this.playGameSound('button');
                break;
            case 'screenSwitch':
                this.playSound('button', { volume: 0.3 });
                break;
            case 'menuOpen':
                this.playSound('button', { volume: 0.4 });
                break;
            case 'menuClose':
                this.playSound('button', { volume: 0.3 });
                break;
        }
    }
    
    // 播放环境音效
    playAmbientSound(type) {
        switch(type) {
            case 'leaves':
                // 树叶飘落音效
                this.playSound('move', { volume: 0.1 });
                break;
            case 'steam':
                // 蒸汽音效
                this.playSound('move', { volume: 0.2 });
                break;
            case 'sparkles':
                // 闪烁音效
                this.playSound('special', { volume: 0.1 });
                break;
        }
    }
    
    // 创建音效序列
    playSoundSequence(sounds) {
        sounds.forEach((sound, index) => {
            setTimeout(() => {
                this.playGameSound(sound.type, sound.options);
            }, sound.delay || index * 200);
        });
    }
    
    // 播放庆祝音效序列
    playCelebrationSequence() {
        const sequence = [
            { type: 'victory', delay: 0 },
            { type: 'special', delay: 500 },
            { type: 'victory', delay: 1000 },
            { type: 'special', delay: 1500 },
            { type: 'victory', delay: 2000 }
        ];
        
        this.playSoundSequence(sequence);
    }
    
    // 播放解锁音效序列
    playUnlockSequence() {
        const sequence = [
            { type: 'unlock', delay: 0 },
            { type: 'special', delay: 300 },
            { type: 'victory', delay: 600 }
        ];
        
        this.playSoundSequence(sequence);
    }
    
    // 播放游戏开始音效序列
    playGameStartSequence() {
        const sequence = [
            { type: 'countdown', delay: 0 },
            { type: 'countdown', delay: 1000 },
            { type: 'countdown', delay: 2000 },
            { type: 'special', delay: 3000 }
        ];
        
        this.playSoundSequence(sequence);
    }
    
    // 播放游戏结束音效序列
    playGameEndSequence(isNewRecord = false) {
        if (isNewRecord) {
            this.playCelebrationSequence();
        } else {
            this.playGameSound('gameOver');
        }
    }
    
    // 创建音效淡入效果
    fadeInSound(soundKey, duration = 1000) {
        const sound = this.sounds[soundKey];
        if (!sound) return;
        
        sound.volume = 0;
        sound.play();
        
        const startTime = Date.now();
        const fadeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            sound.volume = progress * this.sfxVolume;
            
            if (progress >= 1) {
                clearInterval(fadeInterval);
            }
        }, 50);
    }
    
    // 创建音效淡出效果
    fadeOutSound(soundKey, duration = 1000) {
        const sound = this.sounds[soundKey];
        if (!sound) return;
        
        const startVolume = sound.volume;
        const startTime = Date.now();
        
        const fadeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            sound.volume = startVolume * (1 - progress);
            
            if (progress >= 1) {
                sound.pause();
                sound.currentTime = 0;
                clearInterval(fadeInterval);
            }
        }, 50);
    }
    
    // 创建背景音乐淡入效果
    fadeInBGM(duration = 2000) {
        if (!this.bgmAudio) return;
        
        this.bgmAudio.volume = 0;
        this.bgmAudio.play();
        
        const startTime = Date.now();
        const fadeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            this.bgmAudio.volume = progress * this.bgmVolume;
            
            if (progress >= 1) {
                clearInterval(fadeInterval);
            }
        }, 50);
    }
    
    // 创建背景音乐淡出效果
    fadeOutBGM(duration = 1000) {
        if (!this.bgmAudio) return;
        
        const startVolume = this.bgmAudio.volume;
        const startTime = Date.now();
        
        const fadeInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            this.bgmAudio.volume = startVolume * (1 - progress);
            
            if (progress >= 1) {
                this.bgmAudio.pause();
                clearInterval(fadeInterval);
            }
        }, 50);
    }
    
    // 获取音频状态
    getAudioStatus() {
        return {
            isMuted: this.isMuted,
            bgmVolume: this.bgmVolume,
            sfxVolume: this.sfxVolume,
            vibrationEnabled: this.vibrationEnabled,
            currentBGM: this.currentBGM,
            isBGMPlaying: this.bgmAudio && !this.bgmAudio.paused
        };
    }
    
    // 保存设置
    saveSettings() {
        const settings = {
            isMuted: this.isMuted,
            bgmVolume: this.bgmVolume,
            sfxVolume: this.sfxVolume,
            vibrationEnabled: this.vibrationEnabled
        };
        
        localStorage.setItem('audioSettings', JSON.stringify(settings));
    }
    
    // 加载设置
    loadSettings() {
        const saved = localStorage.getItem('audioSettings');
        if (saved) {
            try {
                const settings = JSON.parse(saved);
                this.isMuted = settings.isMuted || false;
                this.bgmVolume = settings.bgmVolume || 0.7;
                this.sfxVolume = settings.sfxVolume || 0.8;
                this.vibrationEnabled = settings.vibrationEnabled !== false;
            } catch (error) {
                console.warn('Failed to load audio settings');
            }
        }
    }
    
    // 重置设置
    resetSettings() {
        this.isMuted = false;
        this.bgmVolume = 0.7;
        this.sfxVolume = 0.8;
        this.vibrationEnabled = true;
        
        this.saveSettings();
        this.updateUI();
    }
    
    // 更新UI
    updateUI() {
        // 更新音量滑块
        const bgmSlider = document.getElementById('bgmVolume');
        const sfxSlider = document.getElementById('sfxVolume');
        const vibrationToggle = document.getElementById('vibrationToggle');
        
        if (bgmSlider) {
            bgmSlider.value = this.bgmVolume * 100;
            const bgmValue = document.getElementById('bgmVolumeValue');
            if (bgmValue) {
                bgmValue.textContent = Math.round(this.bgmVolume * 100) + '%';
            }
        }
        
        if (sfxSlider) {
            sfxSlider.value = this.sfxVolume * 100;
            const sfxValue = document.getElementById('sfxVolumeValue');
            if (sfxValue) {
                sfxValue.textContent = Math.round(this.sfxVolume * 100) + '%';
            }
        }
        
        if (vibrationToggle) {
            vibrationToggle.checked = this.vibrationEnabled;
        }
    }
    
    // 处理用户交互（解锁音频上下文）
    enableAudio() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    // 清理资源
    cleanup() {
        this.stopBGM();
        
        Object.values(this.sounds).forEach(sound => {
            sound.pause();
            sound.src = '';
        });
        
        if (this.audioContext) {
            this.audioContext.close();
        }
    }
}

