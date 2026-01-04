/**
 * ObjectPool - Reusable Object Pool System
 * 
 * Provides efficient object reuse to avoid garbage collection
 * and improve performance, especially on mobile devices.
 * 
 * Usage:
 *   const enemyPool = new ObjectPool(scene, Enemy, 10);
 *   const enemy = enemyPool.get(x, y, 'patrol');
 *   enemyPool.release(enemy);
 */

export class ObjectPool {
    /**
     * Create a new object pool
     * @param {Phaser.Scene} scene - The scene that owns this pool
     * @param {Function} ClassType - The class constructor to pool
     * @param {number} initialSize - Initial pool size
     * @param {string} group - Optional physics group name
     */
    constructor(scene, ClassType, initialSize = 10, group = null) {
        this.scene = scene;
        this.ClassType = ClassType;
        this.pool = [];
        this.active = [];
        this.group = group;
        
        // Pre-populate the pool
        this.expand(initialSize);
    }

    /**
     * Expand the pool by creating new objects
     * @param {number} count - Number of objects to add
     */
    expand(count) {
        for (let i = 0; i < count; i++) {
            const obj = this.createObject();
            obj.setActive(false);
            obj.setVisible(false);
            this.pool.push(obj);
        }
    }

    /**
     * Create a new object instance
     * @returns {Object} New object instance
     */
    createObject() {
        // Create with dummy position, will be set when retrieved
        const obj = new this.ClassType(this.scene, -1000, -1000);
        obj._pooled = true;
        return obj;
    }

    /**
     * Get an object from the pool
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {...any} args - Additional arguments for reset/init
     * @returns {Object} Pooled object
     */
    get(x, y, ...args) {
        let obj;
        
        // Try to get from inactive pool
        if (this.pool.length > 0) {
            obj = this.pool.pop();
        } else {
            // Pool exhausted, create new object
            console.log(`[ObjectPool] Pool exhausted, creating new ${this.ClassType.name}`);
            obj = this.createObject();
        }
        
        // Activate the object
        obj.setActive(true);
        obj.setVisible(true);
        obj.setPosition(x, y);
        
        // Enable physics body if exists
        if (obj.body) {
            obj.body.enable = true;
            obj.body.reset(x, y);
        }
        
        // Call reset method if available
        if (typeof obj.reset === 'function') {
            obj.reset(x, y, ...args);
        }
        
        // Track as active
        this.active.push(obj);
        
        return obj;
    }

    /**
     * Release an object back to the pool
     * @param {Object} obj - Object to release
     */
    release(obj) {
        if (!obj || !obj._pooled) return;
        
        // Remove from active list
        const index = this.active.indexOf(obj);
        if (index > -1) {
            this.active.splice(index, 1);
        }
        
        // Deactivate
        obj.setActive(false);
        obj.setVisible(false);
        
        // Disable physics body
        if (obj.body) {
            obj.body.enable = false;
            obj.body.stop();
        }
        
        // Move off-screen
        obj.setPosition(-1000, -1000);
        
        // Return to pool
        this.pool.push(obj);
    }

    /**
     * Release all active objects back to pool
     */
    releaseAll() {
        while (this.active.length > 0) {
            this.release(this.active[0]);
        }
    }

    /**
     * Get count of available objects in pool
     * @returns {number} Available count
     */
    getAvailable() {
        return this.pool.length;
    }

    /**
     * Get count of active objects
     * @returns {number} Active count
     */
    getActive() {
        return this.active.length;
    }

    /**
     * Get all active objects
     * @returns {Array} Active objects
     */
    getActiveObjects() {
        return this.active;
    }

    /**
     * Destroy the pool and all objects
     */
    destroy() {
        this.releaseAll();
        
        this.pool.forEach(obj => {
            if (obj.destroy) obj.destroy();
        });
        
        this.pool = [];
        this.active = [];
    }
}

/**
 * ParticlePool - Specialized pool for particle effects
 */
export class ParticlePool {
    constructor(scene, texture, initialSize = 50) {
        this.scene = scene;
        this.texture = texture;
        this.particles = [];
        this.activeParticles = [];
        
        // Pre-create particles
        for (let i = 0; i < initialSize; i++) {
            const particle = scene.add.image(-1000, -1000, texture)
                .setActive(false)
                .setVisible(false);
            particle._pooled = true;
            this.particles.push(particle);
        }
    }

    /**
     * Emit particles at position
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} count - Number of particles
     * @param {Object} config - Particle configuration
     */
    emit(x, y, count = 5, config = {}) {
        const {
            speed = 100,
            lifespan = 500,
            scale = 1,
            tint = 0xffffff,
            gravity = 300,
            spread = Math.PI * 2
        } = config;

        for (let i = 0; i < count; i++) {
            const particle = this.getParticle();
            if (!particle) break;

            const angle = (i / count) * spread - spread / 2;
            const velocityX = Math.cos(angle) * speed * (0.5 + Math.random() * 0.5);
            const velocityY = Math.sin(angle) * speed * (0.5 + Math.random() * 0.5);

            particle.setPosition(x, y);
            particle.setScale(scale);
            particle.setTint(tint);
            particle.setAlpha(1);
            particle.setActive(true);
            particle.setVisible(true);

            // Store velocity data
            particle._vx = velocityX;
            particle._vy = velocityY;
            particle._gravity = gravity;
            particle._lifespan = lifespan;
            particle._elapsed = 0;

            this.activeParticles.push(particle);
        }
    }

    /**
     * Get a particle from the pool
     */
    getParticle() {
        if (this.particles.length > 0) {
            return this.particles.pop();
        }
        // Create new if pool empty
        const particle = this.scene.add.image(-1000, -1000, this.texture)
            .setActive(false)
            .setVisible(false);
        particle._pooled = true;
        return particle;
    }

    /**
     * Update all active particles
     * @param {number} delta - Time delta in ms
     */
    update(delta) {
        const dt = delta / 1000;

        for (let i = this.activeParticles.length - 1; i >= 0; i--) {
            const particle = this.activeParticles[i];
            
            particle._elapsed += delta;
            particle._vy += particle._gravity * dt;
            
            particle.x += particle._vx * dt;
            particle.y += particle._vy * dt;
            
            // Fade out
            const progress = particle._elapsed / particle._lifespan;
            particle.setAlpha(1 - progress);
            particle.setScale(particle.scaleX * (1 - progress * 0.3));

            // Release when lifespan exceeded
            if (particle._elapsed >= particle._lifespan) {
                this.releaseParticle(particle);
                this.activeParticles.splice(i, 1);
            }
        }
    }

    /**
     * Release a particle back to pool
     */
    releaseParticle(particle) {
        particle.setActive(false);
        particle.setVisible(false);
        particle.setPosition(-1000, -1000);
        this.particles.push(particle);
    }

    /**
     * Release all particles
     */
    releaseAll() {
        while (this.activeParticles.length > 0) {
            const particle = this.activeParticles.pop();
            this.releaseParticle(particle);
        }
    }

    /**
     * Destroy the pool
     */
    destroy() {
        this.releaseAll();
        this.particles.forEach(p => p.destroy());
        this.particles = [];
    }
}
