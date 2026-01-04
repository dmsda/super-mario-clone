/**
 * Super Mario Clone - Main Game Configuration
 * 
 * This is the entry point for the game. It configures Phaser.js 3
 * with Arcade Physics and registers all game scenes.
 * 
 * @author Game Developer
 * @version 2.0.0 - Multi-level update
 */

// Import all game scenes
import { PreloadScene } from './scenes/PreloadScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { WorldMapScene } from './scenes/WorldMapScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { TutorialScene } from './scenes/TutorialScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';

/**
 * Game Configuration Object
 * Defines the core settings for Phaser.js game instance
 */
const config = {
    // Rendering configuration
    type: Phaser.AUTO, // WebGL with Canvas fallback
    
    // Game dimensions (16:9 aspect ratio for modern screens)
    width: 800,
    height: 600,
    
    // DOM container
    parent: 'game-container',
    
    // Background color
    backgroundColor: '#5c94fc', // Classic Mario sky blue
    
    // Pixel art rendering (no anti-aliasing)
    pixelArt: true,
    
    // Physics configuration
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 800 }, // Global gravity
            debug: false, // Set to true for collision box visualization
            tileBias: 16 // Improves tilemap collision accuracy
        }
    },
    
    // Responsive scaling configuration
    scale: {
        mode: Phaser.Scale.FIT, // Maintain aspect ratio
        autoCenter: Phaser.Scale.CENTER_BOTH, // Center in container
        min: {
            width: 400,
            height: 300
        },
        max: {
            width: 1600,
            height: 1200
        }
    },
    
    // Input configuration
    input: {
        keyboard: true,
        touch: true,
        gamepad: true
    },
    
    // Audio configuration
    audio: {
        disableWebAudio: false
    },
    
    // Scene registration (order matters for scene management)
    scene: [
        PreloadScene,
        MenuScene,
        WorldMapScene,
        StoryScene,
        TutorialScene,
        SettingsScene,
        GameScene,
        UIScene
    ]
};

/**
 * Game Constants
 * Centralized configuration for game mechanics
 */
export const GAME_CONFIG = {
    // Player physics
    PLAYER: {
        SPEED: 200,
        JUMP_FORCE: -400,
        DOUBLE_JUMP_FORCE: -350,
        ACCELERATION: 800,
        FRICTION: 600,
        MAX_LIVES: 3,
        INVINCIBILITY_DURATION: 1500 // ms
    },
    
    // Enemy settings
    ENEMY: {
        PATROL_SPEED: 80,
        JUMP_ENEMY_FORCE: -300
    },
    
    // Item values
    ITEMS: {
        COIN_VALUE: 100,
        POWER_UP_DURATION: 10000 // ms
    },
    
    // Camera settings
    CAMERA: {
        LERP: 0.1, // Smooth follow factor
        DEAD_ZONE: { width: 100, height: 50 }
    },
    
    // Tile settings
    TILE: {
        SIZE: 32
    }
};

/**
 * Global Game State
 * Tracks persistent data across scenes
 */
export const GameState = {
    score: 0,
    lives: 3,
    level: 1,
    coins: 0,
    highScore: parseInt(localStorage.getItem('marioClone_highScore')) || 0,
    powerUp: null,
    
    // Reset game state for new game
    reset() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.coins = 0;
        this.powerUp = null;
    },
    
    // Save high score
    saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('marioClone_highScore', this.highScore);
        }
    }
};

// Create and start the game
const game = new Phaser.Game(config);

// Handle window focus/blur for audio
window.addEventListener('blur', () => {
    if (game.sound) {
        game.sound.pauseAll();
    }
});

window.addEventListener('focus', () => {
    if (game.sound) {
        game.sound.resumeAll();
    }
});

// Export game instance for debugging (optional)
window.game = game;
