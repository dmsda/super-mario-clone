/**
 * Player - Main Character Class
 * 
 * Handles all player-related functionality:
 * - Movement (left/right)
 * - Jumping (single and double jump)
 * - Physics (gravity, acceleration, friction)
 * - Animation states
 * - Damage and invincibility
 * - Power-up effects
 */

import { GAME_CONFIG } from '../main.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player');
        
        // Add to scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Initialize player state
        this.initState();
        
        // Setup physics properties
        this.setupPhysics();
        
        // Setup scale
        this.setScale(1.5);
    }

    /**
     * Initialize player state variables
     */
    initState() {
        // Movement state
        this.isGrounded = false;
        this.canDoubleJump = true;
        this.hasDoubleJumped = false;
        
        // Invincibility state
        this.isInvincible = false;
        this.invincibilityTimer = null;
        
        // Power-up state
        this.activePowerUp = null;
        this.powerUpTimer = null;
        this.baseSpeed = GAME_CONFIG.PLAYER.SPEED;
        this.baseJumpForce = GAME_CONFIG.PLAYER.JUMP_FORCE;
        
        // Input control
        this.disableInput = false;
        
        // Animation state
        this.currentAnim = 'idle';
        
        // Moving platform reference
        this.onMovingPlatform = null;
    }

    /**
     * Setup physics properties
     */
    setupPhysics() {
        // Body size (slightly smaller than sprite for better feel)
        this.body.setSize(20, 28);
        this.body.setOffset(6, 4);
        
        // Physics properties
        this.body.setMaxVelocity(400, 600);
        this.body.setDragX(GAME_CONFIG.PLAYER.FRICTION);
    }

    /**
     * Handle player movement based on input
     * @param {boolean} isLeft - Is left input pressed
     * @param {boolean} isRight - Is right input pressed
     * @param {boolean} isJump - Is jump input pressed
     */
    move(isLeft, isRight, isJump) {
        if (this.disableInput) return;
        
        // Check if grounded
        this.isGrounded = this.body.blocked.down || this.body.touching.down;
        
        // Reset double jump when grounded
        if (this.isGrounded) {
            this.canDoubleJump = true;
            this.hasDoubleJumped = false;
        }
        
        // Horizontal movement with acceleration
        const speed = this.activePowerUp === 'speed' ? this.baseSpeed * 1.5 : this.baseSpeed;
        const acceleration = GAME_CONFIG.PLAYER.ACCELERATION;
        
        if (isLeft) {
            this.body.setAccelerationX(-acceleration);
            this.setFlipX(true);
            if (this.isGrounded) this.updateAnimation('run');
        } else if (isRight) {
            this.body.setAccelerationX(acceleration);
            this.setFlipX(false);
            if (this.isGrounded) this.updateAnimation('run');
        } else {
            this.body.setAccelerationX(0);
            
            // Apply friction when not moving
            if (Math.abs(this.body.velocity.x) < 10) {
                this.body.setVelocityX(0);
            }
            
            if (this.isGrounded) this.updateAnimation('idle');
        }
        
        // Clamp horizontal velocity
        if (this.body.velocity.x > speed) {
            this.body.setVelocityX(speed);
        } else if (this.body.velocity.x < -speed) {
            this.body.setVelocityX(-speed);
        }
        
        // Jumping
        if (isJump) {
            this.attemptJump();
        }
        
        // Air animation
        if (!this.isGrounded) {
            if (this.body.velocity.y < 0) {
                this.updateAnimation('jump');
            } else {
                this.updateAnimation('fall');
            }
        }
    }

    /**
     * Attempt to jump (single or double)
     */
    attemptJump() {
        const jumpForce = this.activePowerUp === 'jump' ? 
            this.baseJumpForce * 1.3 : this.baseJumpForce;
        
        if (this.isGrounded) {
            // Normal jump
            this.body.setVelocityY(jumpForce);
            this.isGrounded = false;
            
            // Play jump sound
            if (this.scene.audioManager) {
                this.scene.audioManager.play('jump');
            }
            
            this.createJumpEffect();
        } else if (this.canDoubleJump && !this.hasDoubleJumped) {
            // Double jump
            this.body.setVelocityY(GAME_CONFIG.PLAYER.DOUBLE_JUMP_FORCE);
            this.hasDoubleJumped = true;
            this.canDoubleJump = false;
            
            // Play jump sound for double jump too
            if (this.scene.audioManager) {
                this.scene.audioManager.play('jump');
            }
            
            this.createDoubleJumpEffect();
        }
    }

    /**
     * Create jump dust effect
     */
    createJumpEffect() {
        // Create dust particles
        for (let i = 0; i < 3; i++) {
            const dust = this.scene.add.image(
                this.x + Phaser.Math.Between(-10, 10),
                this.y + 15,
                'particle'
            ).setScale(0.5).setAlpha(0.7);
            
            this.scene.tweens.add({
                targets: dust,
                y: dust.y + 10,
                alpha: 0,
                scale: 0,
                duration: 300,
                onComplete: () => dust.destroy()
            });
        }
    }

    /**
     * Create double jump effect
     */
    createDoubleJumpEffect() {
        // Spin effect for double jump
        this.scene.tweens.add({
            targets: this,
            angle: this.flipX ? -360 : 360,
            duration: 300,
            ease: 'Linear',
            onComplete: () => {
                this.setAngle(0);
            }
        });
        
        // Burst particles
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const particle = this.scene.add.image(
                this.x + Math.cos(angle) * 15,
                this.y + Math.sin(angle) * 15,
                'particle'
            ).setScale(0.4).setTint(0xffd700);
            
            this.scene.tweens.add({
                targets: particle,
                x: particle.x + Math.cos(angle) * 30,
                y: particle.y + Math.sin(angle) * 30,
                alpha: 0,
                scale: 0,
                duration: 400,
                onComplete: () => particle.destroy()
            });
        }
    }

    /**
     * Update animation based on state
     * @param {string} anim - Animation name
     */
    updateAnimation(anim) {
        if (this.currentAnim === anim) return;
        
        this.currentAnim = anim;
        
        // Since we don't have sprite sheets, we'll use texture swapping
        switch (anim) {
            case 'idle':
            case 'run':
                this.setTexture('player');
                break;
            case 'jump':
            case 'fall':
                this.setTexture('player_jump');
                break;
        }
    }

    /**
     * Take damage
     */
    damage() {
        if (this.isInvincible) return;
        
        // Knockback
        const knockbackX = this.flipX ? 150 : -150;
        this.body.setVelocity(knockbackX, -200);
        
        // Flash effect
        this.enableInvincibility(GAME_CONFIG.PLAYER.INVINCIBILITY_DURATION);
        
        // Clear any active power-up
        this.clearPowerUp();
    }

    /**
     * Enable invincibility frames
     * @param {number} duration - Duration in ms
     */
    enableInvincibility(duration) {
        this.isInvincible = true;
        
        // Flashing effect
        this.scene.tweens.add({
            targets: this,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: Math.floor(duration / 200),
            onComplete: () => {
                this.isInvincible = false;
                this.setAlpha(1);
            }
        });
        
        // Clear previous timer if exists
        if (this.invincibilityTimer) {
            this.invincibilityTimer.remove();
        }
        
        this.invincibilityTimer = this.scene.time.delayedCall(duration, () => {
            this.isInvincible = false;
            this.setAlpha(1);
        });
    }

    /**
     * Apply a power-up effect
     * @param {string} type - Power-up type
     */
    applyPowerUp(type) {
        // Clear existing power-up
        this.clearPowerUp();
        
        this.activePowerUp = type;
        
        // Visual effect for power-up
        switch (type) {
            case 'speed':
                this.setTint(0x00ff00);
                this.createSpeedTrail();
                break;
            case 'invincibility':
                this.isInvincible = true;
                this.createRainbowEffect();
                break;
            case 'jump':
                this.setTint(0x00ffff);
                break;
        }
        
        // Set power-up timer
        const duration = GAME_CONFIG.ITEMS.POWER_UP_DURATION;
        this.powerUpTimer = this.scene.time.delayedCall(duration, () => {
            this.clearPowerUp();
        });
    }

    /**
     * Create speed trail effect
     */
    createSpeedTrail() {
        if (!this.activePowerUp) return;
        
        // Create ghost image behind player
        const ghost = this.scene.add.image(this.x, this.y, this.texture.key)
            .setScale(this.scaleX, this.scaleY)
            .setFlipX(this.flipX)
            .setAlpha(0.5)
            .setTint(0x00ff00);
        
        this.scene.tweens.add({
            targets: ghost,
            alpha: 0,
            duration: 200,
            onComplete: () => ghost.destroy()
        });
        
        // Continue trail if power-up active
        if (this.activePowerUp === 'speed') {
            this.scene.time.delayedCall(100, () => this.createSpeedTrail());
        }
    }

    /**
     * Create rainbow effect for invincibility
     */
    createRainbowEffect() {
        if (!this.activePowerUp) return;
        
        const colors = [0xff0000, 0xff7f00, 0xffff00, 0x00ff00, 0x0000ff, 0x4b0082, 0x9400d3];
        let colorIndex = 0;
        
        const colorChange = this.scene.time.addEvent({
            delay: 100,
            callback: () => {
                if (this.activePowerUp === 'invincibility') {
                    this.setTint(colors[colorIndex]);
                    colorIndex = (colorIndex + 1) % colors.length;
                } else {
                    colorChange.remove();
                }
            },
            loop: true
        });
    }

    /**
     * Clear active power-up
     */
    clearPowerUp() {
        this.activePowerUp = null;
        this.clearTint();
        
        if (this.powerUpTimer) {
            this.powerUpTimer.remove();
            this.powerUpTimer = null;
        }
        
        // Make sure invincibility from star is removed
        this.isInvincible = false;
    }

    /**
     * Die (fall off screen or time out)
     */
    die() {
        this.disableInput = true;
        this.body.setVelocity(0, -400);
        
        // Death animation
        this.scene.tweens.add({
            targets: this,
            angle: 180,
            duration: 500
        });
    }

    /**
     * Pre-update (called before physics)
     */
    preUpdate(time, delta) {
        super.preUpdate(time, delta);
        
        // Handle moving platform
        if (this.onMovingPlatform && !this.body.touching.down) {
            this.onMovingPlatform = null;
        }
    }
}
