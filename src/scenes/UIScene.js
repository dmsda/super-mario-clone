/**
 * UIScene - HUD Overlay Scene
 * 
 * Displays game UI elements that overlay the gameplay:
 * - Score
 * - Lives
 * - Coins
 * - Power-up status
 * - Level indicator
 * 
 * This scene runs in parallel with GameScene.
 */

import { GameState } from '../main.js';

export class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        
        // Create UI container
        this.createUI(width, height);
        
        // Listen for game events
        this.setupEventListeners();
    }

    /**
     * Create all UI elements
     */
    createUI(width, height) {
        // UI background bar
        this.uiBar = this.add.rectangle(width / 2, 25, width, 50, 0x000000, 0.5);
        
        // Score display
        this.createScoreDisplay();
        
        // Lives display
        this.createLivesDisplay();
        
        // Coins display
        this.createCoinsDisplay();
        
        // Level display
        this.createLevelDisplay(width);
        
        // Power-up indicator
        this.createPowerUpDisplay();
    }

    /**
     * Create score display
     */
    createScoreDisplay() {
        // Score label
        this.add.text(20, 10, 'SCORE', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffffff'
        });
        
        // Score value
        this.scoreText = this.add.text(20, 25, '0', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#ffd700'
        });
    }

    /**
     * Create lives display
     */
    createLivesDisplay() {
        // Lives label
        this.add.text(200, 10, 'LIVES', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffffff'
        });
        
        // Lives icons container
        this.livesContainer = this.add.container(200, 28);
        this.updateLivesDisplay();
    }

    /**
     * Update lives display
     */
    updateLivesDisplay() {
        // Clear existing icons
        this.livesContainer.removeAll(true);
        
        // Add heart icons for each life
        for (let i = 0; i < GameState.lives; i++) {
            const heart = this.add.text(i * 20, 0, '❤', {
                fontFamily: 'Arial',
                fontSize: '16px',
                color: '#e94560'
            });
            this.livesContainer.add(heart);
        }
    }

    /**
     * Create coins display
     */
    createCoinsDisplay() {
        // Coin icon
        const coinIcon = this.add.image(340, 25, 'coin').setScale(0.6);
        
        // Add spin animation
        this.tweens.add({
            targets: coinIcon,
            scaleX: 0.1,
            duration: 300,
            yoyo: true,
            repeat: -1
        });
        
        // Coins text
        this.coinsText = this.add.text(360, 18, 'x 0', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffd700'
        });
    }

    /**
     * Update coins display
     */
    updateCoinsDisplay() {
        this.coinsText.setText(`x ${GameState.coins}`);
        
        // Pop animation
        this.tweens.add({
            targets: this.coinsText,
            scale: 1.2,
            duration: 100,
            yoyo: true
        });
    }

    /**
     * Create level display
     */
    createLevelDisplay(width) {
        // Level label
        this.add.text(width - 150, 10, 'LEVEL', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffffff'
        });
        
        // Level number
        this.levelText = this.add.text(width - 150, 25, `${GameState.level}`, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#00ff00'
        });
    }

    /**
     * Create power-up display
     */
    createPowerUpDisplay() {
        this.powerUpContainer = this.add.container(500, 25);
        this.powerUpContainer.setVisible(false);
        
        // Power-up icon placeholder
        this.powerUpIcon = this.add.image(0, 0, 'mushroom').setScale(0.8);
        
        // Power-up timer bar background
        this.powerUpBarBg = this.add.rectangle(40, 0, 60, 12, 0x333333);
        
        // Power-up timer bar fill
        this.powerUpBarFill = this.add.rectangle(12, 0, 56, 8, 0x00ff00);
        this.powerUpBarFill.setOrigin(0, 0.5);
        
        this.powerUpContainer.add([this.powerUpIcon, this.powerUpBarBg, this.powerUpBarFill]);
    }

    /**
     * Show power-up indicator
     */
    showPowerUp(type, duration) {
        this.powerUpContainer.setVisible(true);
        
        // Set icon based on type
        if (type === 'speed') {
            this.powerUpIcon.setTexture('mushroom');
            this.powerUpBarFill.setFillStyle(0x00ff00);
        } else if (type === 'invincibility') {
            this.powerUpIcon.setTexture('star');
            this.powerUpBarFill.setFillStyle(0xffd700);
            
            // Rainbow effect for star power
            this.tweens.add({
                targets: this.powerUpIcon,
                angle: 360,
                duration: 500,
                repeat: -1
            });
        }
        
        // Animate timer bar
        this.tweens.add({
            targets: this.powerUpBarFill,
            scaleX: 0,
            duration: duration,
            ease: 'Linear',
            onComplete: () => {
                this.hidePowerUp();
            }
        });
    }

    /**
     * Hide power-up indicator
     */
    hidePowerUp() {
        this.powerUpContainer.setVisible(false);
        this.powerUpBarFill.setScale(1);
        this.tweens.killTweensOf(this.powerUpIcon);
        this.powerUpIcon.setAngle(0);
    }

    /**
     * Setup event listeners from GameScene
     */
    setupEventListeners() {
        const gameScene = this.scene.get('GameScene');
        
        // Score update
        gameScene.events.on('scoreUpdate', () => {
            this.updateScore();
        });
        
        // Lives update
        gameScene.events.on('livesUpdate', () => {
            this.updateLivesDisplay();
        });
        
        // Coins update
        gameScene.events.on('coinUpdate', () => {
            this.updateCoinsDisplay();
        });
        
        // Power-up collected
        gameScene.events.on('powerUpCollected', (type) => {
            const duration = type === 'star' ? 10000 : 8000;
            this.showPowerUp(type === 'star' ? 'invincibility' : 'speed', duration);
        });
        
        // Clean up when scene stops
        this.events.on('shutdown', () => {
            gameScene.events.off('scoreUpdate');
            gameScene.events.off('livesUpdate');
            gameScene.events.off('coinUpdate');
            gameScene.events.off('powerUpCollected');
        });
    }

    /**
     * Update score display with animation
     */
    updateScore() {
        const targetScore = GameState.score;
        const currentScore = parseInt(this.scoreText.text) || 0;
        
        // Animate score counting up
        this.tweens.addCounter({
            from: currentScore,
            to: targetScore,
            duration: 300,
            ease: 'Linear',
            onUpdate: (tween) => {
                this.scoreText.setText(Math.floor(tween.getValue()));
            }
        });
        
        // Pop animation
        this.tweens.add({
            targets: this.scoreText,
            scale: 1.2,
            duration: 100,
            yoyo: true
        });
    }

    /**
     * Update loop (not used much for UI)
     */
    update() {
        // Update level text if changed
        if (this.levelText.text !== `${GameState.level}`) {
            this.levelText.setText(`${GameState.level}`);
        }
    }
}
