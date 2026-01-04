/**
 * Enemy - Enhanced Enemy System with State Machine
 * 
 * Complete enemy AI system with:
 * - Finite State Machine (IDLE, PATROL, HURT, DEAD)
 * - Edge detection to prevent falling
 * - Activation zones
 * - Stomp detection support
 * - Object pooling support
 * 
 * Enemy Types:
 * - Walker: Basic patrol left/right
 * - Jumper: Patrol with periodic jumps
 * - Flyer: Flying wave pattern
 */

import { GAME_CONFIG } from '../main.js';

// Enemy States
export const EnemyState = {
    IDLE: 'idle',
    PATROL: 'patrol',
    HURT: 'hurt',
    DEAD: 'dead'
};

// Enemy Types
export const EnemyType = {
    WALKER: 'walker',
    JUMPER: 'jumper',
    FLYER: 'flyer'
};

export class Enemy extends Phaser.Physics.Arcade.Sprite {
    /**
     * Create an enemy
     * @param {Phaser.Scene} scene - Game scene
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {string} type - Enemy type (walker, jumper, flyer)
     */
    constructor(scene, x, y, type = EnemyType.WALKER) {
        // Choose texture based on type
        const texture = type === EnemyType.FLYER ? 'flying_enemy' : 'enemy';
        super(scene, x, y, texture);
        
        // Add to scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Store type
        this.enemyType = type;
        
        // Initialize
        this.init();
    }

    /**
     * Initialize enemy properties
     */
    init() {
        // State machine
        this.state = EnemyState.IDLE;
        this.previousState = null;
        
        // Movement
        this.direction = Phaser.Math.Between(0, 1) === 0 ? -1 : 1;
        this.speed = GAME_CONFIG.ENEMY.PATROL_SPEED;
        this.originalSpeed = this.speed;
        
        // Flags
        this.isDead = false;
        this.isActivated = false;
        this.canBeStomped = true;
        
        // Activation distance
        this.activationDistance = 400;
        
        // Jump timer for jumper type
        this.jumpTimer = 0;
        this.jumpInterval = 2000 + Phaser.Math.Between(-500, 500);
        
        // Float properties for flyer
        this.startY = this.y;
        this.floatOffset = 0;
        this.floatSpeed = 2;
        this.floatAmplitude = 40;
        
        // Edge detection
        this.edgeCheckOffset = 20;
        
        // Setup physics
        this.setupPhysics();
        
        // Set scale
        this.setScale(1.3);

        // Visual indicator for state
        this.stateTimer = 0;
    }

    /**
     * Reset enemy for object pooling
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {string} type - Enemy type
     */
    reset(x, y, type = EnemyType.WALKER) {
        this.enemyType = type;
        
        // Change texture if needed
        const texture = type === EnemyType.FLYER ? 'flying_enemy' : 'enemy';
        this.setTexture(texture);
        
        // Reset state
        this.state = EnemyState.IDLE;
        this.isDead = false;
        this.isActivated = false;
        this.direction = Phaser.Math.Between(0, 1) === 0 ? -1 : 1;
        this.speed = this.originalSpeed;
        
        // Reset flyer properties
        this.startY = y;
        this.floatOffset = 0;
        
        // Reset physics
        this.setAlpha(1);
        this.setScale(1.3);
        this.setAngle(0);
        this.body.setAllowGravity(type !== EnemyType.FLYER);
        
        // Set position
        this.setPosition(x, y);
    }

    /**
     * Setup physics body
     */
    setupPhysics() {
        this.body.setSize(24, 24);
        this.body.setOffset(4, 4);
        
        // Flyers don't use gravity
        if (this.enemyType === EnemyType.FLYER) {
            this.body.setAllowGravity(false);
        }
        
        // Bounce off walls
        this.body.setBounce(0, 0);
    }

    /**
     * Change enemy state
     * @param {string} newState - New state
     */
    setState(newState) {
        if (this.state === newState) return;
        
        this.previousState = this.state;
        this.state = newState;
        this.stateTimer = 0;
        
        // State enter logic
        this.onStateEnter(newState);
    }

    /**
     * Handle state enter logic
     * @param {string} state - State being entered
     */
    onStateEnter(state) {
        switch (state) {
            case EnemyState.IDLE:
                this.body.setVelocityX(0);
                break;
                
            case EnemyState.PATROL:
                // Start moving
                break;
                
            case EnemyState.HURT:
                // Brief stun
                this.body.setVelocityX(0);
                this.setTint(0xff0000);
                break;
                
            case EnemyState.DEAD:
                this.onDeath();
                break;
        }
    }

    /**
     * Main update loop
     * @param {number} time - Current time
     * @param {number} delta - Delta time
     */
    update(time, delta) {
        if (this.isDead) return;
        
        // State timer
        this.stateTimer += delta;
        
        // Check activation
        this.checkActivation();
        
        // Update based on state
        switch (this.state) {
            case EnemyState.IDLE:
                this.updateIdle(delta);
                break;
                
            case EnemyState.PATROL:
                this.updatePatrol(delta);
                break;
                
            case EnemyState.HURT:
                this.updateHurt(delta);
                break;
        }
        
        // Update animation
        this.updateAnimation(delta);
    }

    /**
     * Check if enemy should activate
     */
    checkActivation() {
        if (this.isActivated) return;
        
        const player = this.scene.player;
        if (!player) return;
        
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y, 
            player.x, player.y
        );
        
        if (distance < this.activationDistance) {
            this.isActivated = true;
            this.setState(EnemyState.PATROL);
        }
    }

    /**
     * Update idle state
     */
    updateIdle(delta) {
        // Just wait for activation
        this.body.setVelocityX(0);
    }

    /**
     * Update patrol state
     */
    updatePatrol(delta) {
        switch (this.enemyType) {
            case EnemyType.WALKER:
                this.patrolWalker(delta);
                break;
                
            case EnemyType.JUMPER:
                this.patrolJumper(delta);
                break;
                
            case EnemyType.FLYER:
                this.patrolFlyer(delta);
                break;
        }
    }

    /**
     * Walker patrol behavior
     */
    patrolWalker(delta) {
        // Move in direction
        this.body.setVelocityX(this.direction * this.speed);
        
        // Check for walls
        if (this.body.blocked.left) {
            this.direction = 1;
        } else if (this.body.blocked.right) {
            this.direction = -1;
        }
        
        // Edge detection
        this.checkEdge();
        
        // Face direction
        this.setFlipX(this.direction > 0);
    }

    /**
     * Jumper patrol behavior
     */
    patrolJumper(delta) {
        // Base patrol
        this.patrolWalker(delta);
        
        // Jump timer
        this.jumpTimer += delta;
        
        if (this.jumpTimer >= this.jumpInterval && this.body.blocked.down) {
            this.body.setVelocityY(GAME_CONFIG.ENEMY.JUMP_ENEMY_FORCE);
            this.jumpTimer = 0;
            this.jumpInterval = 2000 + Phaser.Math.Between(-500, 500);
        }
    }

    /**
     * Flyer patrol behavior
     */
    patrolFlyer(delta) {
        // Horizontal movement
        this.body.setVelocityX(this.direction * this.speed * 0.7);
        
        // Vertical sine wave
        this.floatOffset += this.floatSpeed * (delta / 1000);
        const targetY = this.startY + Math.sin(this.floatOffset * Math.PI * 2) * this.floatAmplitude;
        this.body.setVelocityY((targetY - this.y) * 5);
        
        // Reverse at level bounds
        if (this.x < 50) {
            this.direction = 1;
        } else if (this.scene.levelWidth && this.x > this.scene.levelWidth - 50) {
            this.direction = -1;
        }
        
        // Face direction
        this.setFlipX(this.direction > 0);
    }

    /**
     * Check for platform edges (prevent falling)
     */
    checkEdge() {
        // Only check if on ground
        if (!this.body.blocked.down) return;
        
        // Get ground below in front of enemy
        const checkX = this.x + (this.direction * this.edgeCheckOffset);
        const checkY = this.y + 20;
        
        // Simple check - look for platforms below
        const platforms = this.scene.platforms;
        if (!platforms) return;
        
        let hasGround = false;
        
        platforms.getChildren().forEach(platform => {
            if (!platform.body) return;
            
            const bounds = platform.getBounds();
            if (checkX >= bounds.left && checkX <= bounds.right &&
                checkY >= bounds.top && checkY <= bounds.bottom) {
                hasGround = true;
            }
        });
        
        // Turn around if no ground ahead
        if (!hasGround) {
            this.direction *= -1;
        }
    }

    /**
     * Update hurt state
     */
    updateHurt(delta) {
        // Brief stun, then return to patrol
        if (this.stateTimer > 500) {
            this.clearTint();
            this.setState(EnemyState.PATROL);
        }
    }

    /**
     * Update visual animation
     */
    updateAnimation(delta) {
        // Walk animation using scale
        if (this.state === EnemyState.PATROL && this.enemyType !== EnemyType.FLYER) {
            const walkCycle = Math.sin(this.scene.time.now / 100) * 0.05;
            this.setScale(1.3, 1.3 + walkCycle);
        }
        
        // Wing flap for flyer
        if (this.enemyType === EnemyType.FLYER) {
            const flapScale = 1 + Math.sin(this.scene.time.now / 100) * 0.1;
            this.setScale(1.3, 1.3 * flapScale);
        }
    }

    /**
     * Take damage (e.g., from fireball)
     * @param {number} amount - Damage amount
     */
    takeDamage(amount = 1) {
        if (this.isDead) return;
        
        // Instant kill for now
        this.die();
    }

    /**
     * Stomp the enemy (player landed on top)
     * @returns {boolean} Whether stomp was successful
     */
    stomp() {
        if (this.isDead || !this.canBeStomped) return false;
        
        // Play stomp sound
        if (this.scene.audioManager) {
            this.scene.audioManager.play('stomp');
        }
        
        // Die
        this.die();
        
        return true;
    }

    /**
     * Kill the enemy
     */
    die() {
        if (this.isDead) return;
        
        this.isDead = true;
        this.setState(EnemyState.DEAD);
    }

    /**
     * Handle death logic
     */
    onDeath() {
        // Stop movement
        this.body.setVelocity(0, 0);
        this.body.setAllowGravity(false);
        this.body.enable = false;
        
        // Death animation
        this.scene.tweens.add({
            targets: this,
            scaleY: 0.2,
            alpha: 0,
            y: this.y + 10,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                // If using object pooling, release instead of destroy
                if (this._pooled && this.scene.enemyPool) {
                    this.scene.enemyPool.release(this);
                } else {
                    this.destroy();
                }
            }
        });
        
        // Create death particles
        this.createDeathParticles();
        
        // Score event
        this.scene.events.emit('enemyKilled', this);
    }

    /**
     * Create death particle effects
     */
    createDeathParticles() {
        // Use particle pool if available
        if (this.scene.particlePool) {
            this.scene.particlePool.emit(this.x, this.y, 6, {
                speed: 80,
                lifespan: 400,
                tint: 0x8b4513,
                gravity: 300
            });
        } else {
            // Fallback manual particles
            for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * Math.PI * 2;
                const particle = this.scene.add.image(this.x, this.y, 'particle')
                    .setScale(0.5)
                    .setTint(0x8b4513);
                
                this.scene.tweens.add({
                    targets: particle,
                    x: particle.x + Math.cos(angle) * 50,
                    y: particle.y + Math.sin(angle) * 50 - 30,
                    alpha: 0,
                    scale: 0,
                    duration: 400,
                    onComplete: () => particle.destroy()
                });
            }
        }
    }

    /**
     * Check if player is stomping this enemy
     * @param {Player} player - The player object
     * @returns {boolean} Whether this is a stomp
     */
    static isStompCollision(player, enemy) {
        if (enemy.isDead || !enemy.canBeStomped) return false;
        
        // Player must be falling
        if (player.body.velocity.y <= 0) return false;
        
        // Player's bottom must be above enemy's center
        const playerBottom = player.body.y + player.body.height;
        const enemyCenter = enemy.body.y + enemy.body.height / 2;
        
        return playerBottom <= enemyCenter + 10;
    }
}

/**
 * Handle collision between player and enemy
 * @param {Player} player - The player
 * @param {Enemy} enemy - The enemy
 * @param {Phaser.Scene} scene - The game scene
 */
export function handlePlayerEnemyCollision(player, enemy, scene) {
    if (enemy.isDead) return;
    
    // Check if stomp
    if (Enemy.isStompCollision(player, enemy)) {
        // Stomp the enemy
        enemy.stomp();
        
        // Bounce player
        player.body.setVelocityY(-250);
        
        // Score
        if (scene.events) {
            scene.events.emit('scoreUpdate', 100);
        }
        
        return 'stomp';
    } else {
        // Player gets hurt
        if (!player.isInvincible) {
            return 'hurt';
        }
    }
    
    return null;
}
