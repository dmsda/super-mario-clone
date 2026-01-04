/**
 * WorldMapScene - World and Level Selection
 * 
 * Interactive world map for selecting levels.
 * Features:
 * - 3 Worlds with unique themes
 * - Level nodes with star ratings
 * - Locked/unlocked visual states
 * - Smooth navigation
 * - Progress display
 */

import { WORLDS, LEVELS, getGameProgress } from '../data/LevelData.js';
import { getAudioManager } from '../systems/AudioManager.js';

export class WorldMapScene extends Phaser.Scene {
    constructor() {
        super({ key: 'WorldMapScene' });
    }

    init(data) {
        this.selectedWorld = data?.world || 'world1';
        this.selectedLevel = data?.level || null;
        this.progress = getGameProgress();
    }

    create() {
        const { width, height } = this.cameras.main;
        
        // Create background
        this.createBackground();
        
        // Create world tabs
        this.createWorldTabs();
        
        // Create level nodes
        this.createLevelNodes();
        
        // Create player info panel
        this.createInfoPanel();
        
        // Create back button
        this.createBackButton();
        
        // Fade in
        this.cameras.main.fadeIn(300);
        
        // Setup input
        this.setupInput();
    }

    /**
     * Create themed background
     */
    createBackground() {
        const { width, height } = this.cameras.main;
        const world = WORLDS[this.selectedWorld];
        
        // Gradient background
        const graphics = this.add.graphics();
        
        // Sky gradient based on world theme
        const topColor = world.colors.sky;
        const bottomColor = Phaser.Display.Color.ValueToColor(world.colors.sky).darken(30).color;
        
        for (let y = 0; y < height; y++) {
            const ratio = y / height;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.ValueToColor(topColor),
                Phaser.Display.Color.ValueToColor(bottomColor),
                100,
                ratio * 100
            );
            graphics.lineStyle(1, Phaser.Display.Color.GetColor(color.r, color.g, color.b));
            graphics.lineBetween(0, y, width, y);
        }
        
        // Decorative elements based on theme
        this.createThemeDecorations();
        
        // Title
        this.add.text(width / 2, 50, world.name.toUpperCase(), {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // World description
        this.add.text(width / 2, 90, world.description, {
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
    }

    /**
     * Create theme-specific decorations
     */
    createThemeDecorations() {
        const { width, height } = this.cameras.main;
        const world = WORLDS[this.selectedWorld];
        
        switch (world.theme) {
            case 'grassland':
                // Hills and clouds
                for (let i = 0; i < 5; i++) {
                    this.add.image(i * 200 + 100, height - 120, 'hill')
                        .setScale(1.5)
                        .setAlpha(0.4)
                        .setTint(0x228B22);
                }
                for (let i = 0; i < 4; i++) {
                    const cloud = this.add.image(i * 250 + 50, 150 + Math.random() * 50, 'cloud')
                        .setScale(0.8)
                        .setAlpha(0.7);
                    this.tweens.add({
                        targets: cloud,
                        x: cloud.x + 30,
                        duration: 3000 + Math.random() * 2000,
                        yoyo: true,
                        repeat: -1,
                        ease: 'Sine.easeInOut'
                    });
                }
                break;
                
            case 'desert':
                // Sand dunes
                for (let i = 0; i < 4; i++) {
                    this.add.image(i * 250 + 100, height - 100, 'hill')
                        .setScale(2, 1)
                        .setAlpha(0.5)
                        .setTint(0xDEB887);
                }
                // Sun
                const sun = this.add.circle(width - 100, 100, 40, 0xFFD700);
                this.tweens.add({
                    targets: sun,
                    scale: 1.1,
                    duration: 2000,
                    yoyo: true,
                    repeat: -1
                });
                break;
                
            case 'castle':
                // Dark towers
                for (let i = 0; i < 3; i++) {
                    this.add.rectangle(i * 300 + 150, height - 150, 60, 200, 0x2F2F4F)
                        .setOrigin(0.5, 1)
                        .setAlpha(0.6);
                }
                // Lightning flashes
                this.time.addEvent({
                    delay: 5000 + Math.random() * 5000,
                    callback: () => {
                        this.cameras.main.flash(100, 255, 255, 255, true);
                    },
                    loop: true
                });
                break;
        }
    }

    /**
     * Create world selection tabs
     */
    createWorldTabs() {
        const { width } = this.cameras.main;
        const tabWidth = 180;
        const tabHeight = 50;
        const startX = (width - (tabWidth * 3 + 20)) / 2;
        
        this.worldTabs = [];
        
        Object.values(WORLDS).forEach((world, index) => {
            const x = startX + index * (tabWidth + 10) + tabWidth / 2;
            const y = 140;
            
            const isUnlocked = this.progress.data.worlds[world.id].unlocked;
            const isSelected = this.selectedWorld === world.id;
            
            // Tab background
            const tab = this.add.graphics();
            this.drawTab(tab, x - tabWidth/2, y - tabHeight/2, tabWidth, tabHeight, isSelected, isUnlocked);
            
            // World icon (number)
            const worldNum = index + 1;
            const numText = this.add.text(x - 60, y, `W${worldNum}`, {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '14px',
                color: isUnlocked ? '#ffffff' : '#666666'
            }).setOrigin(0.5);
            
            // World name
            const nameText = this.add.text(x + 10, y, world.name.split(' ')[0], {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '10px',
                color: isUnlocked ? '#ffffff' : '#666666'
            }).setOrigin(0.5);
            
            // Lock icon if locked
            if (!isUnlocked) {
                this.add.text(x + 70, y, '🔒', {
                    fontSize: '16px'
                }).setOrigin(0.5);
            }
            
            // Make interactive if unlocked
            if (isUnlocked) {
                const hitArea = this.add.rectangle(x, y, tabWidth, tabHeight)
                    .setInteractive({ useHandCursor: true })
                    .on('pointerdown', () => {
                        this.selectWorld(world.id);
                    });
            }
            
            this.worldTabs.push({ tab, numText, nameText, world: world.id });
        });
    }

    /**
     * Draw tab shape
     */
    drawTab(graphics, x, y, width, height, isSelected, isUnlocked) {
        graphics.clear();
        
        // Shadow
        graphics.fillStyle(0x000000, 0.3);
        graphics.fillRoundedRect(x + 3, y + 3, width, height, 8);
        
        // Main tab
        const color = isSelected ? 0xe94560 : (isUnlocked ? 0x4a4a4a : 0x2a2a2a);
        graphics.fillStyle(color);
        graphics.fillRoundedRect(x, y, width, height, 8);
        
        // Highlight
        if (isUnlocked) {
            graphics.fillStyle(0xffffff, 0.2);
            graphics.fillRoundedRect(x + 4, y + 4, width - 8, 10, 4);
        }
    }

    /**
     * Create level nodes on the map
     */
    createLevelNodes() {
        const { width, height } = this.cameras.main;
        const world = WORLDS[this.selectedWorld];
        
        this.levelNodes = [];
        
        // Path graphics
        const pathGraphics = this.add.graphics();
        pathGraphics.lineStyle(6, 0x8B4513);
        
        // Node positions (curved path)
        const positions = [
            { x: 150, y: height - 250 },
            { x: width / 2, y: height - 350 },
            { x: width - 150, y: height - 280 }
        ];
        
        // Draw path between nodes
        pathGraphics.beginPath();
        pathGraphics.moveTo(positions[0].x, positions[0].y);
        positions.forEach((pos, i) => {
            if (i > 0) {
                const prev = positions[i - 1];
                const cpX = (prev.x + pos.x) / 2;
                const cpY = prev.y - 50;
                pathGraphics.lineTo(pos.x, pos.y);
            }
        });
        pathGraphics.strokePath();
        
        // Create nodes
        world.levels.forEach((levelId, index) => {
            const level = LEVELS[levelId];
            const pos = positions[index];
            const isUnlocked = this.progress.isLevelUnlocked(levelId);
            const stars = this.progress.getLevelStars(levelId);
            const isCompleted = this.progress.data.levels[levelId]?.completed || false;
            
            // Node circle
            const node = this.add.graphics();
            this.drawLevelNode(node, pos.x, pos.y, isUnlocked, isCompleted, level.isBoss);
            
            // Level number
            const levelNum = this.add.text(pos.x, pos.y - 5, levelId, {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '16px',
                color: isUnlocked ? '#ffffff' : '#666666',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0.5);
            
            // Level name
            const levelName = this.add.text(pos.x, pos.y + 45, level.name, {
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '10px',
                color: isUnlocked ? '#ffffff' : '#666666'
            }).setOrigin(0.5);
            
            // Stars
            const starsText = this.add.text(pos.x, pos.y + 65, this.getStarsDisplay(stars), {
                fontSize: '16px'
            }).setOrigin(0.5);
            
            // Lock icon if locked
            if (!isUnlocked) {
                this.add.text(pos.x, pos.y + 20, '🔒', {
                    fontSize: '20px'
                }).setOrigin(0.5);
            }
            
            // Make interactive
            if (isUnlocked) {
                const hitArea = this.add.circle(pos.x, pos.y, 40)
                    .setInteractive({ useHandCursor: true })
                    .on('pointerover', () => {
                        this.tweens.add({
                            targets: [node, levelNum],
                            scale: 1.1,
                            duration: 100
                        });
                    })
                    .on('pointerout', () => {
                        this.tweens.add({
                            targets: [node, levelNum],
                            scale: 1,
                            duration: 100
                        });
                    })
                    .on('pointerdown', () => {
                        this.selectLevel(levelId);
                    });
            }
            
            this.levelNodes.push({ node, levelNum, levelName, starsText, levelId });
        });
    }

    /**
     * Draw level node
     */
    drawLevelNode(graphics, x, y, isUnlocked, isCompleted, isBoss) {
        const size = isBoss ? 50 : 40;
        
        // Shadow
        graphics.fillStyle(0x000000, 0.4);
        graphics.fillCircle(x + 3, y + 3, size);
        
        // Main circle
        let color;
        if (!isUnlocked) {
            color = 0x444444;
        } else if (isCompleted) {
            color = isBoss ? 0xffd700 : 0x00cc00;
        } else {
            color = isBoss ? 0xe94560 : 0x4a90d9;
        }
        
        graphics.fillStyle(color);
        graphics.fillCircle(x, y, size);
        
        // Highlight
        graphics.fillStyle(0xffffff, 0.3);
        graphics.fillCircle(x - 10, y - 10, size / 3);
        
        // Boss crown
        if (isBoss && isUnlocked) {
            graphics.fillStyle(0xffd700);
            graphics.fillTriangle(x - 15, y - size - 5, x, y - size - 20, x + 15, y - size - 5);
        }
    }

    /**
     * Get stars display string
     */
    getStarsDisplay(stars) {
        const filled = '⭐'.repeat(stars);
        const empty = '☆'.repeat(3 - stars);
        return filled + empty;
    }

    /**
     * Create info panel (score, coins, lives)
     */
    createInfoPanel() {
        const { width, height } = this.cameras.main;
        
        // Panel background
        const panel = this.add.graphics();
        panel.fillStyle(0x000000, 0.7);
        panel.fillRoundedRect(width - 220, height - 120, 200, 100, 12);
        
        // Total stars
        const totalStars = this.progress.getTotalStars();
        this.add.text(width - 200, height - 100, `⭐ ${totalStars} / 27`, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            color: '#ffd700'
        });
        
        // Total score
        this.add.text(width - 200, height - 75, `SCORE: ${this.progress.data.totalScore}`, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffffff'
        });
        
        // Total coins
        this.add.text(width - 200, height - 55, `COINS: ${this.progress.data.totalCoins}`, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffd700'
        });
    }

    /**
     * Create back button
     */
    createBackButton() {
        const backBtn = this.add.text(30, 30, '← BACK', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: '#e94560',
            padding: { x: 15, y: 10 }
        })
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => backBtn.setStyle({ backgroundColor: '#ff6b9d' }))
        .on('pointerout', () => backBtn.setStyle({ backgroundColor: '#e94560' }))
        .on('pointerdown', () => {
            this.cameras.main.fadeOut(300);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('MenuScene');
            });
        });
    }

    /**
     * Setup keyboard input
     */
    setupInput() {
        // ESC to go back
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.start('MenuScene');
        });
    }

    /**
     * Select a different world
     */
    selectWorld(worldId) {
        if (worldId === this.selectedWorld) return;
        
        this.cameras.main.fadeOut(200);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.restart({ world: worldId });
        });
    }

    /**
     * Select and start a level
     */
    selectLevel(levelId) {
        const level = LEVELS[levelId];
        
        // Check for story before level
        if (level.storyBefore) {
            this.scene.start('StoryScene', { 
                storyId: level.storyBefore, 
                nextScene: 'GameScene',
                levelId: levelId 
            });
        } else {
            this.cameras.main.fadeOut(300);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('GameScene', { levelId: levelId });
            });
        }
    }
}
