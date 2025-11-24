// Enhanced Enemy System with Multiple Types and Boss Battles

class Enemy extends Sprite {
    constructor(x, y, width, height, config) {
        super(x, y, width, height);
        this.config = config;
        this.health = config.health;
        this.maxHealth = config.health;
        this.speed = config.speed;
        this.direction = 1;
        this.attackCooldown = 0;
        this.sprite = new Image();
        if (config.spriteSrc) {
            this.sprite.src = config.spriteSrc;
        }
        this.projectiles = [];
    }

    update() {
        // Movement pattern
        if (this.config.movementPattern === 'horizontal') {
            this.x += this.speed * this.direction;
            if (this.x > 700 || this.x < 20) {
                this.direction *= -1;
            }
        } else if (this.config.movementPattern === 'sine') {
            this.x += this.speed * this.direction;
            this.y += Math.sin(Date.now() / 500) * 2;
            if (this.x > 700 || this.x < 20) {
                this.direction *= -1;
            }
        } else if (this.config.movementPattern === 'circle') {
            const centerX = 400;
            const centerY = 150;
            const radius = 100;
            const angle = Date.now() / 1000;
            this.x = centerX + Math.cos(angle) * radius;
            this.y = centerY + Math.sin(angle) * radius;
        }

        // Attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }

        // Update projectiles
        this.projectiles.forEach(proj => proj.update());
        this.projectiles = this.projectiles.filter(proj => proj.y < 600 && proj.y > 0);
    }

    draw(ctx) {
        if (this.sprite.complete) {
            ctx.save();
            if (this.direction < 0) {
                ctx.scale(-1, 1);
                ctx.drawImage(this.sprite, -this.x - this.width, this.y, this.width, this.height);
            } else {
                ctx.drawImage(this.sprite, this.x, this.y, this.width, this.height);
            }
            ctx.restore();
        } else {
            // Fallback rectangle
            ctx.fillStyle = this.config.color || '#FF0000';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }

        // Draw health bar
        this.drawHealthBar(ctx);

        // Draw projectiles
        this.projectiles.forEach(proj => proj.draw(ctx));
    }

    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 5;
        const barX = this.x;
        const barY = this.y - 10;

        // Background
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Health
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#4ECDC4' : '#FF6B6B';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

        // Border
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    attack() {
        if (this.attackCooldown <= 0 && this.config.attack) {
            const projectiles = this.config.attack(this);
            this.projectiles.push(...projectiles);
            this.attackCooldown = this.config.attackCooldown || 60;
        }
    }

    takeDamage(damage) {
        this.health -= damage;
        return this.health <= 0;
    }
}

// Different enemy types
const ENEMY_TYPES = {
    SCOUT: {
        name: 'Scout',
        health: 3,
        speed: 4,
        movementPattern: 'horizontal',
        color: '#FFB6C1',
        spriteSrc: '/static/assets/warlord.svg',
        attackCooldown: 120,
        scoreValue: 50,
        attack: (enemy) => {
            return [new EnemyProjectile(enemy.x + enemy.width / 2, enemy.y + enemy.height, 0, 3, 'small')];
        }
    },
    SOLDIER: {
        name: 'Soldier',
        health: 5,
        speed: 2.5,
        movementPattern: 'sine',
        color: '#FF6B6B',
        spriteSrc: '/static/assets/warlord.svg',
        attackCooldown: 90,
        scoreValue: 100,
        attack: (enemy) => {
            return [new EnemyProjectile(enemy.x + enemy.width / 2, enemy.y + enemy.height, 0, 4, 'medium')];
        }
    },
    TANK: {
        name: 'Tank',
        health: 15,
        speed: 1.5,
        movementPattern: 'horizontal',
        color: '#8B4513',
        spriteSrc: '/static/assets/warlord.svg',
        attackCooldown: 150,
        scoreValue: 250,
        attack: (enemy) => {
            return [
                new EnemyProjectile(enemy.x + enemy.width / 2 - 15, enemy.y + enemy.height, 0, 3, 'large'),
                new EnemyProjectile(enemy.x + enemy.width / 2 + 15, enemy.y + enemy.height, 0, 3, 'large')
            ];
        }
    },
    ASSASSIN: {
        name: 'Assassin',
        health: 4,
        speed: 6,
        movementPattern: 'sine',
        color: '#4B0082',
        spriteSrc: '/static/assets/warlord.svg',
        attackCooldown: 60,
        scoreValue: 150,
        attack: (enemy) => {
            return [
                new EnemyProjectile(enemy.x + enemy.width / 2, enemy.y + enemy.height, -2, 4, 'small'),
                new EnemyProjectile(enemy.x + enemy.width / 2, enemy.y + enemy.height, 0, 5, 'small'),
                new EnemyProjectile(enemy.x + enemy.width / 2, enemy.y + enemy.height, 2, 4, 'small')
            ];
        }
    },
    BOSS: {
        name: 'Boss',
        health: 50,
        speed: 2,
        movementPattern: 'circle',
        color: '#8B008B',
        spriteSrc: '/static/assets/warlord.svg',
        attackCooldown: 45,
        scoreValue: 1000,
        attack: (enemy) => {
            const projectiles = [];
            for (let i = 0; i < 8; i++) {
                const angle = (Math.PI * 2 * i) / 8;
                const vx = Math.cos(angle) * 3;
                const vy = Math.sin(angle) * 3;
                projectiles.push(new EnemyProjectile(
                    enemy.x + enemy.width / 2,
                    enemy.y + enemy.height / 2,
                    vx,
                    vy,
                    'boss'
                ));
            }
            return projectiles;
        }
    }
};

class EnemyProjectile extends Sprite {
    constructor(x, y, vx, vy, type = 'small') {
        const sizes = {
            small: 8,
            medium: 12,
            large: 16,
            boss: 20
        };
        const size = sizes[type] || 8;
        super(x - size/2, y, size, size);
        this.velocityX = vx;
        this.velocityY = vy;
        this.type = type;
        this.sprite = new Image();
        this.sprite.src = '/static/assets/bomb.svg';
        this.rotation = 0;
        this.rotationSpeed = 0.1;
    }

    update() {
        super.update();
        this.rotation += this.rotationSpeed;
    }

    draw(ctx) {
        if (this.sprite.complete) {
            ctx.save();
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            ctx.rotate(this.rotation);
            ctx.drawImage(this.sprite, -this.width / 2, -this.height / 2, this.width, this.height);
            ctx.restore();
        } else {
            ctx.fillStyle = '#FF4500';
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

class WaveManager {
    constructor() {
        this.wave = 0;
        this.enemies = [];
        this.waveDelay = 5000;
        this.waveTimer = this.waveDelay;
        this.enemiesPerWave = 3;
        this.bossWaveInterval = 5;
    }

    update(deltaTime) {
        // Update wave timer
        if (this.enemies.length === 0) {
            this.waveTimer -= deltaTime;
            if (this.waveTimer <= 0) {
                this.startNextWave();
                this.waveTimer = this.waveDelay;
            }
        }

        // Update enemies
        this.enemies.forEach(enemy => {
            enemy.update();
            enemy.attack();
        });
    }

    startNextWave() {
        this.wave++;
        this.enemies = [];

        // Boss wave
        if (this.wave % this.bossWaveInterval === 0) {
            this.spawnBoss();
        } else {
            this.spawnNormalWave();
        }
    }

    spawnBoss() {
        const boss = new Enemy(360, 50, 120, 90, ENEMY_TYPES.BOSS);
        this.enemies.push(boss);
    }

    spawnNormalWave() {
        const enemyCount = this.enemiesPerWave + Math.floor(this.wave / 3);
        const types = ['SCOUT', 'SOLDIER', 'TANK', 'ASSASSIN'];

        for (let i = 0; i < enemyCount; i++) {
            const typeIndex = Math.min(
                Math.floor(this.wave / 2),
                types.length - 1
            );
            const availableTypes = types.slice(0, typeIndex + 1);
            const type = availableTypes[Math.floor(Math.random() * availableTypes.length)];
            const config = ENEMY_TYPES[type];

            const x = Math.random() * 600 + 100;
            const y = Math.random() * 100 + 50;

            const enemy = new Enemy(x, y, 80, 60, config);
            this.enemies.push(enemy);
        }
    }

    removeEnemy(index) {
        if (index >= 0 && index < this.enemies.length) {
            const enemy = this.enemies[index];
            this.enemies.splice(index, 1);
            return enemy.config.scoreValue;
        }
        return 0;
    }

    getEnemies() {
        return this.enemies;
    }

    getAllProjectiles() {
        return this.enemies.flatMap(enemy => enemy.projectiles);
    }

    getCurrentWave() {
        return this.wave;
    }

    reset() {
        this.wave = 0;
        this.enemies = [];
        this.waveTimer = this.waveDelay;
    }
}

// Difficulty scaling system
class DifficultyManager {
    constructor() {
        this.difficulty = 1.0;
        this.survivalTime = 0;
    }

    update(deltaTime) {
        this.survivalTime += deltaTime;

        // Increase difficulty over time
        const minutes = Math.floor(this.survivalTime / 60000);
        this.difficulty = 1.0 + (minutes * 0.2);
    }

    getEnemyHealthMultiplier() {
        return this.difficulty;
    }

    getEnemySpeedMultiplier() {
        return Math.min(1.0 + (this.difficulty - 1.0) * 0.5, 2.0);
    }

    getScoreMultiplier() {
        return this.difficulty;
    }

    getSurvivalTime() {
        return this.survivalTime;
    }

    reset() {
        this.difficulty = 1.0;
        this.survivalTime = 0;
    }
}
