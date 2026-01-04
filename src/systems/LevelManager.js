/**
 * LevelManager - Level Loading and Management System
 * 
 * Handles:
 * - Loading level data from JSON
 * - Spawning entities (enemies, coins, power-ups)
 * - Managing checkpoints
 * - Level transitions
 * - Procedural level generation fallback
 */

export class LevelManager {
    /**
     * Create a level manager
     * @param {Phaser.Scene} scene - The game scene
     */
    constructor(scene) {
        this.scene = scene;
        this.currentLevel = 1;
        this.levelData = null;
        this.checkpoints = [];
        this.lastCheckpoint = null;
    }

    /**
     * Load and create a level
     * @param {number} levelNum - Level number to load
     */
    loadLevel(levelNum) {
        this.currentLevel = levelNum;
        
        // Try to load from tilemap, fallback to procedural
        const tilemapKey = `level${levelNum}`;
        
        if (this.scene.cache.tilemap.has(tilemapKey)) {
            this.createFromTilemap(tilemapKey);
        } else {
            console.log(`[LevelManager] No tilemap for level ${levelNum}, using procedural generation`);
            this.createProceduralLevel();
        }
    }

    /**
     * Create level from tilemap
     * @param {string} key - Tilemap cache key
     */
    createFromTilemap(key) {
        // Create tilemap
        const map = this.scene.make.tilemap({ key });
        
        // Add tilesets
        const tileset = map.addTilesetImage('tileset', 'tileset');
        
        // Create layers
        if (map.getLayer('background')) {
            const bgLayer = map.createLayer('background', tileset, 0, 0);
            bgLayer.setScrollFactor(0.5); // Parallax
        }
        
        if (map.getLayer('ground')) {
            const groundLayer = map.createLayer('ground', tileset, 0, 0);
            groundLayer.setCollisionByProperty({ collides: true });
            this.scene.groundLayer = groundLayer;
        }
        
        if (map.getLayer('platforms')) {
            const platformLayer = map.createLayer('platforms', tileset, 0, 0);
            platformLayer.setCollisionByProperty({ collides: true });
            this.scene.platformLayer = platformLayer;
        }
        
        // Parse object layer
        const objectLayer = map.getObjectLayer('objects');
        if (objectLayer) {
            this.parseObjectLayer(objectLayer.objects);
        }
        
        // Set level dimensions
        this.scene.levelWidth = map.widthInPixels;
        this.scene.levelHeight = map.heightInPixels;
    }

    /**
     * Parse object layer and spawn entities
     * @param {Array} objects - Objects from tilemap
     */
    parseObjectLayer(objects) {
        objects.forEach(obj => {
            const props = this.parseProperties(obj.properties || []);
            
            switch (obj.type) {
                case 'spawn':
                    if (props.entity === 'player') {
                        this.scene.playerSpawnPoint = { x: obj.x, y: obj.y };
                    }
                    break;
                    
                case 'enemy':
                    this.spawnEnemy(obj.x, obj.y, props.enemyType || 'walker');
                    break;
                    
                case 'coin':
                    this.spawnCoin(obj.x, obj.y);
                    break;
                    
                case 'question_block':
                    this.spawnQuestionBlock(obj.x, obj.y, props.item || 'coin');
                    break;
                    
                case 'checkpoint':
                    this.addCheckpoint(obj.x, obj.y);
                    break;
                    
                case 'goal':
                    this.scene.goalPosition = { x: obj.x, y: obj.y };
                    break;
            }
        });
    }

    /**
     * Parse Tiled properties array to object
     */
    parseProperties(props) {
        const result = {};
        props.forEach(p => {
            result[p.name] = p.value;
        });
        return result;
    }

    /**
     * Spawn enemy at position
     */
    spawnEnemy(x, y, type) {
        if (this.scene.enemyPool) {
            this.scene.enemyPool.get(x, y, type);
        } else if (this.scene.enemies) {
            const { Enemy } = require('../objects/Enemy.js');
            const enemy = new Enemy(this.scene, x, y, type);
            this.scene.enemies.add(enemy);
        }
    }

    /**
     * Spawn coin at position
     */
    spawnCoin(x, y) {
        if (this.scene.coinPool) {
            this.scene.coinPool.get(x, y);
        } else if (this.scene.coins) {
            const { Coin } = require('../objects/Coin.js');
            const coin = new Coin(this.scene, x, y);
            this.scene.coins.add(coin);
        }
    }

    /**
     * Spawn question block at position
     */
    spawnQuestionBlock(x, y, itemType) {
        if (this.scene.questionBlocks) {
            const block = this.scene.questionBlocks.create(x, y, 'question_block');
            block.itemType = itemType;
            block.isActive = true;
        }
    }

    /**
     * Add checkpoint at position
     */
    addCheckpoint(x, y) {
        const checkpoint = { x, y, activated: false };
        this.checkpoints.push(checkpoint);
    }

    /**
     * Activate checkpoint (when player reaches it)
     */
    activateCheckpoint(x, y) {
        const checkpoint = this.checkpoints.find(cp => 
            Math.abs(cp.x - x) < 50 && Math.abs(cp.y - y) < 50
        );
        
        if (checkpoint && !checkpoint.activated) {
            checkpoint.activated = true;
            this.lastCheckpoint = checkpoint;
            
            // Visual/audio feedback
            if (this.scene.audioManager) {
                this.scene.audioManager.play('oneup');
            }
            
            this.scene.events.emit('checkpointActivated', checkpoint);
        }
    }

    /**
     * Get last checkpoint or spawn point
     */
    getSpawnPoint() {
        if (this.lastCheckpoint) {
            return this.lastCheckpoint;
        }
        return this.scene.playerSpawnPoint || { x: 100, y: 450 };
    }

    /**
     * Create procedural level (fallback)
     */
    createProceduralLevel() {
        const levelWidth = 3200;
        const levelHeight = 600;
        
        this.scene.levelWidth = levelWidth;
        this.scene.levelHeight = levelHeight;
        
        // Set world bounds
        this.scene.physics.world.setBounds(0, 0, levelWidth, levelHeight);
        
        // Create platforms group
        this.scene.platforms = this.scene.physics.add.staticGroup();
        
        // Generate ground
        for (let x = 0; x < levelWidth; x += 32) {
            // Gaps
            if ((x >= 400 && x < 464) || 
                (x >= 900 && x < 996) || 
                (x >= 2200 && x < 2296)) {
                continue;
            }
            this.scene.platforms.create(x + 16, levelHeight - 16, 'ground');
            this.scene.platforms.create(x + 16, levelHeight - 48, 'ground');
        }
        
        // Floating platforms
        const platformConfigs = [
            { x: 300, y: levelHeight - 150, count: 3 },
            { x: 500, y: levelHeight - 200, count: 2 },
            { x: 650, y: levelHeight - 300, count: 4 },
            { x: 750, y: levelHeight - 180, count: 3 },
            { x: 1100, y: levelHeight - 150, count: 4 },
            { x: 1300, y: levelHeight - 220, count: 3 },
            { x: 1500, y: levelHeight - 280, count: 2 },
            { x: 1700, y: levelHeight - 160, count: 2 },
            { x: 1900, y: levelHeight - 240, count: 2 },
            { x: 2400, y: levelHeight - 200, count: 4 },
            { x: 2600, y: levelHeight - 280, count: 3 },
            { x: 2800, y: levelHeight - 350, count: 2 }
        ];
        
        platformConfigs.forEach(config => {
            for (let i = 0; i < config.count; i++) {
                this.scene.platforms.create(config.x + i * 32, config.y, 'brick');
            }
        });
        
        // Spawn enemies
        const enemyConfigs = [
            { x: 400, y: levelHeight - 80, type: 'walker' },
            { x: 700, y: levelHeight - 80, type: 'walker' },
            { x: 1000, y: levelHeight - 80, type: 'walker' },
            { x: 1300, y: levelHeight - 80, type: 'jumper' },
            { x: 1600, y: levelHeight - 80, type: 'walker' },
            { x: 1900, y: levelHeight - 80, type: 'jumper' },
            { x: 2200, y: levelHeight - 200, type: 'flyer' },
            { x: 2500, y: levelHeight - 80, type: 'walker' },
            { x: 2800, y: levelHeight - 80, type: 'walker' }
        ];
        
        enemyConfigs.forEach(config => {
            this.spawnEnemy(config.x, config.y, config.type);
        });
        
        // Spawn coins
        const coinPositions = [
            { x: 200, y: levelHeight - 100 },
            { x: 250, y: levelHeight - 100 },
            { x: 350, y: levelHeight - 190 },
            { x: 510, y: levelHeight - 240 },
            { x: 660, y: levelHeight - 340 },
            { x: 700, y: levelHeight - 340 },
            { x: 1110, y: levelHeight - 190 },
            { x: 1150, y: levelHeight - 190 },
            { x: 1340, y: levelHeight - 260 },
            { x: 1910, y: levelHeight - 280 },
            { x: 2410, y: levelHeight - 240 },
            { x: 2450, y: levelHeight - 240 },
            { x: 2610, y: levelHeight - 320 },
            { x: 2810, y: levelHeight - 390 }
        ];
        
        coinPositions.forEach(pos => {
            this.spawnCoin(pos.x, pos.y);
        });
        
        // Question blocks
        const questionBlocks = [
            { x: 350, y: levelHeight - 180, item: 'coin' },
            { x: 700, y: levelHeight - 200, item: 'mushroom' },
            { x: 1150, y: levelHeight - 180, item: 'coin' },
            { x: 1550, y: levelHeight - 220, item: 'mushroom' },
            { x: 2300, y: levelHeight - 250, item: 'star' }
        ];
        
        this.scene.questionBlocks = this.scene.physics.add.staticGroup();
        questionBlocks.forEach(qb => {
            this.spawnQuestionBlock(qb.x, qb.y, qb.item);
        });
        
        // Add checkpoint
        this.addCheckpoint(1600, levelHeight - 80);
        
        // Set spawn point
        this.scene.playerSpawnPoint = { x: 100, y: levelHeight - 150 };
        
        // Goal position
        this.scene.goalPosition = { x: levelWidth - 150, y: levelHeight - 150 };
    }

    /**
     * Clean up level
     */
    cleanup() {
        this.checkpoints = [];
        this.lastCheckpoint = null;
        this.levelData = null;
    }
}
