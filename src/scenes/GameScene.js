/**
 * GameScene - Main Gameplay Scene
 * 
 * This is where all the core gameplay happens. It handles:
 * - Level loading and tilemap setup
 * - Player spawning and controls
 * - Enemy spawning and AI
 * - Item collection and power-ups
 * - Collision detection
 * - Camera following
 * 
 * Enhanced with:
 * - AudioManager for SFX
 * - ObjectPool for performance
 * - LevelManager for level loading
 */

import { GAME_CONFIG, GameState } from '../main.js';
import { Player } from '../objects/Player.js';
import { Enemy, handlePlayerEnemyCollision } from '../objects/Enemy.js';
import { Coin } from '../objects/Coin.js';
import { MovingPlatform } from '../objects/Platform.js';
import { ObjectPool, ParticlePool } from '../utils/ObjectPool.js';
import { getAudioManager } from '../systems/AudioManager.js';
import { LevelManager } from '../systems/LevelManager.js';
import { LEVELS, WORLDS, getGameProgress } from '../data/LevelData.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    /**
     * Initialize scene variables
     * @param {Object} data - Scene data including levelId
     */
    init(data) {
        this.isPaused = false;
        this.isGameOver = false;
        this.levelComplete = false;
        
        // Level data
        this.levelId = data?.levelId || '1-1';
        this.levelConfig = LEVELS[this.levelId] || LEVELS['1-1'];
        this.worldConfig = WORLDS[this.levelConfig.world] || WORLDS.world1;
        this.progress = getGameProgress();
        
        // Initialize managers (will be set up in create)
        this.audioManager = null;
        this.levelManager = null;
        this.enemyPool = null;
        this.coinPool = null;
        this.particlePool = null;
    }

    /**
     * Create the game world
     */
    create() {
        // Fade in
        this.cameras.main.fadeIn(500);
        
        // Initialize Audio Manager
        this.audioManager = getAudioManager(this);
        
        // Initialize Particle Pool
        this.particlePool = new ParticlePool(this, 'particle', 50);
        
        // Initialize Level Manager
        this.levelManager = new LevelManager(this);
        
        // Create groups for pooling
        this.enemies = this.physics.add.group();
        this.coins = this.physics.add.group();
        this.powerUps = this.physics.add.group();
        
        // Create the level (uses LevelManager's procedural generation)
        this.createLevel();
        
        // Create player
        this.createPlayer();
        
        // Create enemies
        this.createEnemies();
        
        // Create items (coins, power-ups)
        this.createItems();
        
        // Create moving platforms
        this.createMovingPlatforms();
        
        // Setup collisions
        this.setupCollisions();
        
        // Setup camera
        this.setupCamera();
        
        // Setup input
        this.setupInput();
        
        // Launch UI scene
        this.scene.launch('UIScene');
        
        // Create level goal (flag pole)
        this.createGoal();
        
        // Setup pause functionality
        this.setupPause();
        
        // Start background music
        if (this.audioManager) {
            this.audioManager.startMusic();
        }
    }

    /**
     * Create the level using tiles
     */
    createLevel() {
        const { width, height } = this.cameras.main;
        
        // Calculate level width (much wider than screen)
        this.levelWidth = 3200;
        this.levelHeight = 600;
        
        // Set world bounds
        this.physics.world.setBounds(0, 0, this.levelWidth, this.levelHeight);
        
        // Create parallax background
        this.createBackground();
        
        // Create ground
        this.platforms = this.physics.add.staticGroup();
        
        // Main ground
        for (let x = 0; x < this.levelWidth; x += 32) {
            // Skip gaps
            if ((x >= 400 && x < 464) || (x >= 900 && x < 996) || (x >= 2200 && x < 2296)) {
                continue;
            }
            this.platforms.create(x + 16, this.levelHeight - 16, 'ground');
        }
        
        // Underground layer
        for (let x = 0; x < this.levelWidth; x += 32) {
            this.platforms.create(x + 16, this.levelHeight - 48, 'ground');
        }
        
        // Create floating platforms
        this.createFloatingPlatforms();
        
        // Create pipes
        this.createPipes();
        
        // Create question blocks
        this.createQuestionBlocks();
        
        // Create brick blocks
        this.createBrickBlocks();
    }

    /**
     * Create parallax background
     */
    createBackground() {
        // Far background layer (moves slow)
        this.bgLayers = [];
        
        // Hills layer
        for (let x = 0; x < this.levelWidth; x += 400) {
            const hill = this.add.image(x + 200, this.levelHeight - 130, 'hill')
                .setScale(2)
                .setAlpha(0.5)
                .setScrollFactor(0.2);
            this.bgLayers.push(hill);
        }
        
        // Clouds layer
        for (let x = 0; x < this.levelWidth; x += 300) {
            const cloud = this.add.image(
                x + Math.random() * 200, 
                50 + Math.random() * 80, 
                'cloud'
            )
                .setScale(0.8 + Math.random() * 0.4)
                .setAlpha(0.7)
                .setScrollFactor(0.1);
            this.bgLayers.push(cloud);
        }
        
        // Bushes layer
        for (let x = 0; x < this.levelWidth; x += 250) {
            const bush = this.add.image(x + 100, this.levelHeight - 75, 'bush')
                .setScale(1 + Math.random() * 0.5)
                .setScrollFactor(0.5);
            this.bgLayers.push(bush);
        }
    }

    /**
     * Create floating platforms
     */
    createFloatingPlatforms() {
        const platformPositions = [
            // First section
            { x: 300, y: this.levelHeight - 150, count: 3 },
            { x: 500, y: this.levelHeight - 200, count: 2 },
            { x: 650, y: this.levelHeight - 300, count: 4 },
            
            // Second section (after first gap)
            { x: 550, y: this.levelHeight - 120, count: 2 },
            { x: 750, y: this.levelHeight - 180, count: 3 },
            { x: 850, y: this.levelHeight - 250, count: 2 },
            
            // Third section
            { x: 1100, y: this.levelHeight - 150, count: 4 },
            { x: 1300, y: this.levelHeight - 220, count: 3 },
            { x: 1500, y: this.levelHeight - 280, count: 2 },
            
            // Fourth section (higher difficulty)
            { x: 1700, y: this.levelHeight - 160, count: 2 },
            { x: 1850, y: this.levelHeight - 240, count: 2 },
            { x: 2000, y: this.levelHeight - 180, count: 3 },
            
            // Fifth section (near goal)
            { x: 2400, y: this.levelHeight - 200, count: 4 },
            { x: 2600, y: this.levelHeight - 280, count: 3 },
            { x: 2800, y: this.levelHeight - 350, count: 2 }
        ];
        
        platformPositions.forEach(pos => {
            for (let i = 0; i < pos.count; i++) {
                this.platforms.create(pos.x + i * 32, pos.y, 'brick');
            }
        });
    }

    /**
     * Create pipes
     */
    createPipes() {
        this.pipes = this.physics.add.staticGroup();
        
        const pipePositions = [
            { x: 600, height: 2 },
            { x: 1000, height: 3 },
            { x: 1400, height: 2 },
            { x: 1800, height: 4 },
            { x: 2500, height: 2 }
        ];
        
        pipePositions.forEach(pipe => {
            // Pipe top
            const pipeTop = this.pipes.create(
                pipe.x, 
                this.levelHeight - 64 - (pipe.height - 1) * 32, 
                'pipe_top'
            );
            pipeTop.setScale(0.5);
            pipeTop.body.setSize(36, 32);
            
            // Pipe body
            for (let i = 0; i < pipe.height - 1; i++) {
                const pipeBody = this.pipes.create(
                    pipe.x, 
                    this.levelHeight - 64 - i * 32, 
                    'pipe'
                );
                pipeBody.setScale(0.5);
                pipeBody.body.setSize(32, 32);
            }
        });
    }

    /**
     * Create question blocks
     */
    createQuestionBlocks() {
        this.questionBlocks = this.physics.add.staticGroup();
        
        const blockPositions = [
            { x: 350, y: this.levelHeight - 180, item: 'coin' },
            { x: 700, y: this.levelHeight - 200, item: 'mushroom' },
            { x: 1150, y: this.levelHeight - 180, item: 'coin' },
            { x: 1550, y: this.levelHeight - 220, item: 'mushroom' },
            { x: 1950, y: this.levelHeight - 200, item: 'coin' },
            { x: 2300, y: this.levelHeight - 250, item: 'star' },
            { x: 2700, y: this.levelHeight - 180, item: 'coin' }
        ];
        
        blockPositions.forEach(pos => {
            const block = this.questionBlocks.create(pos.x, pos.y, 'question_block');
            block.itemType = pos.item;
            block.isActive = true;
            
            // Animate question block
            this.tweens.add({
                targets: block,
                y: pos.y - 3,
                duration: 400,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }

    /**
     * Create breakable brick blocks
     */
    createBrickBlocks() {
        this.brickBlocks = this.physics.add.staticGroup();
        
        const brickRows = [
            { x: 320, y: this.levelHeight - 180, count: 3 },
            { x: 720, y: this.levelHeight - 200, count: 4 },
            { x: 1200, y: this.levelHeight - 180, count: 5 },
            { x: 1600, y: this.levelHeight - 220, count: 3 },
            { x: 2000, y: this.levelHeight - 200, count: 4 }
        ];
        
        brickRows.forEach(row => {
            for (let i = 0; i < row.count; i++) {
                const brick = this.brickBlocks.create(row.x + i * 32, row.y, 'brick');
                brick.isBreakable = true;
            }
        });
    }

    /**
     * Create the player
     */
    createPlayer() {
        // Spawn position
        const spawnX = 100;
        const spawnY = this.levelHeight - 150;
        
        this.player = new Player(this, spawnX, spawnY);
        this.add.existing(this.player);
        this.physics.add.existing(this.player);
        
        // Setup player physics
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(24, 28);
        this.player.body.setOffset(4, 4);
        
        // Track last checkpoint
        this.lastCheckpoint = { x: spawnX, y: spawnY };
    }

    /**
     * Create enemies
     */
    createEnemies() {
        this.enemies = this.physics.add.group();
        
        const enemyPositions = [
            { x: 400, y: this.levelHeight - 80, type: 'patrol' },
            { x: 700, y: this.levelHeight - 80, type: 'patrol' },
            { x: 950, y: this.levelHeight - 80, type: 'patrol' },
            { x: 1200, y: this.levelHeight - 80, type: 'patrol' },
            { x: 1300, y: this.levelHeight - 170, type: 'patrol' },
            { x: 1500, y: this.levelHeight - 80, type: 'patrol' },
            { x: 1700, y: this.levelHeight - 80, type: 'jump' },
            { x: 1900, y: this.levelHeight - 80, type: 'patrol' },
            { x: 2100, y: this.levelHeight - 80, type: 'patrol' },
            { x: 2400, y: this.levelHeight - 80, type: 'patrol' },
            { x: 2600, y: this.levelHeight - 150, type: 'flying' },
            { x: 2800, y: this.levelHeight - 80, type: 'patrol' }
        ];
        
        enemyPositions.forEach(pos => {
            const enemy = new Enemy(this, pos.x, pos.y, pos.type);
            this.enemies.add(enemy);
        });
    }

    /**
     * Create collectible items
     */
    createItems() {
        this.coins = this.physics.add.group();
        
        const coinPositions = [
            // First area
            { x: 200, y: this.levelHeight - 100 },
            { x: 250, y: this.levelHeight - 100 },
            { x: 350, y: this.levelHeight - 220 },
            { x: 500, y: this.levelHeight - 250 },
            { x: 550, y: this.levelHeight - 250 },
            
            // After first gap
            { x: 660, y: this.levelHeight - 340 },
            { x: 700, y: this.levelHeight - 340 },
            { x: 740, y: this.levelHeight - 340 },
            
            // Mid section
            { x: 1100, y: this.levelHeight - 200 },
            { x: 1150, y: this.levelHeight - 200 },
            { x: 1200, y: this.levelHeight - 200 },
            { x: 1350, y: this.levelHeight - 270 },
            { x: 1400, y: this.levelHeight - 270 },
            
            // Third quarter
            { x: 1700, y: this.levelHeight - 120 },
            { x: 1750, y: this.levelHeight - 120 },
            { x: 1900, y: this.levelHeight - 280 },
            { x: 1950, y: this.levelHeight - 280 },
            
            // Near goal
            { x: 2400, y: this.levelHeight - 250 },
            { x: 2450, y: this.levelHeight - 250 },
            { x: 2500, y: this.levelHeight - 250 },
            { x: 2600, y: this.levelHeight - 330 },
            { x: 2650, y: this.levelHeight - 330 },
            { x: 2700, y: this.levelHeight - 330 },
            { x: 2850, y: this.levelHeight - 400 },
            { x: 2900, y: this.levelHeight - 400 }
        ];
        
        coinPositions.forEach(pos => {
            const coin = new Coin(this, pos.x, pos.y);
            this.coins.add(coin);
        });
        
        // Power-ups group
        this.powerUps = this.physics.add.group();
    }

    /**
     * Create moving platforms
     */
    createMovingPlatforms() {
        this.movingPlatforms = [];
        
        const movingPlatformData = [
            { x: 480, y: this.levelHeight - 150, moveX: 100, moveY: 0 },
            { x: 1050, y: this.levelHeight - 200, moveX: 0, moveY: 80 },
            { x: 2150, y: this.levelHeight - 180, moveX: 80, moveY: 0 }
        ];
        
        movingPlatformData.forEach(data => {
            const platform = new MovingPlatform(
                this, 
                data.x, 
                data.y, 
                data.moveX, 
                data.moveY
            );
            this.movingPlatforms.push(platform);
        });
    }

    /**
     * Create the goal (flag pole)
     */
    createGoal() {
        // Flag pole - larger collision box for reliability
        this.goal = this.physics.add.sprite(
            this.levelWidth - 150, 
            this.levelHeight - 150, 
            'flag'
        );
        this.goal.setScale(0.6);
        this.goal.body.setAllowGravity(false);
        this.goal.body.setImmovable(true);
        this.goal.body.setSize(60, 200);  // Larger hitbox
        this.goal.body.setOffset(-10, -10);
        
        // Add glow effect to make goal more visible
        this.tweens.add({
            targets: this.goal,
            alpha: { from: 0.8, to: 1 },
            scale: { from: 0.55, to: 0.65 },
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Goal platform
        for (let i = 0; i < 3; i++) {
            this.platforms.create(
                this.levelWidth - 150 + (i - 1) * 32,
                this.levelHeight - 64,
                'ground'
            );
        }
    }

    /**
     * Setup all collision handlers
     */
    setupCollisions() {
        // Player vs platforms
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.pipes);
        this.physics.add.collider(this.player, this.brickBlocks);
        
        // Player vs question blocks (hit from below)
        this.physics.add.collider(
            this.player, 
            this.questionBlocks, 
            this.hitQuestionBlock, 
            null, 
            this
        );
        
        // Player vs enemies
        this.physics.add.overlap(
            this.player, 
            this.enemies, 
            this.handlePlayerEnemyCollision, 
            null, 
            this
        );
        
        // Player vs coins
        this.physics.add.overlap(
            this.player, 
            this.coins, 
            this.collectCoin, 
            null, 
            this
        );
        
        // Player vs power-ups
        this.physics.add.overlap(
            this.player, 
            this.powerUps, 
            this.collectPowerUp, 
            null, 
            this
        );
        
        // Player vs goal
        this.physics.add.overlap(
            this.player, 
            this.goal, 
            this.reachGoal, 
            null, 
            this
        );
        
        // Player vs moving platforms
        this.movingPlatforms.forEach(platform => {
            this.physics.add.collider(this.player, platform.sprite, () => {
                // Parent player to moving platform for smooth movement
                if (this.player.body.touching.down) {
                    this.player.onMovingPlatform = platform;
                }
            });
        });
        
        // Enemies vs platforms
        this.physics.add.collider(this.enemies, this.platforms);
        this.physics.add.collider(this.enemies, this.pipes);
        
        // Coins vs platforms (so they don't fall through)
        this.physics.add.collider(this.coins, this.platforms);
        
        // Power-ups vs platforms
        this.physics.add.collider(this.powerUps, this.platforms);
    }

    /**
     * Hit question block from below
     */
    hitQuestionBlock(player, block) {
        // Only activate when hitting from below
        if (player.body.touching.up && block.isActive) {
            block.isActive = false;
            
            // Stop the animation
            this.tweens.killTweensOf(block);
            
            // Bump animation
            this.tweens.add({
                targets: block,
                y: block.y - 10,
                duration: 100,
                yoyo: true,
                onComplete: () => {
                    // Change to empty block
                    block.setTexture('empty_block');
                }
            });
            
            // Spawn item
            this.spawnItemFromBlock(block);
            
            // Add score
            GameState.score += 50;
            this.events.emit('scoreUpdate');
        }
    }

    /**
     * Spawn item from question block
     */
    spawnItemFromBlock(block) {
        const x = block.x;
        const y = block.y - 40;
        
        switch (block.itemType) {
            case 'coin':
                // Coin animation popping out
                const coin = new Coin(this, x, y);
                this.coins.add(coin);
                
                this.tweens.add({
                    targets: coin,
                    y: y - 50,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => {
                        coin.destroy();
                        GameState.score += GAME_CONFIG.ITEMS.COIN_VALUE;
                        GameState.coins++;
                        this.events.emit('coinUpdate');
                    }
                });
                break;
                
            case 'mushroom':
                this.spawnPowerUp(x, y, 'mushroom');
                break;
                
            case 'star':
                this.spawnPowerUp(x, y, 'star');
                break;
        }
    }

    /**
     * Spawn power-up
     */
    spawnPowerUp(x, y, type) {
        const powerUp = this.physics.add.sprite(x, y, type);
        powerUp.powerUpType = type;
        powerUp.body.setVelocityY(-100);
        powerUp.body.setBounce(0.5);
        
        this.powerUps.add(powerUp);
        
        // Give it a slight horizontal velocity
        this.time.delayedCall(100, () => {
            if (powerUp.active) {
                powerUp.body.setVelocityX(50);
            }
        });
    }

    /**
     * Handle player-enemy collision
     */
    handlePlayerEnemyCollision(player, enemy) {
        if (enemy.isDead) return;
        
        // Check if player is stomping (falling onto enemy)
        const playerBottom = player.body.y + player.body.height;
        const enemyTop = enemy.body.y;
        const velocityY = player.body.velocity.y;
        
        if (velocityY > 0 && playerBottom <= enemyTop + 15) {
            // Stomp the enemy
            this.stompEnemy(enemy);
            
            // Bounce player
            player.body.setVelocityY(-250);
        } else if (!player.isInvincible) {
            // Player gets hurt
            this.playerHit();
        }
    }

    /**
     * Stomp an enemy
     */
    stompEnemy(enemy) {
        enemy.die();
        
        // Play stomp sound
        if (this.audioManager) {
            this.audioManager.play('stomp');
        }
        
        // Score
        GameState.score += 100;
        this.events.emit('scoreUpdate');
        
        // Show score popup
        this.showScorePopup(enemy.x, enemy.y, 100);
    }

    /**
     * Player gets hit
     */
    playerHit() {
        if (this.player.isInvincible || this.isGameOver) return;
        
        // Play hurt sound
        if (this.audioManager) {
            this.audioManager.play('hurt');
        }
        
        // Apply damage
        this.player.damage();
        
        // Flash effect
        this.cameras.main.shake(100, 0.01);
        
        // Update lives
        GameState.lives--;
        this.events.emit('livesUpdate');
        
        // Check for game over
        if (GameState.lives <= 0) {
            this.gameOver();
        }
    }

    /**
     * Collect a coin
     */
    collectCoin(player, coin) {
        coin.collect();
        
        // Play coin sound
        if (this.audioManager) {
            this.audioManager.play('coin');
        }
        
        // Update score and coins
        GameState.score += GAME_CONFIG.ITEMS.COIN_VALUE;
        GameState.coins++;
        
        // Emit events for UI
        this.events.emit('scoreUpdate');
        this.events.emit('coinUpdate');
        
        // Show score popup
        this.showScorePopup(coin.x, coin.y, GAME_CONFIG.ITEMS.COIN_VALUE);
    }

    /**
     * Collect a power-up
     */
    collectPowerUp(player, powerUp) {
        const type = powerUp.powerUpType;
        powerUp.destroy();
        
        // Apply power-up effect
        switch (type) {
            case 'mushroom':
                this.player.applyPowerUp('speed');
                break;
            case 'star':
                this.player.applyPowerUp('invincibility');
                break;
        }
        
        // Score
        GameState.score += 500;
        this.events.emit('scoreUpdate');
        this.events.emit('powerUpCollected', type);
        
        // Show popup
        this.showScorePopup(player.x, player.y, 500);
    }

    /**
     * Show score popup at position
     */
    showScorePopup(x, y, score) {
        const text = this.add.text(x, y, `+${score}`, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: text,
            y: y - 50,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            onComplete: () => text.destroy()
        });
    }

    /**
     * Reach the goal (level complete)
     */
    reachGoal(player, goal) {
        if (this.levelComplete) return;
        
        this.levelComplete = true;
        
        // Disable player input
        this.player.disableInput = true;
        
        // Victory animation
        player.body.setVelocity(0);
        
        // Score bonus for remaining time/progress
        const timeBonus = 1000;
        GameState.score += timeBonus;
        
        // Show level complete UI
        this.showLevelComplete();
    }

    /**
     * Show level complete screen
     */
    showLevelComplete() {
        // Overlay
        const overlay = this.add.rectangle(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 300,
            800,
            600,
            0x000000,
            0.7
        ).setScrollFactor(0);
        
        // Level complete text
        const completeText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 200,
            'LEVEL COMPLETE!',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '32px',
                color: '#ffd700',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Score text
        const scoreText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 280,
            `SCORE: ${GameState.score}`,
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '20px',
                color: '#ffffff'
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Continue prompt
        const continueText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 400,
            'PRESS SPACE TO CONTINUE',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '14px',
                color: '#ffffff'
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Blink continue text
        this.tweens.add({
            targets: continueText,
            alpha: 0.3,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
        
        // Animations
        overlay.setAlpha(0);
        completeText.setScale(0);
        scoreText.setAlpha(0);
        
        this.tweens.add({
            targets: overlay,
            alpha: 0.7,
            duration: 500
        });
        
        this.tweens.add({
            targets: completeText,
            scale: 1,
            duration: 500,
            delay: 200,
            ease: 'Back.easeOut'
        });
        
        this.tweens.add({
            targets: scoreText,
            alpha: 1,
            duration: 500,
            delay: 500
        });
        
        // Save high score
        GameState.saveHighScore();
        
        // Listen for continue input
        this.time.delayedCall(1000, () => {
            this.input.keyboard.once('keydown-SPACE', () => {
                this.nextLevel();
            });
            
            this.input.once('pointerdown', () => {
                this.nextLevel();
            });
        });
    }

    /**
     * Go to next level or return to world map
     */
    nextLevel() {
        // Save progress
        if (this.progress && this.levelId) {
            const stars = this.progress.completeLevel(this.levelId, GameState.score, GameState.coins);
            console.log(`[GameScene] Level ${this.levelId} completed with ${stars} stars`);
        }
        
        // Check for story after level
        if (this.levelConfig && this.levelConfig.storyAfter) {
            this.cameras.main.fadeOut(500);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.stop('UIScene');
                this.scene.start('StoryScene', {
                    storyId: this.levelConfig.storyAfter,
                    nextScene: 'WorldMapScene'
                });
            });
        } else {
            // Return to world map
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.stop('UIScene');
                this.scene.start('WorldMapScene', { world: this.levelConfig?.world || 'world1' });
            });
        }
    }

    /**
     * Game over
     */
    gameOver() {
        if (this.isGameOver) return;
        
        this.isGameOver = true;
        
        // Stop player
        this.player.body.setVelocity(0);
        this.player.disableInput = true;
        
        // Death animation
        this.player.body.setVelocityY(-400);
        this.player.body.setAllowGravity(true);
        
        // Camera effect
        this.cameras.main.shake(200, 0.02);
        
        this.time.delayedCall(1000, () => {
            this.showGameOver();
        });
    }

    /**
     * Show game over screen
     */
    showGameOver() {
        // Save high score
        GameState.saveHighScore();
        
        // Overlay
        const overlay = this.add.rectangle(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 300,
            800,
            600,
            0x000000,
            0.8
        ).setScrollFactor(0);
        
        // Game over text
        const gameOverText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 200,
            'GAME OVER',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '40px',
                color: '#e94560',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Final score
        const scoreText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 280,
            `FINAL SCORE: ${GameState.score}`,
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '18px',
                color: '#ffffff'
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // High score
        const highScoreText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 320,
            `HIGH SCORE: ${GameState.highScore}`,
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '14px',
                color: '#ffd700'
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Retry prompt
        const retryText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 400,
            'PRESS SPACE TO RETRY',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '14px',
                color: '#ffffff'
            }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Blink retry text
        this.tweens.add({
            targets: retryText,
            alpha: 0.3,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
        
        // Animations
        overlay.setAlpha(0);
        gameOverText.setScale(0);
        
        this.tweens.add({
            targets: overlay,
            alpha: 0.8,
            duration: 500
        });
        
        this.tweens.add({
            targets: gameOverText,
            scale: 1,
            duration: 500,
            delay: 200,
            ease: 'Back.easeOut'
        });
        
        // Listen for retry
        this.time.delayedCall(1000, () => {
            this.input.keyboard.once('keydown-SPACE', () => {
                this.restartGame();
            });
            
            this.input.once('pointerdown', () => {
                this.restartGame();
            });
        });
    }

    /**
     * Restart the game
     */
    restartGame() {
        GameState.reset();
        
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.stop('UIScene');
            this.scene.start('MenuScene');
        });
    }

    /**
     * Setup camera
     */
    setupCamera() {
        // Camera follows player
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        
        // Camera bounds
        this.cameras.main.setBounds(0, 0, this.levelWidth, this.levelHeight);
        
        // Dead zone (player can move a bit before camera follows)
        this.cameras.main.setDeadzone(100, 50);
    }

    /**
     * Setup input handlers
     */
    setupInput() {
        // Keyboard
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            space: Phaser.Input.Keyboard.KeyCodes.SPACE
        });
        
        // Mobile touch zones
        this.setupMobileControls();
    }

    /**
     * Setup mobile touch controls
     */
    setupMobileControls() {
        const { width, height } = this.cameras.main;
        
        // Check if on mobile
        if (!this.sys.game.device.input.touch) return;
        
        // Touch zones
        this.touchControls = {
            left: false,
            right: false,
            jump: false
        };
        
        // Left zone (left 1/3 of screen)
        const leftZone = this.add.rectangle(0, 0, width / 3, height, 0x000000, 0)
            .setOrigin(0, 0)
            .setInteractive()
            .setScrollFactor(0)
            .setDepth(1000);
        
        leftZone.on('pointerdown', () => this.touchControls.left = true);
        leftZone.on('pointerup', () => this.touchControls.left = false);
        leftZone.on('pointerout', () => this.touchControls.left = false);
        
        // Right zone (right 1/3 of screen)
        const rightZone = this.add.rectangle(width * 2/3, 0, width / 3, height, 0x000000, 0)
            .setOrigin(0, 0)
            .setInteractive()
            .setScrollFactor(0)
            .setDepth(1000);
        
        rightZone.on('pointerdown', () => this.touchControls.right = true);
        rightZone.on('pointerup', () => this.touchControls.right = false);
        rightZone.on('pointerout', () => this.touchControls.right = false);
        
        // Jump zone (middle 1/3)
        const jumpZone = this.add.rectangle(width / 3, 0, width / 3, height, 0x000000, 0)
            .setOrigin(0, 0)
            .setInteractive()
            .setScrollFactor(0)
            .setDepth(1000);
        
        jumpZone.on('pointerdown', () => this.touchControls.jump = true);
        jumpZone.on('pointerup', () => this.touchControls.jump = false);
    }

    /**
     * Setup pause functionality
     */
    setupPause() {
        this.input.keyboard.on('keydown-ESC', () => {
            this.togglePause();
        });
        
        this.input.keyboard.on('keydown-P', () => {
            this.togglePause();
        });
    }

    /**
     * Toggle pause
     */
    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.physics.pause();
            this.showPauseMenu();
        } else {
            this.physics.resume();
            this.hidePauseMenu();
        }
    }

    /**
     * Show pause menu
     */
    showPauseMenu() {
        this.pauseOverlay = this.add.rectangle(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 300,
            800,
            600,
            0x000000,
            0.7
        ).setScrollFactor(0).setDepth(1000);
        
        this.pauseText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 280,
            'PAUSED',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '40px',
                color: '#ffffff'
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(1001);
        
        this.resumeText = this.add.text(
            this.cameras.main.scrollX + 400,
            this.cameras.main.scrollY + 350,
            'PRESS ESC OR P TO RESUME',
            {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '12px',
                color: '#aaaaaa'
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(1001);
    }

    /**
     * Hide pause menu
     */
    hidePauseMenu() {
        if (this.pauseOverlay) {
            this.pauseOverlay.destroy();
            this.pauseText.destroy();
            this.resumeText.destroy();
        }
    }

    /**
     * Main game loop
     */
    update(time, delta) {
        if (this.isPaused || this.isGameOver || this.levelComplete) return;
        
        // Update player
        this.updatePlayer();
        
        // Update enemies
        this.updateEnemies();
        
        // Update moving platforms
        this.updateMovingPlatforms(delta);
        
        // Check for falling death
        if (this.player.y > this.levelHeight + 100) {
            this.playerFall();
        }
    }

    /**
     * Update player movement
     */
    updatePlayer() {
        if (this.player.disableInput) return;
        
        const { cursors, wasd, touchControls } = this;
        
        // Get input
        const isLeft = cursors.left.isDown || wasd.left.isDown || (touchControls && touchControls.left);
        const isRight = cursors.right.isDown || wasd.right.isDown || (touchControls && touchControls.right);
        const isJump = Phaser.Input.Keyboard.JustDown(cursors.up) || 
                       Phaser.Input.Keyboard.JustDown(wasd.up) || 
                       Phaser.Input.Keyboard.JustDown(wasd.space) ||
                       (touchControls && touchControls.jump);
        
        // Reset touch jump to prevent continuous jumping
        if (touchControls) {
            touchControls.jump = false;
        }
        
        // Move player
        this.player.move(isLeft, isRight, isJump);
    }

    /**
     * Update enemy AI
     */
    updateEnemies() {
        this.enemies.getChildren().forEach(enemy => {
            if (enemy.active) {
                enemy.update();
            }
        });
    }

    /**
     * Update moving platforms
     */
    updateMovingPlatforms(delta) {
        this.movingPlatforms.forEach(platform => {
            platform.update(delta);
        });
    }

    /**
     * Player fell into pit
     */
    playerFall() {
        if (this.isGameOver) return;
        
        GameState.lives--;
        this.events.emit('livesUpdate');
        
        if (GameState.lives <= 0) {
            this.gameOver();
        } else {
            // Respawn at checkpoint
            this.respawnPlayer();
        }
    }

    /**
     * Respawn player at last checkpoint
     */
    respawnPlayer() {
        this.player.setPosition(this.lastCheckpoint.x, this.lastCheckpoint.y);
        this.player.body.setVelocity(0);
        this.player.setAlpha(0);
        
        this.tweens.add({
            targets: this.player,
            alpha: 1,
            duration: 500,
            onComplete: () => {
                this.player.enableInvincibility(1000);
            }
        });
    }
}
