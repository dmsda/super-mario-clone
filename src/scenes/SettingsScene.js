/**
 * SettingsScene - Game Settings and Options
 * 
 * Allows players to configure:
 * - Audio (Music/SFX volume)
 * - Controls (keyboard mapping)
 * - Difficulty level
 * - Accessibility options
 */

import { getGameProgress } from '../data/LevelData.js';
import { getAudioManager } from '../systems/AudioManager.js';

export class SettingsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SettingsScene' });
    }

    init() {
        this.progress = getGameProgress();
        this.settings = this.progress.data.settings;
    }

    create() {
        const { width, height } = this.cameras.main;

        // Background
        this.createBackground();

        // Title
        this.add.text(width / 2, 50, 'SETTINGS', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '32px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Create settings sections
        this.createAudioSection();
        this.createGameplaySection();
        this.createAccessibilitySection();

        // Create buttons
        this.createButtons();

        // Fade in
        this.cameras.main.fadeIn(300);
    }

    /**
     * Create background
     */
    createBackground() {
        const { width, height } = this.cameras.main;

        // Gradient
        const graphics = this.add.graphics();
        for (let y = 0; y < height; y++) {
            const ratio = y / height;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                { r: 26, g: 26, b: 46 },
                { r: 15, g: 15, b: 30 },
                100,
                ratio * 100
            );
            graphics.lineStyle(1, Phaser.Display.Color.GetColor(color.r, color.g, color.b));
            graphics.lineBetween(0, y, width, y);
        }
    }

    /**
     * Create audio settings section
     */
    createAudioSection() {
        const { width } = this.cameras.main;
        const startY = 120;

        // Section title
        this.add.text(width / 2, startY, '🔊 AUDIO', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#4a90d9'
        }).setOrigin(0.5);

        // Music volume slider
        this.createSlider(width / 2, startY + 50, 'Music', this.settings.musicVolume, (value) => {
            this.settings.musicVolume = value;
            const audioManager = getAudioManager(this);
            if (audioManager) {
                audioManager.setMusicVolume(value);
            }
        });

        // SFX volume slider
        this.createSlider(width / 2, startY + 100, 'Sound FX', this.settings.sfxVolume, (value) => {
            this.settings.sfxVolume = value;
            const audioManager = getAudioManager(this);
            if (audioManager) {
                audioManager.setSFXVolume(value);
                // Play test sound
                audioManager.play('coin');
            }
        });
    }

    /**
     * Create gameplay settings section
     */
    createGameplaySection() {
        const { width } = this.cameras.main;
        const startY = 260;

        // Section title
        this.add.text(width / 2, startY, '🎮 GAMEPLAY', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#4a90d9'
        }).setOrigin(0.5);

        // Difficulty selector
        this.createSelector(width / 2, startY + 50, 'Difficulty', 
            ['easy', 'normal', 'hard'],
            ['Easy', 'Normal', 'Hard'],
            this.settings.difficulty,
            (value) => {
                this.settings.difficulty = value;
            }
        );
    }

    /**
     * Create accessibility settings section
     */
    createAccessibilitySection() {
        const { width } = this.cameras.main;
        const startY = 380;

        // Section title
        this.add.text(width / 2, startY, '♿ ACCESSIBILITY', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#4a90d9'
        }).setOrigin(0.5);

        // Large UI toggle
        this.createToggle(width / 2, startY + 50, 'Large UI', this.settings.largeUI, (value) => {
            this.settings.largeUI = value;
        });

        // Auto-run toggle
        this.createToggle(width / 2, startY + 100, 'Auto Run', this.settings.autoRun, (value) => {
            this.settings.autoRun = value;
        });
    }

    /**
     * Create a slider control
     */
    createSlider(x, y, label, initialValue, onChange) {
        const sliderWidth = 200;
        const sliderHeight = 20;

        // Label
        this.add.text(x - 180, y, label, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff'
        }).setOrigin(0, 0.5);

        // Track
        const track = this.add.graphics();
        track.fillStyle(0x333333);
        track.fillRoundedRect(x - sliderWidth / 2, y - sliderHeight / 2, sliderWidth, sliderHeight, 5);

        // Fill
        const fill = this.add.graphics();
        this.updateSliderFill(fill, x, y, sliderWidth, sliderHeight, initialValue);

        // Handle
        const handleX = x - sliderWidth / 2 + initialValue * sliderWidth;
        const handle = this.add.circle(handleX, y, 15, 0x4a90d9)
            .setInteractive({ useHandCursor: true, draggable: true });

        // Value text
        const valueText = this.add.text(x + 130, y, Math.round(initialValue * 100) + '%', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffffff'
        }).setOrigin(0, 0.5);

        // Drag handling
        this.input.setDraggable(handle);
        handle.on('drag', (pointer, dragX) => {
            const minX = x - sliderWidth / 2;
            const maxX = x + sliderWidth / 2;
            const clampedX = Phaser.Math.Clamp(dragX, minX, maxX);
            handle.x = clampedX;

            const value = (clampedX - minX) / sliderWidth;
            this.updateSliderFill(fill, x, y, sliderWidth, sliderHeight, value);
            valueText.setText(Math.round(value * 100) + '%');
            onChange(value);
        });
    }

    /**
     * Update slider fill graphics
     */
    updateSliderFill(graphics, x, y, width, height, value) {
        graphics.clear();
        graphics.fillStyle(0x4a90d9);
        graphics.fillRoundedRect(
            x - width / 2, 
            y - height / 2, 
            width * value, 
            height, 
            5
        );
    }

    /**
     * Create a selector control
     */
    createSelector(x, y, label, values, labels, currentValue, onChange) {
        // Label
        this.add.text(x - 180, y, label, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff'
        }).setOrigin(0, 0.5);

        let currentIndex = values.indexOf(currentValue);
        if (currentIndex === -1) currentIndex = 1; // Default to middle

        // Option buttons
        const buttonWidth = 80;
        const spacing = 10;
        const startX = x - ((values.length * buttonWidth + (values.length - 1) * spacing) / 2);

        const buttons = [];

        values.forEach((value, index) => {
            const btnX = startX + index * (buttonWidth + spacing) + buttonWidth / 2;
            const isSelected = index === currentIndex;

            const btn = this.add.text(btnX, y, labels[index], {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '10px',
                color: isSelected ? '#ffffff' : '#666666',
                backgroundColor: isSelected ? '#4a90d9' : '#333333',
                padding: { x: 12, y: 8 }
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                buttons.forEach((b, i) => {
                    if (i === index) {
                        b.setStyle({ color: '#ffffff', backgroundColor: '#4a90d9' });
                    } else {
                        b.setStyle({ color: '#666666', backgroundColor: '#333333' });
                    }
                });
                onChange(value);
            });

            buttons.push(btn);
        });
    }

    /**
     * Create a toggle control
     */
    createToggle(x, y, label, initialValue, onChange) {
        // Label
        this.add.text(x - 180, y, label, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff'
        }).setOrigin(0, 0.5);

        let isOn = initialValue;

        // Toggle track
        const track = this.add.graphics();
        const trackWidth = 60;
        const trackHeight = 30;

        const updateToggle = () => {
            track.clear();
            track.fillStyle(isOn ? 0x00cc00 : 0x333333);
            track.fillRoundedRect(x - trackWidth / 2, y - trackHeight / 2, trackWidth, trackHeight, 15);

            handle.x = isOn ? x + trackWidth / 2 - 18 : x - trackWidth / 2 + 18;
        };

        updateToggle();

        // Handle
        const handle = this.add.circle(x, y, 12, 0xffffff)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                isOn = !isOn;
                updateToggle();
                onChange(isOn);
            });

        updateToggle();

        // Click on track also toggles
        const hitArea = this.add.rectangle(x, y, trackWidth, trackHeight)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                isOn = !isOn;
                updateToggle();
                onChange(isOn);
            });
    }

    /**
     * Create bottom buttons
     */
    createButtons() {
        const { width, height } = this.cameras.main;

        // Reset progress button
        const resetBtn = this.add.text(width / 2 - 150, height - 100, 'RESET PROGRESS', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ff6666',
            backgroundColor: '#330000',
            padding: { x: 15, y: 10 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => resetBtn.setStyle({ backgroundColor: '#660000' }))
        .on('pointerout', () => resetBtn.setStyle({ backgroundColor: '#330000' }))
        .on('pointerdown', () => this.confirmReset());

        // Save and back button
        const saveBtn = this.add.text(width / 2 + 100, height - 100, 'SAVE & BACK', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff',
            backgroundColor: '#00cc00',
            padding: { x: 20, y: 12 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => saveBtn.setStyle({ backgroundColor: '#00ff00' }))
        .on('pointerout', () => saveBtn.setStyle({ backgroundColor: '#00cc00' }))
        .on('pointerdown', () => this.saveAndBack());

        // Back without saving
        this.add.text(30, 30, '← BACK', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#888888'
        })
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.goBack());
    }

    /**
     * Confirm reset progress
     */
    confirmReset() {
        const { width, height } = this.cameras.main;

        // Overlay
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
            .setInteractive();

        // Confirm dialog
        const dialog = this.add.graphics();
        dialog.fillStyle(0x1a1a2e);
        dialog.fillRoundedRect(width / 2 - 200, height / 2 - 80, 400, 160, 16);
        dialog.lineStyle(3, 0xff6666);
        dialog.strokeRoundedRect(width / 2 - 200, height / 2 - 80, 400, 160, 16);

        const text = this.add.text(width / 2, height / 2 - 40, 'Reset all progress?\nThis cannot be undone!', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        const yesBtn = this.add.text(width / 2 - 80, height / 2 + 30, 'YES', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#cc0000',
            padding: { x: 20, y: 10 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
            this.progress.reset();
            overlay.destroy();
            dialog.destroy();
            text.destroy();
            yesBtn.destroy();
            noBtn.destroy();
            this.scene.restart();
        });

        const noBtn = this.add.text(width / 2 + 80, height / 2 + 30, 'NO', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#666666',
            padding: { x: 20, y: 10 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
            overlay.destroy();
            dialog.destroy();
            text.destroy();
            yesBtn.destroy();
            noBtn.destroy();
        });
    }

    /**
     * Save settings and go back
     */
    saveAndBack() {
        this.progress.save();
        this.goBack();
    }

    /**
     * Go back to menu
     */
    goBack() {
        this.cameras.main.fadeOut(300);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('MenuScene');
        });
    }
}
