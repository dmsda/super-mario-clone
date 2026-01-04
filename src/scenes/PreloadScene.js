/**
 * PreloadScene - Asset Loading Scene
 * 
 * Handles loading all game assets including sprites, audio, and tilemaps.
 * Shows a progress bar during loading and transitions to MenuScene when complete.
 */

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    /**
     * Preload all game assets
     */
    preload() {
        // Get loading bar element from HTML
        const loadingBar = document.getElementById('loading-bar');
        
        // Update loading progress
        this.load.on('progress', (value) => {
            if (loadingBar) {
                loadingBar.style.width = `${value * 100}%`;
            }
        });

        // Loading complete
        this.load.on('complete', () => {
            const loadingOverlay = document.getElementById('loading-overlay');
            if (loadingOverlay) {
                loadingOverlay.classList.add('hidden');
            }
        });

        // Generate placeholder graphics (will be replaced with actual sprites)
        this.createPlaceholderAssets();
    }

    /**
     * Create placeholder graphics for development
     * These can be replaced with actual sprite sheets later
     */
    createPlaceholderAssets() {
        // Create player sprite (32x32 pixel art style character)
        const playerGraphics = this.make.graphics({ add: false });
        
        // Player body (red outfit like Mario)
        playerGraphics.fillStyle(0xe94560); // Red
        playerGraphics.fillRect(8, 8, 16, 18); // Body
        
        // Player head (skin color)
        playerGraphics.fillStyle(0xffdbac);
        playerGraphics.fillRect(10, 2, 12, 10); // Head
        
        // Hat
        playerGraphics.fillStyle(0xe94560);
        playerGraphics.fillRect(8, 0, 16, 4);
        
        // Eyes
        playerGraphics.fillStyle(0x000000);
        playerGraphics.fillRect(14, 4, 2, 2);
        playerGraphics.fillRect(18, 4, 2, 2);
        
        // Shoes (brown)
        playerGraphics.fillStyle(0x8b4513);
        playerGraphics.fillRect(8, 26, 6, 6);
        playerGraphics.fillRect(18, 26, 6, 6);
        
        playerGraphics.generateTexture('player', 32, 32);
        playerGraphics.destroy();

        // Create player jump sprite
        const playerJumpGraphics = this.make.graphics({ add: false });
        playerJumpGraphics.fillStyle(0xe94560);
        playerJumpGraphics.fillRect(8, 4, 16, 18);
        playerJumpGraphics.fillStyle(0xffdbac);
        playerJumpGraphics.fillRect(10, -2, 12, 10);
        playerJumpGraphics.fillStyle(0xe94560);
        playerJumpGraphics.fillRect(8, -4, 16, 4);
        playerJumpGraphics.fillStyle(0x000000);
        playerJumpGraphics.fillRect(14, 0, 2, 2);
        playerJumpGraphics.fillRect(18, 0, 2, 2);
        playerJumpGraphics.fillStyle(0x8b4513);
        playerJumpGraphics.fillRect(6, 22, 8, 6);
        playerJumpGraphics.fillRect(18, 22, 8, 6);
        playerJumpGraphics.generateTexture('player_jump', 32, 32);
        playerJumpGraphics.destroy();

        // Create enemy sprite (Goomba-like)
        const enemyGraphics = this.make.graphics({ add: false });
        
        // Brown mushroom body
        enemyGraphics.fillStyle(0x8b4513);
        enemyGraphics.fillRect(4, 8, 24, 16);
        
        // Mushroom cap
        enemyGraphics.fillStyle(0xa0522d);
        enemyGraphics.fillRect(2, 4, 28, 8);
        
        // Angry eyes
        enemyGraphics.fillStyle(0xffffff);
        enemyGraphics.fillRect(8, 10, 6, 6);
        enemyGraphics.fillRect(18, 10, 6, 6);
        
        enemyGraphics.fillStyle(0x000000);
        enemyGraphics.fillRect(10, 12, 3, 4);
        enemyGraphics.fillRect(20, 12, 3, 4);
        
        // Feet
        enemyGraphics.fillStyle(0x000000);
        enemyGraphics.fillRect(6, 24, 8, 6);
        enemyGraphics.fillRect(18, 24, 8, 6);
        
        enemyGraphics.generateTexture('enemy', 32, 32);
        enemyGraphics.destroy();

        // Create flying enemy (Koopa-like)
        const flyingEnemyGraphics = this.make.graphics({ add: false });
        flyingEnemyGraphics.fillStyle(0x228b22); // Green
        flyingEnemyGraphics.fillRect(6, 10, 20, 14);
        flyingEnemyGraphics.fillStyle(0xffffff);
        flyingEnemyGraphics.fillRect(10, 12, 4, 4);
        flyingEnemyGraphics.fillRect(18, 12, 4, 4);
        flyingEnemyGraphics.fillStyle(0x000000);
        flyingEnemyGraphics.fillRect(11, 13, 2, 2);
        flyingEnemyGraphics.fillRect(19, 13, 2, 2);
        // Wings
        flyingEnemyGraphics.fillStyle(0xffffff);
        flyingEnemyGraphics.fillRect(0, 6, 8, 10);
        flyingEnemyGraphics.fillRect(24, 6, 8, 10);
        flyingEnemyGraphics.generateTexture('flying_enemy', 32, 32);
        flyingEnemyGraphics.destroy();

        // Create coin sprite (animated look)
        const coinGraphics = this.make.graphics({ add: false });
        
        // Gold coin
        coinGraphics.fillStyle(0xffd700);
        coinGraphics.fillCircle(16, 16, 10);
        
        // Coin shine
        coinGraphics.fillStyle(0xffff00);
        coinGraphics.fillCircle(13, 13, 3);
        
        // Dollar sign
        coinGraphics.fillStyle(0xdaa520);
        coinGraphics.fillRect(14, 10, 4, 12);
        
        coinGraphics.generateTexture('coin', 32, 32);
        coinGraphics.destroy();

        // Create ground/platform tile
        const groundGraphics = this.make.graphics({ add: false });
        
        // Brown brick base
        groundGraphics.fillStyle(0x8b4513);
        groundGraphics.fillRect(0, 0, 32, 32);
        
        // Brick lines
        groundGraphics.lineStyle(2, 0x654321);
        groundGraphics.strokeRect(0, 0, 32, 32);
        groundGraphics.lineBetween(16, 0, 16, 32);
        groundGraphics.lineBetween(0, 16, 32, 16);
        
        // Highlights
        groundGraphics.lineStyle(1, 0xa0522d);
        groundGraphics.lineBetween(1, 1, 15, 1);
        groundGraphics.lineBetween(17, 17, 31, 17);
        
        groundGraphics.generateTexture('ground', 32, 32);
        groundGraphics.destroy();

        // Create brick tile
        const brickGraphics = this.make.graphics({ add: false });
        brickGraphics.fillStyle(0xcd853f);
        brickGraphics.fillRect(0, 0, 32, 32);
        brickGraphics.lineStyle(2, 0x8b4513);
        brickGraphics.strokeRect(0, 0, 32, 32);
        brickGraphics.lineBetween(0, 10, 32, 10);
        brickGraphics.lineBetween(0, 22, 32, 22);
        brickGraphics.lineBetween(8, 0, 8, 10);
        brickGraphics.lineBetween(24, 0, 24, 10);
        brickGraphics.lineBetween(16, 10, 16, 22);
        brickGraphics.lineBetween(8, 22, 8, 32);
        brickGraphics.lineBetween(24, 22, 24, 32);
        brickGraphics.generateTexture('brick', 32, 32);
        brickGraphics.destroy();

        // Create question block
        const questionGraphics = this.make.graphics({ add: false });
        
        // Yellow block
        questionGraphics.fillStyle(0xffa500);
        questionGraphics.fillRect(0, 0, 32, 32);
        
        // Border
        questionGraphics.lineStyle(2, 0x8b4513);
        questionGraphics.strokeRect(0, 0, 32, 32);
        
        // Question mark
        questionGraphics.fillStyle(0xffffff);
        questionGraphics.fillRect(12, 8, 8, 4);
        questionGraphics.fillRect(16, 12, 4, 6);
        questionGraphics.fillRect(12, 16, 8, 4);
        questionGraphics.fillRect(12, 20, 4, 4);
        questionGraphics.fillRect(12, 26, 4, 4);
        
        questionGraphics.generateTexture('question_block', 32, 32);
        questionGraphics.destroy();

        // Create empty block (used question block)
        const emptyBlockGraphics = this.make.graphics({ add: false });
        emptyBlockGraphics.fillStyle(0x8b4513);
        emptyBlockGraphics.fillRect(0, 0, 32, 32);
        emptyBlockGraphics.lineStyle(2, 0x654321);
        emptyBlockGraphics.strokeRect(0, 0, 32, 32);
        emptyBlockGraphics.generateTexture('empty_block', 32, 32);
        emptyBlockGraphics.destroy();

        // Create pipe segment
        const pipeGraphics = this.make.graphics({ add: false });
        pipeGraphics.fillStyle(0x228b22);
        pipeGraphics.fillRect(0, 0, 64, 32);
        pipeGraphics.lineStyle(2, 0x006400);
        pipeGraphics.lineBetween(4, 0, 4, 32);
        pipeGraphics.lineBetween(60, 0, 60, 32);
        pipeGraphics.fillStyle(0x32cd32);
        pipeGraphics.fillRect(6, 0, 8, 32);
        pipeGraphics.generateTexture('pipe', 64, 32);
        pipeGraphics.destroy();

        // Create pipe top
        const pipeTopGraphics = this.make.graphics({ add: false });
        pipeTopGraphics.fillStyle(0x228b22);
        pipeTopGraphics.fillRect(0, 0, 72, 32);
        pipeTopGraphics.lineStyle(2, 0x006400);
        pipeTopGraphics.strokeRect(0, 0, 72, 32);
        pipeTopGraphics.fillStyle(0x32cd32);
        pipeTopGraphics.fillRect(4, 4, 12, 24);
        pipeTopGraphics.generateTexture('pipe_top', 72, 32);
        pipeTopGraphics.destroy();

        // Create power-up mushroom
        const mushroomGraphics = this.make.graphics({ add: false });
        mushroomGraphics.fillStyle(0xff0000);
        mushroomGraphics.fillRect(4, 0, 24, 16);
        mushroomGraphics.fillStyle(0xffffff);
        mushroomGraphics.fillCircle(10, 8, 4);
        mushroomGraphics.fillCircle(22, 8, 4);
        mushroomGraphics.fillStyle(0xf5f5dc);
        mushroomGraphics.fillRect(8, 16, 16, 14);
        mushroomGraphics.generateTexture('mushroom', 32, 32);
        mushroomGraphics.destroy();

        // Create star power-up
        const starGraphics = this.make.graphics({ add: false });
        starGraphics.fillStyle(0xffd700);
        starGraphics.fillRect(12, 2, 8, 8);
        starGraphics.fillRect(4, 10, 24, 8);
        starGraphics.fillRect(8, 18, 6, 8);
        starGraphics.fillRect(18, 18, 6, 8);
        starGraphics.fillStyle(0x000000);
        starGraphics.fillRect(10, 12, 4, 4);
        starGraphics.fillRect(18, 12, 4, 4);
        starGraphics.generateTexture('star', 32, 32);
        starGraphics.destroy();

        // Create flag pole
        const flagGraphics = this.make.graphics({ add: false });
        flagGraphics.fillStyle(0x808080);
        flagGraphics.fillRect(14, 0, 4, 200);
        flagGraphics.fillStyle(0x00ff00);
        flagGraphics.fillRect(18, 10, 40, 30);
        flagGraphics.generateTexture('flag', 64, 200);
        flagGraphics.destroy();

        // Create particle for effects
        const particleGraphics = this.make.graphics({ add: false });
        particleGraphics.fillStyle(0xffffff);
        particleGraphics.fillCircle(4, 4, 4);
        particleGraphics.generateTexture('particle', 8, 8);
        particleGraphics.destroy();

        // Create moving platform
        const movingPlatformGraphics = this.make.graphics({ add: false });
        movingPlatformGraphics.fillStyle(0x4a4a4a);
        movingPlatformGraphics.fillRect(0, 0, 96, 24);
        movingPlatformGraphics.lineStyle(2, 0x2a2a2a);
        movingPlatformGraphics.strokeRect(0, 0, 96, 24);
        movingPlatformGraphics.fillStyle(0x6a6a6a);
        movingPlatformGraphics.fillRect(4, 4, 88, 4);
        movingPlatformGraphics.generateTexture('moving_platform', 96, 24);
        movingPlatformGraphics.destroy();

        // Create cloud background
        const cloudGraphics = this.make.graphics({ add: false });
        cloudGraphics.fillStyle(0xffffff, 0.8);
        cloudGraphics.fillCircle(30, 30, 20);
        cloudGraphics.fillCircle(50, 25, 25);
        cloudGraphics.fillCircle(75, 30, 22);
        cloudGraphics.fillCircle(95, 32, 18);
        cloudGraphics.generateTexture('cloud', 120, 60);
        cloudGraphics.destroy();

        // Create hill background
        const hillGraphics = this.make.graphics({ add: false });
        hillGraphics.fillStyle(0x228b22);
        hillGraphics.fillTriangle(0, 100, 100, 0, 200, 100);
        hillGraphics.generateTexture('hill', 200, 100);
        hillGraphics.destroy();

        // Create bush
        const bushGraphics = this.make.graphics({ add: false });
        bushGraphics.fillStyle(0x228b22);
        bushGraphics.fillCircle(20, 30, 20);
        bushGraphics.fillCircle(50, 25, 25);
        bushGraphics.fillCircle(80, 30, 20);
        bushGraphics.generateTexture('bush', 100, 50);
        bushGraphics.destroy();
    }

    /**
     * Scene creation - transition to menu
     */
    create() {
        // Create any shared animations here
        this.createAnimations();
        
        // Small delay before transitioning to menu
        this.time.delayedCall(500, () => {
            this.scene.start('MenuScene');
        });
    }

    /**
     * Create global animations that can be used across scenes
     */
    createAnimations() {
        // Coin spin animation can be added here when using sprite sheets
        // For now, we'll use tweens for animations
    }
}
