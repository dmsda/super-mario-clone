/**
 * Platform Classes
 * 
 * Contains different types of platforms:
 * - MovingPlatform: Moves back and forth (horizontal or vertical)
 * - OneWayPlatform: Player can jump through from below
 * - BreakableBlock: Can be broken by hitting from below
 */

export class MovingPlatform {
    constructor(scene, x, y, moveX = 0, moveY = 0) {
        this.scene = scene;
        this.startX = x;
        this.startY = y;
        this.moveX = moveX;
        this.moveY = moveY;
        
        // Create the platform sprite
        this.sprite = scene.physics.add.sprite(x, y, 'moving_platform');
        this.sprite.body.setImmovable(true);
        this.sprite.body.setAllowGravity(false);
        
        // Adjust body size
        this.sprite.body.setSize(96, 20);
        
        // Movement properties
        this.direction = 1;
        this.speed = 50;
        this.elapsed = 0;
        
        // Reference to this manager
        this.sprite.platformManager = this;
    }

    /**
     * Update platform movement
     * @param {number} delta - Time since last frame
     */
    update(delta) {
        // Calculate position based on sine wave for smooth movement
        this.elapsed += delta / 1000;
        
        let newX = this.startX;
        let newY = this.startY;
        
        if (this.moveX !== 0) {
            newX = this.startX + Math.sin(this.elapsed * this.speed / 50) * this.moveX;
        }
        
        if (this.moveY !== 0) {
            newY = this.startY + Math.sin(this.elapsed * this.speed / 50) * this.moveY;
        }
        
        // Update velocity instead of position for proper physics
        const dx = newX - this.sprite.x;
        const dy = newY - this.sprite.y;
        
        this.sprite.body.setVelocity(dx * 60, dy * 60);
    }

    /**
     * Get current velocity for player movement sync
     */
    getVelocity() {
        return {
            x: this.sprite.body.velocity.x,
            y: this.sprite.body.velocity.y
        };
    }
}

/**
 * OneWayPlatform - Platform you can jump through from below
 */
export class OneWayPlatform extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, width = 96) {
        super(scene, x, y, 'moving_platform');
        
        scene.add.existing(this);
        scene.physics.add.existing(this, true); // Static body
        
        // Adjust size
        this.displayWidth = width;
        this.body.setSize(width, 10);
        this.body.setOffset(0, 0);
        
        // Mark as one-way
        this.isOneWay = true;
    }

    /**
     * Check if player should collide
     * @param {Player} player - The player object
     */
    shouldCollide(player) {
        // Only collide if player is falling down and above the platform
        return player.body.velocity.y >= 0 && 
               player.body.bottom <= this.body.top + 10;
    }
}

/**
 * BreakableBlock - Block that can be broken
 */
export class BreakableBlock extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'brick');
        
        scene.add.existing(this);
        scene.physics.add.existing(this, true); // Static body
        
        // State
        this.isBroken = false;
    }

    /**
     * Break the block
     */
    break() {
        if (this.isBroken) return;
        
        this.isBroken = true;
        
        // Create debris
        this.createDebris();
        
        // Destroy block
        this.destroy();
    }

    /**
     * Create debris particles
     */
    createDebris() {
        const debrisCount = 4;
        const angles = [-60, -120, -45, -135];
        const speeds = [200, 250, 180, 220];
        
        for (let i = 0; i < debrisCount; i++) {
            const debris = this.scene.physics.add.sprite(this.x, this.y, 'brick');
            debris.setScale(0.4);
            
            const angleRad = angles[i] * Math.PI / 180;
            const vx = Math.cos(angleRad) * speeds[i];
            const vy = Math.sin(angleRad) * speeds[i];
            
            debris.body.setVelocity(vx, vy);
            debris.body.setGravityY(600);
            
            // Spin
            this.scene.tweens.add({
                targets: debris,
                angle: 360,
                duration: 500,
                repeat: -1
            });
            
            // Destroy after falling
            this.scene.time.delayedCall(2000, () => {
                debris.destroy();
            });
        }
    }

    /**
     * Bump the block (when player hits from below but can't break)
     */
    bump() {
        this.scene.tweens.add({
            targets: this,
            y: this.y - 8,
            duration: 100,
            yoyo: true,
            ease: 'Power2'
        });
    }
}
