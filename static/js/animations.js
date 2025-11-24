// Advanced Animation System for Smooth Sprite Animations

class AnimationFrame {
    constructor(x, y, width, height, duration = 100) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.duration = duration;
    }
}

class Animation {
    constructor(name, frames, loop = true) {
        this.name = name;
        this.frames = frames;
        this.loop = loop;
        this.currentFrame = 0;
        this.elapsed = 0;
        this.finished = false;
    }

    update(deltaTime) {
        if (this.finished) return;

        this.elapsed += deltaTime;

        if (this.elapsed >= this.frames[this.currentFrame].duration) {
            this.elapsed = 0;
            this.currentFrame++;

            if (this.currentFrame >= this.frames.length) {
                if (this.loop) {
                    this.currentFrame = 0;
                } else {
                    this.currentFrame = this.frames.length - 1;
                    this.finished = true;
                }
            }
        }
    }

    getCurrentFrame() {
        return this.frames[this.currentFrame];
    }

    reset() {
        this.currentFrame = 0;
        this.elapsed = 0;
        this.finished = false;
    }
}

class AnimationController {
    constructor() {
        this.animations = new Map();
        this.currentAnimation = null;
        this.lastTime = Date.now();
    }

    addAnimation(animation) {
        this.animations.set(animation.name, animation);
    }

    play(name, force = false) {
        if (!force && this.currentAnimation && this.currentAnimation.name === name) {
            return;
        }

        const animation = this.animations.get(name);
        if (animation) {
            animation.reset();
            this.currentAnimation = animation;
        }
    }

    update() {
        const now = Date.now();
        const deltaTime = now - this.lastTime;
        this.lastTime = now;

        if (this.currentAnimation) {
            this.currentAnimation.update(deltaTime);
        }
    }

    getCurrentFrame() {
        return this.currentAnimation ? this.currentAnimation.getCurrentFrame() : null;
    }
}

// Screen effects for visual polish
class ScreenEffects {
    constructor() {
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        this.shakeX = 0;
        this.shakeY = 0;

        this.flashAlpha = 0;
        this.flashColor = '#FFFFFF';

        this.slowMotion = false;
        this.slowMotionFactor = 1.0;
        this.targetSlowMotion = 1.0;

        this.zoom = 1.0;
        this.targetZoom = 1.0;
        this.zoomSpeed = 0.05;

        this.vignette = 0;
        this.targetVignette = 0;

        this.chromaIntensity = 0;
    }

    shake(intensity = 10, duration = 300) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
    }

    flash(color = '#FFFFFF', intensity = 0.5) {
        this.flashColor = color;
        this.flashAlpha = intensity;
    }

    setSlowMotion(factor = 0.3, duration = 1000) {
        this.slowMotion = true;
        this.targetSlowMotion = factor;

        setTimeout(() => {
            this.targetSlowMotion = 1.0;
            setTimeout(() => {
                this.slowMotion = false;
            }, 500);
        }, duration);
    }

    setZoom(zoom = 1.2, duration = 500) {
        this.targetZoom = zoom;

        setTimeout(() => {
            this.targetZoom = 1.0;
        }, duration);
    }

    setVignette(intensity = 0.5) {
        this.targetVignette = intensity;
    }

    setChromaticAberration(intensity = 5) {
        this.chromaIntensity = intensity;
        setTimeout(() => {
            this.chromaIntensity = 0;
        }, 200);
    }

    update() {
        // Update shake
        if (this.shakeDuration > 0) {
            this.shakeDuration -= 16;
            this.shakeX = (Math.random() - 0.5) * this.shakeIntensity;
            this.shakeY = (Math.random() - 0.5) * this.shakeIntensity;
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
            this.shakeIntensity = 0;
        }

        // Update flash
        if (this.flashAlpha > 0) {
            this.flashAlpha -= 0.05;
            if (this.flashAlpha < 0) this.flashAlpha = 0;
        }

        // Update slow motion
        if (this.slowMotion) {
            this.slowMotionFactor += (this.targetSlowMotion - this.slowMotionFactor) * 0.1;
        }

        // Update zoom
        this.zoom += (this.targetZoom - this.zoom) * this.zoomSpeed;

        // Update vignette
        this.vignette += (this.targetVignette - this.vignette) * 0.1;

        // Update chromatic aberration
        if (this.chromaIntensity > 0) {
            this.chromaIntensity *= 0.9;
            if (this.chromaIntensity < 0.1) this.chromaIntensity = 0;
        }
    }

    applyPreEffects(ctx, canvas) {
        ctx.save();

        // Apply shake
        ctx.translate(this.shakeX, this.shakeY);

        // Apply zoom
        if (this.zoom !== 1.0) {
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            ctx.translate(centerX, centerY);
            ctx.scale(this.zoom, this.zoom);
            ctx.translate(-centerX, -centerY);
        }
    }

    applyPostEffects(ctx, canvas) {
        // Apply flash
        if (this.flashAlpha > 0) {
            ctx.fillStyle = this.flashColor;
            ctx.globalAlpha = this.flashAlpha;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = 1;
        }

        // Apply vignette
        if (this.vignette > 0) {
            const gradient = ctx.createRadialGradient(
                canvas.width / 2, canvas.height / 2, 0,
                canvas.width / 2, canvas.height / 2, canvas.width / 2
            );
            gradient.addColorStop(0, 'transparent');
            gradient.addColorStop(1, `rgba(0, 0, 0, ${this.vignette})`);
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.restore();
    }

    getSlowMotionFactor() {
        return this.slowMotionFactor;
    }
}

// Tween system for smooth transitions
class Tween {
    constructor(object, property, target, duration, easing = 'linear') {
        this.object = object;
        this.property = property;
        this.start = object[property];
        this.target = target;
        this.duration = duration;
        this.elapsed = 0;
        this.finished = false;
        this.easing = this.getEasingFunction(easing);
    }

    getEasingFunction(name) {
        const easings = {
            linear: t => t,
            easeInQuad: t => t * t,
            easeOutQuad: t => t * (2 - t),
            easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
            easeInCubic: t => t * t * t,
            easeOutCubic: t => (--t) * t * t + 1,
            easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
            easeInElastic: t => {
                const c4 = (2 * Math.PI) / 3;
                return t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4);
            },
            easeOutElastic: t => {
                const c4 = (2 * Math.PI) / 3;
                return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
            },
            easeOutBounce: t => {
                const n1 = 7.5625;
                const d1 = 2.75;
                if (t < 1 / d1) {
                    return n1 * t * t;
                } else if (t < 2 / d1) {
                    return n1 * (t -= 1.5 / d1) * t + 0.75;
                } else if (t < 2.5 / d1) {
                    return n1 * (t -= 2.25 / d1) * t + 0.9375;
                } else {
                    return n1 * (t -= 2.625 / d1) * t + 0.984375;
                }
            }
        };
        return easings[name] || easings.linear;
    }

    update(deltaTime) {
        if (this.finished) return false;

        this.elapsed += deltaTime;
        const progress = Math.min(this.elapsed / this.duration, 1);
        const easedProgress = this.easing(progress);

        this.object[this.property] = this.start + (this.target - this.start) * easedProgress;

        if (progress >= 1) {
            this.finished = true;
            return false;
        }

        return true;
    }
}

class TweenManager {
    constructor() {
        this.tweens = [];
    }

    add(tween) {
        this.tweens.push(tween);
        return tween;
    }

    to(object, property, target, duration, easing = 'linear') {
        const tween = new Tween(object, property, target, duration, easing);
        this.add(tween);
        return tween;
    }

    update(deltaTime) {
        this.tweens = this.tweens.filter(tween => tween.update(deltaTime));
    }

    clear() {
        this.tweens = [];
    }
}

// Background parallax system
class ParallaxLayer {
    constructor(image, speed, yOffset = 0) {
        this.image = image;
        this.speed = speed;
        this.x = 0;
        this.yOffset = yOffset;
    }

    update(cameraX) {
        this.x = -cameraX * this.speed;
    }

    draw(ctx, width, height) {
        if (!this.image || !this.image.complete) return;

        const imgWidth = this.image.width;
        const imgHeight = this.image.height;
        const scale = height / imgHeight;
        const scaledWidth = imgWidth * scale;

        // Draw repeating background
        const startX = Math.floor(this.x / scaledWidth) * scaledWidth;

        for (let x = startX; x < width; x += scaledWidth) {
            ctx.drawImage(this.image, x, this.yOffset, scaledWidth, height);
        }
    }
}

class ParallaxBackground {
    constructor() {
        this.layers = [];
        this.cameraX = 0;
    }

    addLayer(imageSrc, speed, yOffset = 0) {
        const img = new Image();
        img.src = imageSrc;
        this.layers.push(new ParallaxLayer(img, speed, yOffset));
    }

    update(cameraX) {
        this.cameraX = cameraX;
        this.layers.forEach(layer => layer.update(cameraX));
    }

    draw(ctx, width, height) {
        this.layers.forEach(layer => layer.draw(ctx, width, height));
    }
}
