/**
 * TutorialScene - Interactive Tutorial for New Players
 * 
 * Step-by-step guide for game controls:
 * - Visual demonstrations
 * - Practice areas
 * - Skippable for returning players
 */

import { getGameProgress } from '../data/LevelData.js';

export class TutorialScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TutorialScene' });
    }

    init() {
        this.currentStep = 0;
        this.progress = getGameProgress();
    }

    create() {
        const { width, height } = this.cameras.main;

        // Background
        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

        // Ground for demo
        this.createDemoArea();

        // Tutorial steps
        this.tutorialSteps = this.getTutorialSteps();

        // UI elements
        this.createUI();

        // Show first step
        this.showStep(0);

        // Setup input
        this.setupInput();

        // Fade in
        this.cameras.main.fadeIn(300);
    }

    /**
     * Create demo area with player and platforms
     */
    createDemoArea() {
        const { width, height } = this.cameras.main;

        // Ground
        for (let x = 0; x < width; x += 32) {
            this.add.image(x + 16, height - 50, 'ground');
        }

        // Platform
        for (let i = 0; i < 4; i++) {
            this.add.image(300 + i * 32, height - 180, 'brick');
        }

        // Demo player (not interactive, just for show)
        this.demoPlayer = this.add.image(100, height - 100, 'player')
            .setScale(2);

        // Demo coin
        this.demoCoin = this.add.image(350, height - 220, 'coin')
            .setScale(1.5);
        this.tweens.add({
            targets: this.demoCoin,
            y: this.demoCoin.y - 10,
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        // Demo enemy
        this.demoEnemy = this.add.image(500, height - 100, 'enemy')
            .setScale(1.5);
        this.tweens.add({
            targets: this.demoEnemy,
            x: this.demoEnemy.x - 50,
            duration: 1500,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * Get tutorial step definitions
     */
    getTutorialSteps() {
        return [
            {
                title: 'Welcome!',
                text: 'Welcome to Super Mario Clone!\nLet me show you how to play.',
                highlight: null,
                demo: null
            },
            {
                title: 'Movement',
                text: 'Use ← → arrow keys or A D to move left and right.',
                highlight: 'player',
                demo: 'move',
                keys: ['←', '→', 'A', 'D']
            },
            {
                title: 'Jumping',
                text: 'Press SPACE, W, or ↑ to jump!\nYou can also double jump in mid-air.',
                highlight: 'player',
                demo: 'jump',
                keys: ['SPACE', 'W', '↑']
            },
            {
                title: 'Collect Coins',
                text: 'Collect golden coins for points!\nThey are scattered throughout each level.',
                highlight: 'coin',
                demo: null
            },
            {
                title: 'Defeat Enemies',
                text: 'Jump ON TOP of enemies to defeat them!\nBut be careful - touching them from the side hurts!',
                highlight: 'enemy',
                demo: 'stomp'
            },
            {
                title: 'Ready!',
                text: 'You are ready to begin your adventure!\nCollect stars by scoring high in each level.',
                highlight: null,
                demo: null
            }
        ];
    }

    /**
     * Create UI elements
     */
    createUI() {
        const { width, height } = this.cameras.main;

        // Title
        this.titleText = this.add.text(width / 2, 40, 'TUTORIAL', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '28px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Instruction box
        const boxY = 120;
        this.instructionBox = this.add.graphics();
        this.instructionBox.fillStyle(0x000000, 0.8);
        this.instructionBox.fillRoundedRect(width / 2 - 300, boxY, 600, 140, 16);
        this.instructionBox.lineStyle(3, 0x4a90d9);
        this.instructionBox.strokeRoundedRect(width / 2 - 300, boxY, 600, 140, 16);

        // Step title
        this.stepTitle = this.add.text(width / 2, boxY + 30, '', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '18px',
            color: '#4a90d9'
        }).setOrigin(0.5);

        // Step text
        this.stepText = this.add.text(width / 2, boxY + 80, '', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '16px',
            color: '#ffffff',
            align: 'center',
            lineSpacing: 8
        }).setOrigin(0.5);

        // Key display container
        this.keyDisplay = this.add.container(width / 2, boxY + 120);

        // Progress dots
        this.createProgressDots();

        // Navigation buttons
        this.createNavButtons();

        // Skip button
        this.createSkipButton();
    }

    /**
     * Create progress indicator dots
     */
    createProgressDots() {
        const { width } = this.cameras.main;
        this.progressDots = [];

        const startX = width / 2 - (this.tutorialSteps.length * 20) / 2;

        this.tutorialSteps.forEach((_, index) => {
            const dot = this.add.circle(startX + index * 25, 280, 8, 0x333333);
            this.progressDots.push(dot);
        });
    }

    /**
     * Create navigation buttons
     */
    createNavButtons() {
        const { width, height } = this.cameras.main;

        // Previous button
        this.prevBtn = this.add.text(width / 2 - 150, height - 80, '← BACK', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#4a4a4a',
            padding: { x: 20, y: 12 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.prevBtn.setStyle({ backgroundColor: '#666666' }))
        .on('pointerout', () => this.prevBtn.setStyle({ backgroundColor: '#4a4a4a' }))
        .on('pointerdown', () => this.prevStep());

        // Next button
        this.nextBtn = this.add.text(width / 2 + 150, height - 80, 'NEXT →', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#4a90d9',
            padding: { x: 20, y: 12 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.nextBtn.setStyle({ backgroundColor: '#6ab0f9' }))
        .on('pointerout', () => this.nextBtn.setStyle({ backgroundColor: '#4a90d9' }))
        .on('pointerdown', () => this.nextStep());
    }

    /**
     * Create skip button
     */
    createSkipButton() {
        const skipBtn = this.add.text(this.cameras.main.width - 30, 30, 'SKIP', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#888888'
        })
        .setOrigin(1, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => skipBtn.setStyle({ color: '#ffffff' }))
        .on('pointerout', () => skipBtn.setStyle({ color: '#888888' }))
        .on('pointerdown', () => this.completeTutorial());
    }

    /**
     * Setup keyboard input
     */
    setupInput() {
        this.input.keyboard.on('keydown-RIGHT', () => this.nextStep());
        this.input.keyboard.on('keydown-LEFT', () => this.prevStep());
        this.input.keyboard.on('keydown-SPACE', () => this.nextStep());
        this.input.keyboard.on('keydown-ESC', () => this.completeTutorial());
    }

    /**
     * Show a specific step
     */
    showStep(index) {
        if (index < 0 || index >= this.tutorialSteps.length) return;

        this.currentStep = index;
        const step = this.tutorialSteps[index];

        // Update UI
        this.stepTitle.setText(step.title);
        this.stepText.setText(step.text);

        // Update progress dots
        this.progressDots.forEach((dot, i) => {
            dot.setFillStyle(i === index ? 0x4a90d9 : (i < index ? 0x00cc00 : 0x333333));
        });

        // Update button visibility
        this.prevBtn.setVisible(index > 0);
        
        if (index === this.tutorialSteps.length - 1) {
            this.nextBtn.setText('START! →');
            this.nextBtn.setStyle({ backgroundColor: '#00cc00' });
        } else {
            this.nextBtn.setText('NEXT →');
            this.nextBtn.setStyle({ backgroundColor: '#4a90d9' });
        }

        // Show key display
        this.showKeys(step.keys);

        // Highlight element
        this.highlightElement(step.highlight);

        // Play demo animation
        this.playDemo(step.demo);
    }

    /**
     * Show keyboard keys for this step
     */
    showKeys(keys) {
        this.keyDisplay.removeAll(true);

        if (!keys) return;

        keys.forEach((key, index) => {
            const keyBox = this.add.graphics();
            keyBox.fillStyle(0x333333);
            keyBox.fillRoundedRect(-80 + index * 55, -15, 50, 30, 6);
            keyBox.lineStyle(2, 0x666666);
            keyBox.strokeRoundedRect(-80 + index * 55, -15, 50, 30, 6);

            const keyText = this.add.text(-55 + index * 55, 0, key, {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '10px',
                color: '#ffffff'
            }).setOrigin(0.5);

            this.keyDisplay.add([keyBox, keyText]);
        });
    }

    /**
     * Highlight a demo element
     */
    highlightElement(element) {
        // Remove existing highlight
        if (this.highlightGraphics) {
            this.highlightGraphics.destroy();
        }

        if (!element) return;

        let target;
        switch (element) {
            case 'player':
                target = this.demoPlayer;
                break;
            case 'coin':
                target = this.demoCoin;
                break;
            case 'enemy':
                target = this.demoEnemy;
                break;
        }

        if (target) {
            this.highlightGraphics = this.add.graphics();
            this.highlightGraphics.lineStyle(4, 0xffd700);
            this.highlightGraphics.strokeCircle(target.x, target.y, 50);

            this.tweens.add({
                targets: this.highlightGraphics,
                alpha: 0.3,
                duration: 500,
                yoyo: true,
                repeat: -1
            });
        }
    }

    /**
     * Play demo animation
     */
    playDemo(demoType) {
        // Stop any existing demo
        this.tweens.killTweensOf(this.demoPlayer);

        // Reset player position
        this.demoPlayer.setPosition(100, this.cameras.main.height - 100);

        if (!demoType) return;

        switch (demoType) {
            case 'move':
                this.tweens.add({
                    targets: this.demoPlayer,
                    x: 250,
                    duration: 1500,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });
                break;

            case 'jump':
                this.tweens.add({
                    targets: this.demoPlayer,
                    y: this.demoPlayer.y - 100,
                    duration: 400,
                    yoyo: true,
                    repeat: -1,
                    repeatDelay: 500,
                    ease: 'Sine.easeOut'
                });
                break;

            case 'stomp':
                this.tweens.timeline({
                    targets: this.demoPlayer,
                    loop: -1,
                    tweens: [
                        { x: 400, duration: 1000, ease: 'Linear' },
                        { y: this.demoPlayer.y - 120, duration: 300, ease: 'Sine.easeOut' },
                        { x: 500, y: this.demoPlayer.y, duration: 300, ease: 'Sine.easeIn' },
                        { x: 100, duration: 1000, ease: 'Linear' }
                    ]
                });
                break;
        }
    }

    /**
     * Go to previous step
     */
    prevStep() {
        if (this.currentStep > 0) {
            this.showStep(this.currentStep - 1);
        }
    }

    /**
     * Go to next step
     */
    nextStep() {
        if (this.currentStep < this.tutorialSteps.length - 1) {
            this.showStep(this.currentStep + 1);
        } else {
            this.completeTutorial();
        }
    }

    /**
     * Complete tutorial and go to world map
     */
    completeTutorial() {
        // Mark tutorial as completed
        this.progress.data.tutorialCompleted = true;
        this.progress.data.firstPlay = false;
        this.progress.save();

        // Transition to world map
        this.cameras.main.fadeOut(300);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('WorldMapScene');
        });
    }
}
