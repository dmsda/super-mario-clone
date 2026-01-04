/**
 * MenuScene - Main Menu Scene
 * 
 * Displays the game title, start button, and controls information.
 * Handles transition to the gameplay scene.
 */

import { GameState } from '../main.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        
        // Sky gradient background
        this.createBackground();
        
        // Animated clouds
        this.createClouds();
        
        // Ground decoration
        this.createGround();
        
        // Game title with animation
        this.createTitle(width, height);
        
        // Menu buttons
        this.createMenuButtons(width, height);
        
        // High score display
        this.createHighScore(width, height);
        
        // Controls info
        this.createControlsInfo(width, height);
        
        // Decorative player sprite
        this.createPlayerPreview(width, height);
        
        // Setup keyboard input
        this.setupInput();
    }

    /**
     * Create gradient background
     */
    createBackground() {
        const { width, height } = this.cameras.main;
        
        // Create gradient using multiple rectangles
        const gradientSteps = 10;
        for (let i = 0; i < gradientSteps; i++) {
            const ratio = i / gradientSteps;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                { r: 92, g: 148, b: 252 },  // Sky blue top
                { r: 135, g: 206, b: 250 }, // Light blue bottom
                gradientSteps,
                i
            );
            const graphics = this.add.graphics();
            graphics.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
            graphics.fillRect(0, (height / gradientSteps) * i, width, height / gradientSteps + 1);
        }
    }

    /**
     * Create animated cloud background
     */
    createClouds() {
        const { width, height } = this.cameras.main;
        
        // Create multiple clouds at different positions
        const cloudPositions = [
            { x: 100, y: 80, scale: 0.8 },
            { x: 350, y: 50, scale: 1 },
            { x: 600, y: 90, scale: 0.7 },
            { x: 750, y: 60, scale: 0.9 }
        ];
        
        cloudPositions.forEach(pos => {
            const cloud = this.add.image(pos.x, pos.y, 'cloud')
                .setScale(pos.scale)
                .setAlpha(0.9);
            
            // Animate cloud movement
            this.tweens.add({
                targets: cloud,
                x: cloud.x + 50,
                duration: 4000 + Math.random() * 2000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }

    /**
     * Create ground decoration
     */
    createGround() {
        const { width, height } = this.cameras.main;
        
        // Ground tiles
        for (let x = 0; x < width; x += 32) {
            this.add.image(x + 16, height - 16, 'ground');
            this.add.image(x + 16, height - 48, 'brick');
        }
        
        // Hills in background
        this.add.image(100, height - 80, 'hill').setScale(1.5).setAlpha(0.6);
        this.add.image(600, height - 80, 'hill').setScale(1.2).setAlpha(0.5);
        
        // Bushes
        this.add.image(200, height - 75, 'bush').setScale(0.8);
        this.add.image(500, height - 75, 'bush').setScale(1);
    }

    /**
     * Create animated game title
     */
    createTitle(width, height) {
        // Title shadow
        const titleShadow = this.add.text(width / 2 + 4, 84, 'SUPER MARIO', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '36px',
            color: '#000000'
        }).setOrigin(0.5).setAlpha(0.3);

        // Main title
        const title = this.add.text(width / 2, 80, 'SUPER MARIO', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '36px',
            color: '#e94560',
            stroke: '#ffffff',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Subtitle
        const subtitle = this.add.text(width / 2, 130, 'CLONE', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '24px',
            color: '#ffd700',
            stroke: '#8b4513',
            strokeThickness: 3
        }).setOrigin(0.5);

        // Title bounce animation
        this.tweens.add({
            targets: [title, titleShadow],
            y: '-=10',
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Subtitle pulse
        this.tweens.add({
            targets: subtitle,
            scale: 1.1,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Create menu buttons
     */
    createMenuButtons(width, height) {
        // Play Game button (goes to world map or tutorial)
        this.startButton = this.createButton(
            width / 2, 
            height / 2 - 30, 
            'PLAY GAME',
            () => this.startGame()
        );

        // Tutorial button
        this.tutorialButton = this.createButton(
            width / 2,
            height / 2 + 30,
            'TUTORIAL',
            () => this.goToTutorial()
        );

        // Settings button
        this.settingsButton = this.createButton(
            width / 2,
            height / 2 + 90,
            'SETTINGS',
            () => this.goToSettings()
        );

        // Blinking "Press SPACE" indicator
        const pressSpace = this.add.text(width / 2, height / 2 + 160, '- PRESS SPACE TO START -', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: pressSpace,
            alpha: 0.3,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * Create an interactive button
     */
    createButton(x, y, text, callback) {
        // Button background
        const button = this.add.graphics();
        const buttonWidth = 220;
        const buttonHeight = 45;
        
        // Draw button
        const drawButton = (isHover = false) => {
            button.clear();
            
            // Shadow
            button.fillStyle(0x000000, 0.3);
            button.fillRoundedRect(x - buttonWidth/2 + 3, y - buttonHeight/2 + 3, buttonWidth, buttonHeight, 8);
            
            // Button base
            button.fillStyle(isHover ? 0xff6b9d : 0xe94560);
            button.fillRoundedRect(x - buttonWidth/2, y - buttonHeight/2, buttonWidth, buttonHeight, 8);
            
            // Highlight
            button.fillStyle(0xffffff, 0.3);
            button.fillRoundedRect(x - buttonWidth/2 + 4, y - buttonHeight/2 + 4, buttonWidth - 8, 10, 4);
        };
        
        drawButton();
        
        // Button text
        const buttonText = this.add.text(x, y, text, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffffff'
        }).setOrigin(0.5);
        
        // Interactive zone
        const hitArea = this.add.rectangle(x, y, buttonWidth, buttonHeight)
            .setInteractive({ useHandCursor: true })
            .on('pointerover', () => {
                drawButton(true);
                this.tweens.add({
                    targets: buttonText,
                    scale: 1.05,
                    duration: 100
                });
            })
            .on('pointerout', () => {
                drawButton(false);
                this.tweens.add({
                    targets: buttonText,
                    scale: 1,
                    duration: 100
                });
            })
            .on('pointerdown', () => {
                this.tweens.add({
                    targets: [button, buttonText],
                    y: '+=3',
                    duration: 50,
                    yoyo: true,
                    onComplete: callback
                });
            });
        
        return { button, buttonText, hitArea };
    }

    /**
     * Create high score display
     */
    createHighScore(width, height) {
        const highScore = GameState.highScore;
        
        this.add.text(width / 2, height - 100, `HIGH SCORE: ${highScore}`, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffd700'
        }).setOrigin(0.5);
    }

    /**
     * Create controls information
     */
    createControlsInfo(width, height) {
        this.controlsPanel = this.add.container(width / 2, height / 2);
        
        // Panel background
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x000000, 0.8);
        panelBg.fillRoundedRect(-180, -120, 360, 240, 16);
        panelBg.lineStyle(3, 0xffd700);
        panelBg.strokeRoundedRect(-180, -120, 360, 240, 16);
        
        // Title
        const controlsTitle = this.add.text(0, -90, 'CONTROLS', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '18px',
            color: '#ffd700'
        }).setOrigin(0.5);
        
        // Control instructions
        const instructions = [
            '← →  or  A D   MOVE',
            '↑  or  W  SPACE   JUMP',
            'DOUBLE TAP   DOUBLE JUMP',
            '',
            'STOMP ENEMIES TO DEFEAT',
            'COLLECT COINS FOR POINTS'
        ];
        
        // Close button
        const closeBtn = this.add.text(0, 95, 'PRESS ANY KEY TO CLOSE', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#e94560'
        }).setOrigin(0.5);
        
        // Add all elements to container
        this.controlsPanel.add([panelBg, controlsTitle, closeBtn]);
        
        // Add instructions to container
        instructions.forEach((text, index) => {
            const instrText = this.add.text(0, -50 + index * 28, text, {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '10px',
                color: '#ffffff'
            }).setOrigin(0.5);
            this.controlsPanel.add(instrText);
        });
        
        this.controlsPanel.setVisible(false);
        this.controlsPanel.setDepth(100);
    }

    /**
     * Create decorative player preview
     */
    createPlayerPreview(width, height) {
        const player = this.add.sprite(100, height - 100, 'player');
        player.setScale(2);
        
        // Idle animation (simple bounce)
        this.tweens.add({
            targets: player,
            y: '-=5',
            duration: 300,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Add some coins near player
        const coinPositions = [
            { x: 160, y: height - 120 },
            { x: 200, y: height - 140 },
            { x: 240, y: height - 120 }
        ];

        coinPositions.forEach((pos, i) => {
            const coin = this.add.sprite(pos.x, pos.y, 'coin');
            coin.setScale(1.5);
            
            // Coin float animation
            this.tweens.add({
                targets: coin,
                y: pos.y - 10,
                duration: 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 100
            });
            
            // Coin spin (scale animation for 2D effect)
            this.tweens.add({
                targets: coin,
                scaleX: 0.2,
                duration: 300,
                yoyo: true,
                repeat: -1,
                delay: i * 100
            });
        });

        // Add enemy
        const enemy = this.add.sprite(700, height - 100, 'enemy');
        enemy.setScale(2);
        enemy.setFlipX(true);

        // Enemy patrol animation
        this.tweens.add({
            targets: enemy,
            x: 650,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Linear',
            onYoyo: () => enemy.setFlipX(false),
            onRepeat: () => enemy.setFlipX(true)
        });
    }

    /**
     * Setup keyboard input
     */
    setupInput() {
        // Space to start
        this.input.keyboard.once('keydown-SPACE', () => {
            if (!this.controlsPanel.visible) {
                this.startGame();
            }
        });

        // Enter to start
        this.input.keyboard.once('keydown-ENTER', () => {
            if (!this.controlsPanel.visible) {
                this.startGame();
            }
        });

        // Any key to close controls panel
        this.input.keyboard.on('keydown', () => {
            if (this.controlsPanel.visible) {
                this.hideControls();
            }
        });

        // Click to close controls panel
        this.input.on('pointerdown', () => {
            if (this.controlsPanel.visible) {
                this.hideControls();
            }
        });
    }

    /**
     * Show controls panel
     */
    showControls() {
        this.controlsPanel.setVisible(true);
        this.controlsPanel.setScale(0);
        
        this.tweens.add({
            targets: this.controlsPanel,
            scale: 1,
            duration: 200,
            ease: 'Back.easeOut'
        });
    }

    /**
     * Hide controls panel
     */
    hideControls() {
        this.tweens.add({
            targets: this.controlsPanel,
            scale: 0,
            duration: 150,
            ease: 'Back.easeIn',
            onComplete: () => {
                this.controlsPanel.setVisible(false);
            }
        });
    }

    /**
     * Start the game - go to world map
     */
    startGame() {
        // Fade out and go to world map
        this.cameras.main.fadeOut(500, 0, 0, 0);
        
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('WorldMapScene');
        });
    }

    /**
     * Go to tutorial scene
     */
    goToTutorial() {
        this.cameras.main.fadeOut(300);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('TutorialScene');
        });
    }

    /**
     * Go to settings scene
     */
    goToSettings() {
        this.cameras.main.fadeOut(300);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('SettingsScene');
        });
    }
}
