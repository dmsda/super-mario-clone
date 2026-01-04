/**
 * StoryScene - Cutscene and Dialogue System
 * 
 * Displays story cutscenes with:
 * - Character portraits
 * - Typewriter text effect
 * - Background illustrations
 * - Skip functionality
 * 
 * Now uses StoryData.js for comprehensive story content!
 */

import { STORY_CONTENT, CHARACTERS, getStoryById } from '../data/StoryData.js';

export class StoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StoryScene' });
    }

    init(data) {
        this.storyId = data?.storyId || 'intro';
        this.nextScene = data?.nextScene || 'WorldMapScene';
        this.levelId = data?.levelId || null;
        this.currentPage = 0;
    }

    create() {
        const { width, height } = this.cameras.main;
        
        // Get story content from StoryData
        this.storyContent = getStoryById(this.storyId);
        
        // Create background
        this.createBackground();
        
        // Create dialogue box
        this.createDialogueBox();
        
        // Create skip button
        this.createSkipButton();
        
        // Create page counter
        this.createPageCounter();
        
        // Show first page
        this.showPage(0);
        
        // Setup input
        this.setupInput();
        
        // Fade in
        this.cameras.main.fadeIn(500);
    }

    /**
     * Get story content by ID - now uses StoryData
     */
    getStoryContent(storyId) {
        return getStoryById(storyId);
    }

    /**
     * Create page counter display
     */
    createPageCounter() {
        this.pageCounter = this.add.text(this.cameras.main.width / 2, 95, '', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#888888'
        }).setOrigin(0.5);
        this.updatePageCounter();
    }

    /**
     * Update page counter
     */
    updatePageCounter() {
        const total = this.storyContent.pages.length;
        const current = this.currentPage + 1;
        this.pageCounter.setText(`${current} / ${total}`);
    }

    /**
     * Create background based on story theme
     */
    createBackground() {
        const { width, height } = this.cameras.main;
        
        // Dark overlay
        this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        
        // Decorative stars
        for (let i = 0; i < 30; i++) {
            const star = this.add.circle(
                Math.random() * width,
                Math.random() * height * 0.6,
                Math.random() * 2 + 1,
                0xffffff
            );
            this.tweens.add({
                targets: star,
                alpha: 0.3,
                duration: 1000 + Math.random() * 1000,
                yoyo: true,
                repeat: -1
            });
        }
        
        // Title
        this.titleText = this.add.text(width / 2, 60, this.storyContent.title, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '24px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
    }

    /**
     * Create dialogue box
     */
    createDialogueBox() {
        const { width, height } = this.cameras.main;
        
        // Dialogue box background
        const boxY = height - 180;
        const boxHeight = 150;
        
        this.dialogueBox = this.add.graphics();
        this.dialogueBox.fillStyle(0x1a1a2e, 0.95);
        this.dialogueBox.fillRoundedRect(40, boxY, width - 80, boxHeight, 16);
        this.dialogueBox.lineStyle(3, 0xffd700);
        this.dialogueBox.strokeRoundedRect(40, boxY, width - 80, boxHeight, 16);
        
        // Character name
        this.characterName = this.add.text(70, boxY + 15, '', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffd700'
        });
        
        // Dialogue text
        this.dialogueText = this.add.text(70, boxY + 45, '', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '16px',
            color: '#ffffff',
            wordWrap: { width: width - 160 },
            lineSpacing: 8
        });
        
        // Portrait frame
        this.portraitFrame = this.add.graphics();
        this.portraitFrame.fillStyle(0x2a2a4e);
        this.portraitFrame.fillRoundedRect(width - 180, boxY - 80, 120, 120, 12);
        this.portraitFrame.lineStyle(2, 0xffd700);
        this.portraitFrame.strokeRoundedRect(width - 180, boxY - 80, 120, 120, 12);
        
        // Portrait image
        this.portrait = this.add.image(width - 120, boxY - 20, 'player')
            .setScale(3)
            .setVisible(false);
        
        // Continue indicator
        this.continueText = this.add.text(width - 100, boxY + boxHeight - 25, '▼ NEXT', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffffff'
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: this.continueText,
            y: this.continueText.y + 5,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * Create skip button
     */
    createSkipButton() {
        const skipBtn = this.add.text(this.cameras.main.width - 30, 30, 'SKIP →', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#888888',
            backgroundColor: '#333333',
            padding: { x: 10, y: 8 }
        })
        .setOrigin(1, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => skipBtn.setStyle({ color: '#ffffff' }))
        .on('pointerout', () => skipBtn.setStyle({ color: '#888888' }))
        .on('pointerdown', () => this.skipStory());
    }

    /**
     * Setup input handlers
     */
    setupInput() {
        // Click/tap to advance
        this.input.on('pointerdown', () => {
            if (this.isTyping) {
                this.finishTyping();
            } else {
                this.nextPage();
            }
        });
        
        // Space/Enter to advance
        this.input.keyboard.on('keydown-SPACE', () => {
            if (this.isTyping) {
                this.finishTyping();
            } else {
                this.nextPage();
            }
        });
        
        this.input.keyboard.on('keydown-ENTER', () => {
            if (this.isTyping) {
                this.finishTyping();
            } else {
                this.nextPage();
            }
        });
        
        // ESC to skip
        this.input.keyboard.on('keydown-ESC', () => this.skipStory());
    }

    /**
     * Show a specific page
     */
    showPage(index) {
        if (index >= this.storyContent.pages.length) {
            this.endStory();
            return;
        }
        
        this.currentPage = index;
        const page = this.storyContent.pages[index];
        
        // Update page counter
        this.updatePageCounter();
        
        // Get character name from CHARACTERS data or fall back to character id
        const characterId = page.character;
        const characterData = CHARACTERS[characterId];
        const displayName = characterData ? characterData.name : (characterId.charAt(0).toUpperCase() + characterId.slice(1));
        this.characterName.setText(displayName);
        
        // Update portrait
        if (page.portrait) {
            this.portrait.setTexture(page.portrait);
            this.portrait.setVisible(true);
            this.portraitFrame.setVisible(true);
            
            // Entrance animation
            this.portrait.setScale(0);
            this.tweens.add({
                targets: this.portrait,
                scale: 3,
                duration: 200,
                ease: 'Back.easeOut'
            });
        } else {
            this.portrait.setVisible(false);
        }
        
        // Typewriter effect
        this.typeText(page.text);
    }

    /**
     * Typewriter text effect
     */
    typeText(text) {
        this.isTyping = true;
        this.fullText = text;
        this.currentText = '';
        this.charIndex = 0;
        
        this.dialogueText.setText('');
        this.continueText.setVisible(false);
        
        this.typeTimer = this.time.addEvent({
            delay: 30,
            callback: () => {
                if (this.charIndex < this.fullText.length) {
                    this.currentText += this.fullText[this.charIndex];
                    this.dialogueText.setText(this.currentText);
                    this.charIndex++;
                } else {
                    this.finishTyping();
                }
            },
            repeat: this.fullText.length - 1
        });
    }

    /**
     * Finish typing immediately
     */
    finishTyping() {
        if (this.typeTimer) {
            this.typeTimer.remove();
        }
        this.dialogueText.setText(this.fullText);
        this.isTyping = false;
        this.continueText.setVisible(true);
    }

    /**
     * Go to next page
     */
    nextPage() {
        this.showPage(this.currentPage + 1);
    }

    /**
     * Skip the entire story
     */
    skipStory() {
        this.endStory();
    }

    /**
     * End story and transition
     */
    endStory() {
        this.cameras.main.fadeOut(500);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            if (this.levelId) {
                this.scene.start(this.nextScene, { levelId: this.levelId });
            } else {
                this.scene.start(this.nextScene);
            }
        });
    }
}
