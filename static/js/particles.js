// Advanced Particle System for Award-Winning Visual Effects

class Particle {
    constructor(x, y, config = {}) {
        this.x = x;
        this.y = y;
        this.vx = config.vx || (Math.random() - 0.5) * 10;
        this.vy = config.vy || (Math.random() - 0.5) * 10;
        this.life = config.life || 1.0;
        this.decay = config.decay || 0.02;
        this.size = config.size || Math.random() * 5 + 2;
        this.color = config.color || `hsl(${Math.random() * 60 + 15}, 100%, 50%)`;
        this.gravity = config.gravity || 0.1;
        this.friction = config.friction || 0.98;
        this.glow = config.glow || true;
        this.shape = config.shape || 'circle'; // circle, square, star, spark
        this.rotation = config.rotation || 0;
        this.rotationSpeed = config.rotationSpeed || (Math.random() - 0.5) * 0.2;
    }

    update() {
        this.vy += this.gravity;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.rotation += this.rotationSpeed;
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;

        if (this.glow) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
        }

        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        switch(this.shape) {
            case 'circle':
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'square':
                ctx.fillStyle = this.color;
                ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
                break;
            case 'star':
                this.drawStar(ctx, 0, 0, 5, this.size, this.size/2);
                break;
            case 'spark':
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-this.size, 0);
                ctx.lineTo(this.size, 0);
                ctx.stroke();
                break;
        }

        ctx.restore();
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }

        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    // Explosion effect
    createExplosion(x, y, intensity = 20, color = null) {
        for (let i = 0; i < intensity; i++) {
            const angle = (Math.PI * 2 * i) / intensity;
            const speed = Math.random() * 8 + 4;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                decay: 0.015,
                size: Math.random() * 6 + 3,
                color: color || `hsl(${Math.random() * 60 + 15}, 100%, 50%)`,
                gravity: 0.2,
                friction: 0.95,
                shape: Math.random() > 0.5 ? 'circle' : 'square'
            }));
        }
    }

    // Arrow trail effect
    createArrowTrail(x, y) {
        for (let i = 0; i < 3; i++) {
            this.particles.push(new Particle(x, y, {
                vx: (Math.random() - 0.5) * 2,
                vy: Math.random() * 2,
                life: 0.6,
                decay: 0.04,
                size: Math.random() * 3 + 1,
                color: `hsla(200, 100%, 70%, ${Math.random()})`,
                gravity: 0,
                friction: 0.9,
                shape: 'spark'
            }));
        }
    }

    // Hit sparkle effect
    createHitSparkle(x, y) {
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.8,
                decay: 0.025,
                size: Math.random() * 4 + 2,
                color: `hsl(${Math.random() * 60 + 40}, 100%, 60%)`,
                gravity: -0.1,
                friction: 0.92,
                shape: 'star',
                rotationSpeed: (Math.random() - 0.5) * 0.4
            }));
        }
    }

    // Smoke effect
    createSmoke(x, y, amount = 10) {
        for (let i = 0; i < amount; i++) {
            this.particles.push(new Particle(x, y, {
                vx: (Math.random() - 0.5) * 3,
                vy: -Math.random() * 2 - 1,
                life: 1.0,
                decay: 0.01,
                size: Math.random() * 15 + 10,
                color: `rgba(${100 + Math.random() * 50}, ${100 + Math.random() * 50}, ${100 + Math.random() * 50}, 0.6)`,
                gravity: -0.05,
                friction: 0.98,
                glow: false,
                shape: 'circle'
            }));
        }
    }

    // Power-up collection effect
    createPowerUpEffect(x, y, color = '#FFD700') {
        for (let i = 0; i < 30; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 3;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                decay: 0.02,
                size: Math.random() * 5 + 2,
                color: color,
                gravity: -0.05,
                friction: 0.94,
                shape: 'star',
                rotationSpeed: (Math.random() - 0.5) * 0.3
            }));
        }
    }

    // Combo effect
    createComboEffect(x, y, comboLevel) {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181'];
        const color = colors[Math.min(comboLevel - 1, colors.length - 1)];

        for (let i = 0; i < comboLevel * 5; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3,
                life: 1.2,
                decay: 0.015,
                size: Math.random() * 6 + 3,
                color: color,
                gravity: 0.1,
                friction: 0.96,
                shape: 'star',
                rotationSpeed: (Math.random() - 0.5) * 0.5
            }));
        }
    }

    // Critical hit effect
    createCriticalHit(x, y) {
        // Ring expansion
        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            const speed = 12;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.6,
                decay: 0.03,
                size: 4,
                color: '#FF0000',
                gravity: 0,
                friction: 0.85,
                shape: 'spark'
            }));
        }

        // Stars
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 4;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                decay: 0.02,
                size: Math.random() * 8 + 4,
                color: '#FFD700',
                gravity: 0.2,
                friction: 0.93,
                shape: 'star',
                rotationSpeed: (Math.random() - 0.5) * 0.6
            }));
        }
    }

    // Bomb trail effect
    createBombTrail(x, y) {
        for (let i = 0; i < 2; i++) {
            this.particles.push(new Particle(x, y, {
                vx: (Math.random() - 0.5),
                vy: -Math.random() * 2,
                life: 0.8,
                decay: 0.03,
                size: Math.random() * 8 + 4,
                color: `rgba(${200 + Math.random() * 55}, ${Math.random() * 50}, 0, 0.7)`,
                gravity: 0.05,
                friction: 0.95,
                glow: true,
                shape: 'circle'
            }));
        }
    }

    update() {
        this.particles = this.particles.filter(particle => particle.update());
    }

    draw(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }

    clear() {
        this.particles = [];
    }
}

// Weather effect - Rain
class RainEffect {
    constructor(width, height) {
        this.drops = [];
        this.width = width;
        this.height = height;
        this.intensity = 50;
        this.enabled = false;
    }

    initialize() {
        for (let i = 0; i < this.intensity; i++) {
            this.drops.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                length: Math.random() * 15 + 10,
                speed: Math.random() * 5 + 5,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }

    update() {
        if (!this.enabled) return;

        this.drops.forEach(drop => {
            drop.y += drop.speed;
            drop.x += 1; // Slight wind effect

            if (drop.y > this.height) {
                drop.y = -drop.length;
                drop.x = Math.random() * this.width;
            }
        });
    }

    draw(ctx) {
        if (!this.enabled) return;

        ctx.save();
        ctx.strokeStyle = 'rgba(174, 194, 224, 0.5)';
        ctx.lineWidth = 1;

        this.drops.forEach(drop => {
            ctx.globalAlpha = drop.opacity;
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x, drop.y + drop.length);
            ctx.stroke();
        });

        ctx.restore();
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.enabled && this.drops.length === 0) {
            this.initialize();
        }
    }
}

// Floating text effect for scores, combos, etc.
class FloatingText {
    constructor(x, y, text, config = {}) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.vy = config.vy || -2;
        this.life = config.life || 1.0;
        this.decay = config.decay || 0.02;
        this.fontSize = config.fontSize || 24;
        this.color = config.color || '#FFD700';
        this.outline = config.outline || true;
        this.scale = config.scale || 1;
        this.scaleSpeed = config.scaleSpeed || 0.02;
        this.maxScale = config.maxScale || 1.5;
    }

    update() {
        this.y += this.vy;
        this.life -= this.decay;

        if (this.scale < this.maxScale) {
            this.scale += this.scaleSpeed;
        }

        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.font = `bold ${this.fontSize * this.scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (this.outline) {
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            ctx.strokeText(this.text, this.x, this.y);
        }

        ctx.fillStyle = this.color;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

class FloatingTextManager {
    constructor() {
        this.texts = [];
    }

    addText(x, y, text, config) {
        this.texts.push(new FloatingText(x, y, text, config));
    }

    addScore(x, y, score) {
        this.addText(x, y, `+${score}`, {
            color: '#FFD700',
            fontSize: 20,
            vy: -1.5,
            scaleSpeed: 0.03
        });
    }

    addCombo(x, y, combo) {
        this.addText(x, y, `${combo}x COMBO!`, {
            color: '#FF6B6B',
            fontSize: 28,
            vy: -2,
            scaleSpeed: 0.04,
            maxScale: 2
        });
    }

    addCritical(x, y) {
        this.addText(x, y, 'CRITICAL!', {
            color: '#FF0000',
            fontSize: 32,
            vy: -2.5,
            scaleSpeed: 0.05,
            maxScale: 2.5
        });
    }

    update() {
        this.texts = this.texts.filter(text => text.update());
    }

    draw(ctx) {
        this.texts.forEach(text => text.draw(ctx));
    }

    clear() {
        this.texts = [];
    }
}
