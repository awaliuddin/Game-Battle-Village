// Power-up System for Enhanced Gameplay

class PowerUp extends Sprite {
    constructor(x, y, type) {
        super(x, y, 30, 30);
        this.type = type;
        this.velocityY = 2;
        this.rotation = 0;
        this.rotationSpeed = 0.1;
        this.pulse = 0;
        this.config = PowerUp.TYPES[type];
    }

    static TYPES = {
        RAPID_FIRE: {
            name: 'Rapid Fire',
            color: '#FF6B6B',
            duration: 10000,
            effect: 'rapidFire',
            icon: '🔥',
            description: 'Shoot arrows faster!'
        },
        MULTI_SHOT: {
            name: 'Multi Shot',
            color: '#4ECDC4',
            duration: 15000,
            effect: 'multiShot',
            icon: '⚡',
            description: 'Shoot 3 arrows at once!'
        },
        SHIELD: {
            name: 'Shield',
            color: '#FFD700',
            duration: 12000,
            effect: 'shield',
            icon: '🛡️',
            description: 'Invulnerability!'
        },
        DOUBLE_POINTS: {
            name: 'Double Points',
            color: '#95E1D3',
            duration: 20000,
            effect: 'doublePoints',
            icon: '💎',
            description: 'Double score!'
        },
        SLOW_TIME: {
            name: 'Slow Time',
            color: '#A8E6CF',
            duration: 8000,
            effect: 'slowTime',
            icon: '⏰',
            description: 'Slow down enemies!'
        },
        MEGA_ARROW: {
            name: 'Mega Arrow',
            color: '#FF8C94',
            duration: 10000,
            effect: 'megaArrow',
            icon: '🎯',
            description: 'Massive damage!'
        }
    };

    update() {
        super.update();
        this.rotation += this.rotationSpeed;
        this.pulse = Math.sin(Date.now() / 200) * 5;
        return this.y < 600;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.config.color;

        // Outer circle
        ctx.fillStyle = this.config.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2 + this.pulse, 0, Math.PI * 2);
        ctx.fill();

        // Inner circle
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.fill();

        // Icon
        ctx.shadowBlur = 0;
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.config.icon, 0, 0);

        ctx.restore();
    }
}

class PowerUpManager {
    constructor() {
        this.powerUps = [];
        this.activePowerUps = new Map();
        this.spawnTimer = 0;
        this.spawnInterval = 15000; // Spawn every 15 seconds
    }

    update(deltaTime) {
        // Spawn new power-ups
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnPowerUp();
        }

        // Update existing power-ups
        this.powerUps = this.powerUps.filter(powerUp => powerUp.update());

        // Update active power-up durations
        for (const [effect, data] of this.activePowerUps.entries()) {
            data.duration -= deltaTime;
            if (data.duration <= 0) {
                this.deactivatePowerUp(effect);
            }
        }
    }

    spawnPowerUp() {
        const types = Object.keys(PowerUp.TYPES);
        const type = types[Math.floor(Math.random() * types.length)];
        const x = Math.random() * 740 + 30;
        const powerUp = new PowerUp(x, -30, type);
        this.powerUps.push(powerUp);
    }

    checkCollision(player) {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            if (powerUp.collidesWith(player)) {
                this.activatePowerUp(powerUp);
                this.powerUps.splice(i, 1);
                return powerUp;
            }
        }
        return null;
    }

    activatePowerUp(powerUp) {
        const config = powerUp.config;
        this.activePowerUps.set(config.effect, {
            duration: config.duration,
            config: config
        });
    }

    deactivatePowerUp(effect) {
        this.activePowerUps.delete(effect);
    }

    isActive(effect) {
        return this.activePowerUps.has(effect);
    }

    getActivePowerUps() {
        return Array.from(this.activePowerUps.entries()).map(([effect, data]) => ({
            effect,
            ...data.config,
            remainingTime: data.duration
        }));
    }

    draw(ctx) {
        this.powerUps.forEach(powerUp => powerUp.draw(ctx));
    }

    clear() {
        this.powerUps = [];
        this.activePowerUps.clear();
    }
}

// Combo System
class ComboSystem {
    constructor() {
        this.hits = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.comboTimeout = 3000; // Reset combo after 3 seconds
        this.maxCombo = 0;
    }

    registerHit() {
        this.hits++;
        this.combo++;
        this.comboTimer = this.comboTimeout;

        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }

        return this.combo;
    }

    registerMiss() {
        this.resetCombo();
    }

    resetCombo() {
        this.combo = 0;
        this.comboTimer = 0;
    }

    update(deltaTime) {
        if (this.combo > 0 && this.comboTimer > 0) {
            this.comboTimer -= deltaTime;
            if (this.comboTimer <= 0) {
                this.resetCombo();
            }
        }
    }

    getMultiplier() {
        if (this.combo < 3) return 1;
        if (this.combo < 5) return 1.5;
        if (this.combo < 10) return 2;
        if (this.combo < 20) return 3;
        return 5;
    }

    getCombo() {
        return this.combo;
    }

    getMaxCombo() {
        return this.maxCombo;
    }
}

// Achievement System
class Achievement {
    constructor(id, name, description, condition, reward) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.condition = condition;
        this.reward = reward;
        this.unlocked = false;
        this.progress = 0;
    }

    check(stats) {
        if (this.unlocked) return false;

        if (this.condition(stats)) {
            this.unlocked = true;
            return true;
        }
        return false;
    }
}

class AchievementSystem {
    constructor() {
        this.achievements = [];
        this.initializeAchievements();
    }

    initializeAchievements() {
        this.achievements = [
            new Achievement(
                'first_blood',
                'First Blood',
                'Hit the warlord for the first time',
                (stats) => stats.hits >= 1,
                { coins: 10, xp: 50 }
            ),
            new Achievement(
                'sharpshooter',
                'Sharpshooter',
                'Achieve 80% accuracy',
                (stats) => stats.accuracy >= 80,
                { coins: 50, xp: 100 }
            ),
            new Achievement(
                'combo_master',
                'Combo Master',
                'Achieve a 10x combo',
                (stats) => stats.maxCombo >= 10,
                { coins: 100, xp: 200 }
            ),
            new Achievement(
                'survivor',
                'Survivor',
                'Survive 5 minutes',
                (stats) => stats.survivalTime >= 300000,
                { coins: 150, xp: 300 }
            ),
            new Achievement(
                'millionaire',
                'Millionaire',
                'Score 1,000,000 points',
                (stats) => stats.totalScore >= 1000000,
                { coins: 500, xp: 1000 }
            ),
            new Achievement(
                'collector',
                'Collector',
                'Collect 50 power-ups',
                (stats) => stats.powerUpsCollected >= 50,
                { coins: 200, xp: 400 }
            ),
            new Achievement(
                'untouchable',
                'Untouchable',
                'Complete a game without taking damage',
                (stats) => stats.damageTaken === 0 && stats.gamesCompleted >= 1,
                { coins: 300, xp: 600 }
            ),
            new Achievement(
                'rapid_fire',
                'Rapid Fire',
                'Shoot 100 arrows in one game',
                (stats) => stats.arrowsShot >= 100,
                { coins: 75, xp: 150 }
            )
        ];
    }

    checkAchievements(stats) {
        const newUnlocks = [];
        this.achievements.forEach(achievement => {
            if (achievement.check(stats)) {
                newUnlocks.push(achievement);
            }
        });
        return newUnlocks;
    }

    getAchievements() {
        return this.achievements;
    }

    getUnlockedCount() {
        return this.achievements.filter(a => a.unlocked).length;
    }

    getTotalCount() {
        return this.achievements.length;
    }
}

// Currency and Upgrade System
class CurrencySystem {
    constructor() {
        this.coins = 0;
        this.gems = 0;
        this.xp = 0;
        this.level = 1;
    }

    addCoins(amount) {
        this.coins += amount;
    }

    addGems(amount) {
        this.gems += amount;
    }

    addXP(amount) {
        this.xp += amount;
        this.checkLevelUp();
    }

    checkLevelUp() {
        const xpNeeded = this.getXPForNextLevel();
        if (this.xp >= xpNeeded) {
            this.level++;
            this.xp -= xpNeeded;
            return true;
        }
        return false;
    }

    getXPForNextLevel() {
        return this.level * 1000;
    }

    canAfford(cost, currency = 'coins') {
        if (currency === 'coins') return this.coins >= cost;
        if (currency === 'gems') return this.gems >= cost;
        return false;
    }

    spend(cost, currency = 'coins') {
        if (!this.canAfford(cost, currency)) return false;

        if (currency === 'coins') this.coins -= cost;
        if (currency === 'gems') this.gems -= cost;
        return true;
    }
}

class Upgrade {
    constructor(id, name, description, maxLevel, baseCost, costMultiplier, effect) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.maxLevel = maxLevel;
        this.baseCost = baseCost;
        this.costMultiplier = costMultiplier;
        this.currentLevel = 0;
        this.effect = effect;
    }

    getCost() {
        return Math.floor(this.baseCost * Math.pow(this.costMultiplier, this.currentLevel));
    }

    canUpgrade() {
        return this.currentLevel < this.maxLevel;
    }

    upgrade() {
        if (this.canUpgrade()) {
            this.currentLevel++;
            return true;
        }
        return false;
    }

    getEffectValue() {
        return this.effect(this.currentLevel);
    }
}

class UpgradeSystem {
    constructor() {
        this.upgrades = new Map();
        this.initializeUpgrades();
    }

    initializeUpgrades() {
        this.upgrades.set('damage', new Upgrade(
            'damage',
            'Arrow Damage',
            'Increase arrow damage',
            10,
            100,
            1.5,
            (level) => 1 + level * 0.2
        ));

        this.upgrades.set('fire_rate', new Upgrade(
            'fire_rate',
            'Fire Rate',
            'Shoot arrows faster',
            10,
            150,
            1.6,
            (level) => 1 - level * 0.05
        ));

        this.upgrades.set('health', new Upgrade(
            'health',
            'Max Health',
            'Increase maximum health',
            10,
            200,
            1.7,
            (level) => 5 + level
        ));

        this.upgrades.set('speed', new Upgrade(
            'speed',
            'Movement Speed',
            'Move faster',
            10,
            120,
            1.5,
            (level) => 5 + level * 0.5
        ));

        this.upgrades.set('coin_multiplier', new Upgrade(
            'coin_multiplier',
            'Coin Multiplier',
            'Earn more coins',
            5,
            500,
            2.0,
            (level) => 1 + level * 0.25
        ));
    }

    getUpgrade(id) {
        return this.upgrades.get(id);
    }

    getAllUpgrades() {
        return Array.from(this.upgrades.values());
    }

    purchaseUpgrade(id, currencySystem) {
        const upgrade = this.upgrades.get(id);
        if (!upgrade || !upgrade.canUpgrade()) return false;

        const cost = upgrade.getCost();
        if (currencySystem.spend(cost, 'coins')) {
            upgrade.upgrade();
            return true;
        }
        return false;
    }
}
