/**
 * Coin - Collectible Item Class
 * 
 * Represents a collectible coin that:
 * - Spins/animates when idle
 * - Can be collected by the player
 * - Triggers score increase and effects
 */

import { GAME_CONFIG } from '../main.js';

export class Coin extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'coin');
        
        // Add to scene
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // Initialize
        this.initCoin();
        
        // Setup animation
        this.setupAnimation();
    }

    /**
     * Initialize coin properties
     */
    initCoin() {
        // Physics setup
        this.body.setAllowGravity(false);
        this.body.setImmovable(true);
        this.body.setCircle(12);
        this.body.setOffset(4, 4);
        
        // Value
        this.value = GAME_CONFIG.ITEMS.COIN_VALUE;
        
        // State
        this.isCollected = false;
    }

    /**
     * Setup coin animation
     */
    setupAnimation() {
        // Idle float animation
        this.scene.tweens.add({
            targets: this,
            y: this.y - 5,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Spin animation (scale X to simulate rotation)
        this.scene.tweens.add({
            targets: this,
            scaleX: 0.2,
            duration: 400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Subtle glow effect
        this.scene.tweens.add({
            targets: this,
            alpha: 0.7,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Collect the coin
     */
    collect() {
        if (this.isCollected) return;
        
        this.isCollected = true;
        
        // Stop all animations
        this.scene.tweens.killTweensOf(this);
        
        // Collection animation
        this.scene.tweens.add({
            targets: this,
            y: this.y - 40,
            scale: 1.5,
            alpha: 0,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                this.destroy();
            }
        });
        
        // Create sparkle effect
        this.createCollectEffect();
    }

    /**
     * Create collection effect
     */
    createCollectEffect() {
        const sparkleCount = 6;
        
        for (let i = 0; i < sparkleCount; i++) {
            const angle = (i / sparkleCount) * Math.PI * 2;
            const distance = 30;
            
            const sparkle = this.scene.add.image(this.x, this.y, 'particle')
                .setScale(0.4)
                .setTint(0xffd700);
            
            this.scene.tweens.add({
                targets: sparkle,
                x: this.x + Math.cos(angle) * distance,
                y: this.y + Math.sin(angle) * distance - 20,
                alpha: 0,
                scale: 0,
                duration: 400,
                ease: 'Power2',
                onComplete: () => sparkle.destroy()
            });
        }
    }
}
