// Enhanced Award-Winning Game with All Systems Integrated

class EnhancedGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();

        // Initialize game state
        this.isGameStarted = false;
        this.isPaused = false;
        this.lastTime = Date.now();

        // Initialize all game systems
        this.particleSystem = new ParticleSystem();
        this.floatingTextManager = new FloatingTextManager();
        this.screenEffects = new ScreenEffects();
        this.tweenManager = new TweenManager();
        this.rainEffect = new RainEffect(800, 600);

        this.powerUpManager = new PowerUpManager();
        this.comboSystem = new ComboSystem();
        this.achievementSystem = new AchievementSystem();
        this.currencySystem = new CurrencySystem();
        this.upgradeSystem = new UpgradeSystem();

        this.waveManager = new WaveManager();
        this.difficultyManager = new DifficultyManager();

        // Game stats
        this.stats = {
            hits: 0,
            misses: 0,
            accuracy: 0,
            totalScore: 0,
            maxCombo: 0,
            survivalTime: 0,
            powerUpsCollected: 0,
            arrowsShot: 0,
            damageTaken: 0,
            gamesCompleted: 0
        };

        // Settings
        this.settings = {
            particlesEnabled: true,
            screenShakeEnabled: true,
            musicVolume: 0.7,
            sfxVolume: 0.8
        };

        // Setup splash screen handlers
        this.setupSplashScreen();

        // Initialize game components
        this.initializeGameComponents();

        // Setup keyboard controls
        this.setupControls();
    }

    setupSplashScreen() {
        const playButton = document.getElementById('play-button');
        playButton.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('login-modal').classList.add('visible');
        });
    }

    initializeGameComponents() {
        this.player = new Player(380, 500);
        this.score = 0;

        this.keys = {};
        this.isTouchDevice = 'ontouchstart' in window;
        this.touchControls = {
            leftPressed: false,
            rightPressed: false
        };

        this.villageBackground = new Image();
        this.villageBackground.src = '/static/assets/village.svg';

        this.setupEventListeners();

        if (typeof audioManager !== 'undefined') {
            audioManager.initialize();
        }

        this.updateHighScores();
    }

    setupControls() {
        // Pause key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isGameStarted) {
                this.togglePause();
            }
        });
    }

    startGame() {
        if (!window.authManager.getCurrentUser()) {
            document.getElementById('login-modal').classList.add('visible');
            return;
        }

        document.getElementById('splash-screen').classList.add('hidden');
        this.isGameStarted = true;
        this.isPaused = false;

        // Reset game state
        this.resetGame();

        // Start game loop
        this.gameLoop();

        if (this.isTouchDevice) {
            this.setupTouchControls();
        }
    }

    setupCanvas() {
        const resizeCanvas = () => {
            const container = document.getElementById('game-container');
            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;

            const aspectRatio = 800 / 600;
            let width = containerWidth;
            let height = containerWidth / aspectRatio;

            if (height > containerHeight) {
                height = containerHeight;
                width = containerHeight * aspectRatio;
            }

            this.canvas.width = width;
            this.canvas.height = height;

            this.scale = {
                x: width / 800,
                y: height / 600
            };
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === ' ' && this.isGameStarted && !this.isPaused) {
                this.player.shoot();
                this.stats.arrowsShot++;
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        if (this.isTouchDevice) {
            this.setupTouchControls();
        }

        window.addEventListener('click', () => {
            if (audioManager) audioManager.initialize();
        });
    }

    setupTouchControls() {
        const touchControls = document.createElement('div');
        touchControls.id = 'touch-controls';
        touchControls.innerHTML = `
            <div class="move-controls">
                <div class="control-button" id="moveLeft">←</div>
                <div class="control-button" id="moveRight">→</div>
            </div>
            <div class="control-button" id="shoot">🏹</div>
        `;
        document.getElementById('game-container').appendChild(touchControls);

        const leftBtn = document.getElementById('moveLeft');
        leftBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touchControls.leftPressed = true;
        });
        leftBtn.addEventListener('touchend', () => {
            this.touchControls.leftPressed = false;
        });

        const rightBtn = document.getElementById('moveRight');
        rightBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touchControls.rightPressed = true;
        });
        rightBtn.addEventListener('touchend', () => {
            this.touchControls.rightPressed = false;
        });

        const shootBtn = document.getElementById('shoot');
        shootBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (!this.isPaused) {
                this.player.shoot();
                this.stats.arrowsShot++;
            }
        });
    }

    update() {
        if (this.isPaused) return;

        const now = Date.now();
        const deltaTime = now - this.lastTime;
        this.lastTime = now;

        // Apply slow motion from screen effects
        const effectiveDeltaTime = deltaTime * this.screenEffects.getSlowMotionFactor();

        // Update player movement
        const speed = this.player.speed * (this.powerUpManager.isActive('slowTime') ? 1.5 : 1);
        if ((this.keys['ArrowLeft'] || this.touchControls.leftPressed) && this.player.x > 0) {
            this.player.x -= speed;
        }
        if ((this.keys['ArrowRight'] || this.touchControls.rightPressed) && this.player.x < 800 - this.player.width) {
            this.player.x += speed;
        }

        // Update game systems
        this.waveManager.update(effectiveDeltaTime);
        this.powerUpManager.update(effectiveDeltaTime);
        this.comboSystem.update(effectiveDeltaTime);
        this.difficultyManager.update(effectiveDeltaTime);
        this.particleSystem.update();
        this.floatingTextManager.update();
        this.screenEffects.update();
        this.tweenManager.update(effectiveDeltaTime);
        this.rainEffect.update();

        // Check power-up collection
        const collectedPowerUp = this.powerUpManager.checkCollision(this.player);
        if (collectedPowerUp) {
            this.handlePowerUpCollection(collectedPowerUp);
        }

        // Update arrows
        this.updateArrows();

        // Update enemy projectiles and collisions
        this.updateEnemyProjectiles();

        // Update stats
        this.stats.survivalTime = this.difficultyManager.getSurvivalTime();
        this.stats.maxCombo = Math.max(this.stats.maxCombo, this.comboSystem.getCombo());
        this.stats.accuracy = this.stats.arrowsShot > 0 ?
            (this.stats.hits / this.stats.arrowsShot * 100).toFixed(1) : 0;

        // Check achievements
        const newAchievements = this.achievementSystem.checkAchievements(this.stats);
        newAchievements.forEach(achievement => this.showAchievementNotification(achievement));

        // Update UI
        this.updateUI();
    }

    updateArrows() {
        const enemies = this.waveManager.getEnemies();

        for (let i = this.player.arrows.length - 1; i >= 0; i--) {
            const arrow = this.player.arrows[i];
            arrow.update();

            // Create trail effect
            if (this.settings.particlesEnabled) {
                this.particleSystem.createArrowTrail(arrow.x + arrow.width / 2, arrow.y);
            }

            // Check collision with enemies
            let hit = false;
            for (let j = 0; j < enemies.length; j++) {
                const enemy = enemies[j];
                if (arrow.collidesWith(enemy)) {
                    hit = true;

                    // Apply damage
                    const isCritical = Math.random() < 0.15; // 15% critical chance
                    const damage = isCritical ? 2 : 1;
                    const isDead = enemy.takeDamage(damage);

                    // Register hit
                    this.stats.hits++;
                    const combo = this.comboSystem.registerHit();

                    // Calculate score
                    const baseScore = isCritical ? 200 : 100;
                    const comboMultiplier = this.comboSystem.getMultiplier();
                    const powerUpMultiplier = this.powerUpManager.isActive('doublePoints') ? 2 : 1;
                    const finalScore = Math.floor(baseScore * comboMultiplier * powerUpMultiplier);

                    this.score += finalScore;
                    this.stats.totalScore += finalScore;

                    // Visual effects
                    if (this.settings.particlesEnabled) {
                        if (isCritical) {
                            this.particleSystem.createCriticalHit(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                            this.floatingTextManager.addCritical(enemy.x + enemy.width / 2, enemy.y);
                            this.screenEffects.flash('#FF0000', 0.3);
                            this.screenEffects.setSlowMotion(0.5, 300);
                        } else {
                            this.particleSystem.createHitSparkle(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                        }

                        if (combo >= 3) {
                            this.particleSystem.createComboEffect(enemy.x + enemy.width / 2, enemy.y, combo);
                            this.showComboDisplay(combo);
                        }
                    }

                    this.floatingTextManager.addScore(enemy.x + enemy.width / 2, enemy.y, finalScore);

                    if (this.settings.screenShakeEnabled) {
                        this.screenEffects.shake(isCritical ? 15 : 8, isCritical ? 400 : 200);
                    }

                    if (audioManager) {
                        audioManager.playHitSound();
                    }

                    // Handle enemy death
                    if (isDead) {
                        const scoreReward = enemy.config.scoreValue;
                        this.score += scoreReward;
                        this.stats.totalScore += scoreReward;

                        if (this.settings.particlesEnabled) {
                            this.particleSystem.createExplosion(
                                enemy.x + enemy.width / 2,
                                enemy.y + enemy.height / 2,
                                30,
                                enemy.config.color
                            );
                            this.particleSystem.createSmoke(
                                enemy.x + enemy.width / 2,
                                enemy.y + enemy.height / 2,
                                15
                            );
                        }

                        this.floatingTextManager.addScore(enemy.x + enemy.width / 2, enemy.y, scoreReward);
                        this.waveManager.removeEnemy(j);

                        if (this.settings.screenShakeEnabled) {
                            this.screenEffects.shake(20, 500);
                        }
                        this.screenEffects.flash('#FFD700', 0.2);
                    }

                    this.player.arrows.splice(i, 1);
                    break;
                }
            }

            // Remove arrows off screen
            if (!hit && arrow.y < 0) {
                this.player.arrows.splice(i, 1);
                this.stats.misses++;
                this.comboSystem.registerMiss();
            }
        }
    }

    updateEnemyProjectiles() {
        const projectiles = this.waveManager.getAllProjectiles();

        projectiles.forEach((projectile, index) => {
            // Create bomb trail
            if (this.settings.particlesEnabled) {
                this.particleSystem.createBombTrail(projectile.x, projectile.y);
            }

            // Check collision with player
            if (projectile.collidesWith(this.player)) {
                if (!this.powerUpManager.isActive('shield')) {
                    this.player.health--;
                    this.stats.damageTaken++;

                    if (this.settings.particlesEnabled) {
                        this.particleSystem.createExplosion(projectile.x, projectile.y, 20, '#FF6B6B');
                    }

                    if (this.settings.screenShakeEnabled) {
                        this.screenEffects.shake(25, 600);
                    }
                    this.screenEffects.flash('#FF0000', 0.4);

                    if (audioManager) {
                        audioManager.playDamageSound();
                    }

                    if (this.player.health <= 0) {
                        this.gameOver();
                    }
                }

                // Remove projectile
                projectiles.splice(index, 1);
            }
        });
    }

    handlePowerUpCollection(powerUp) {
        this.stats.powerUpsCollected++;

        if (this.settings.particlesEnabled) {
            this.particleSystem.createPowerUpEffect(
                powerUp.x + powerUp.width / 2,
                powerUp.y + powerUp.height / 2,
                powerUp.config.color
            );
        }

        this.screenEffects.flash(powerUp.config.color, 0.3);
        this.floatingTextManager.addText(
            powerUp.x + powerUp.width / 2,
            powerUp.y,
            powerUp.config.name,
            { color: powerUp.config.color, fontSize: 24 }
        );
    }

    draw() {
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Apply screen effects (zoom, shake)
        this.screenEffects.applyPreEffects(this.ctx, this.canvas);

        // Scale everything
        this.ctx.scale(this.scale.x, this.scale.y);

        // Draw background
        if (this.villageBackground.complete) {
            this.ctx.drawImage(this.villageBackground, 0, 0, 800, 600);
        }

        // Draw rain effect
        this.rainEffect.draw(this.ctx);

        // Draw game objects
        this.player.draw(this.ctx);
        this.waveManager.getEnemies().forEach(enemy => enemy.draw(this.ctx));
        this.player.arrows.forEach(arrow => arrow.draw(this.ctx));
        this.powerUpManager.draw(this.ctx);

        // Draw particles and floating text
        if (this.settings.particlesEnabled) {
            this.particleSystem.draw(this.ctx);
        }
        this.floatingTextManager.draw(this.ctx);

        // Draw health
        this.drawHealth();

        // Apply post effects (flash, vignette)
        this.screenEffects.applyPostEffects(this.ctx, this.canvas);

        this.ctx.restore();

        // Update score display
        document.getElementById('score').textContent = `Score: ${this.score.toLocaleString()}`;
    }

    drawHealth() {
        const heartImage = new Image();
        heartImage.src = '/static/assets/heart.svg';

        const heartSize = 20;
        const spacing = 25;
        const yOffset = 10;

        if (heartImage.complete) {
            // Player health
            for (let i = 0; i < this.player.health; i++) {
                this.ctx.drawImage(heartImage, 10 + i * spacing, yOffset, heartSize, heartSize);
            }
        }
    }

    updateUI() {
        // Update wave display
        document.getElementById('wave-display').textContent = `Wave: ${this.waveManager.getCurrentWave()}`;

        // Update active power-ups display
        const activePowerUpsDiv = document.getElementById('active-powerups');
        const activePowerUps = this.powerUpManager.getActivePowerUps();

        activePowerUpsDiv.innerHTML = activePowerUps.map(powerUp => `
            <div class="powerup-indicator">
                ${powerUp.icon} ${powerUp.name} - ${Math.ceil(powerUp.remainingTime / 1000)}s
            </div>
        `).join('');
    }

    showComboDisplay(combo) {
        const comboDisplay = document.getElementById('combo-display');
        comboDisplay.textContent = `${combo}x COMBO!`;
        comboDisplay.style.display = 'block';
        comboDisplay.style.opacity = '0';
        comboDisplay.style.animation = 'none';

        setTimeout(() => {
            comboDisplay.style.animation = 'comboPopup 1s ease-out';
        }, 10);

        setTimeout(() => {
            comboDisplay.style.display = 'none';
        }, 1000);
    }

    showAchievementNotification(achievement) {
        const notification = document.getElementById('achievement-notification');
        document.getElementById('achievement-name').textContent = achievement.name;
        document.getElementById('achievement-desc').textContent = achievement.description;

        notification.style.top = '20px';

        setTimeout(() => {
            notification.style.top = '-200px';
        }, 4000);

        // Award rewards
        this.currencySystem.addCoins(achievement.reward.coins);
        this.currencySystem.addXP(achievement.reward.xp);
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        const pauseMenu = document.getElementById('pause-menu');

        if (this.isPaused) {
            pauseMenu.classList.add('visible');
        } else {
            pauseMenu.classList.remove('visible');
        }
    }

    resumeGame() {
        this.isPaused = false;
        document.getElementById('pause-menu').classList.remove('visible');
        this.lastTime = Date.now();
    }

    showSettings() {
        document.getElementById('settings-panel').classList.add('visible');
    }

    closeSettings() {
        document.getElementById('settings-panel').classList.remove('visible');

        // Apply settings
        this.settings.musicVolume = document.getElementById('music-volume').value / 100;
        this.settings.sfxVolume = document.getElementById('sfx-volume').value / 100;
        this.settings.particlesEnabled = document.getElementById('particles-enabled').checked;
        this.settings.screenShakeEnabled = document.getElementById('screen-shake').checked;
    }

    quitToMenu() {
        this.isGameStarted = false;
        this.isPaused = false;
        document.getElementById('pause-menu').classList.remove('visible');
        document.getElementById('splash-screen').classList.remove('hidden');
        this.resetGame();
    }

    gameOver() {
        const finalScore = this.score;
        const maxCombo = this.stats.maxCombo;
        const accuracy = this.stats.accuracy;

        alert(`Game Over!\n\nFinal Score: ${finalScore.toLocaleString()}\nMax Combo: ${maxCombo}x\nAccuracy: ${accuracy}%\nWave: ${this.waveManager.getCurrentWave()}`);

        this.saveScore();
        this.quitToMenu();
    }

    saveScore() {
        const gameStats = {
            score: this.score,
            playerHealth: this.player.health,
            warlordHealth: 0,
            arrowsShot: this.stats.arrowsShot,
            hits: this.stats.hits
        };

        fetch('/api/scores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(gameStats)
        })
            .then(() => this.updateHighScores())
            .catch(err => console.error('Error saving score:', err));
    }

    resetGame() {
        this.player.health = 5;
        this.player.x = 380;
        this.player.arrows = [];
        this.score = 0;

        this.waveManager.reset();
        this.difficultyManager.reset();
        this.powerUpManager.clear();
        this.particleSystem.clear();
        this.floatingTextManager.clear();
        this.comboSystem.resetCombo();

        this.stats = {
            hits: 0,
            misses: 0,
            accuracy: 0,
            totalScore: 0,
            maxCombo: 0,
            survivalTime: 0,
            powerUpsCollected: 0,
            arrowsShot: 0,
            damageTaken: 0,
            gamesCompleted: 0
        };

        this.lastTime = Date.now();
    }

    updateHighScores() {
        fetch('/api/scores')
            .then(response => response.json())
            .then(scores => {
                const scoresList = document.getElementById('scores-list');
                scoresList.innerHTML = scores.map((score, index) => `
                    <div class="score-entry">
                        <span style="color: ${index < 3 ? '#FFD700' : 'white'}; font-weight: ${index < 3 ? 'bold' : 'normal'};">
                            #${index + 1} - ${score.score.toLocaleString()} points
                        </span>
                        <small style="display: block; opacity: 0.7;">
                            ${new Date(score.created_at).toLocaleDateString()}
                        </small>
                    </div>
                `).join('');
            })
            .catch(err => console.error('Error fetching scores:', err));
    }

    gameLoop() {
        if (!this.isGameStarted) return;

        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

window.onload = () => {
    window.game = new EnhancedGame();
};
