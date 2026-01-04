/**
 * LevelData - Game Level Configuration
 * 
 * Contains all level data for the game including:
 * - World definitions (theme, colors, music)
 * - Level configurations (difficulty, enemies, coins)
 * - Player progress tracking
 * - Star requirements
 */

// World themes and configurations
export const WORLDS = {
    world1: {
        id: 'world1',
        name: 'Mushroom Kingdom',
        theme: 'grassland',
        description: 'A peaceful land of rolling hills and friendly mushrooms.',
        colors: {
            sky: 0x5c94fc,
            ground: 0x8b4513,
            accent: 0x00ff00
        },
        musicKey: 'bgm_world1',
        unlocked: true,
        levels: ['1-1', '1-2', '1-3']
    },
    world2: {
        id: 'world2',
        name: 'Scorching Sands',
        theme: 'desert',
        description: 'A vast desert with ancient pyramids and hidden treasures.',
        colors: {
            sky: 0xffd700,
            ground: 0xdaa520,
            accent: 0xff6600
        },
        musicKey: 'bgm_world2',
        unlocked: false,
        levels: ['2-1', '2-2', '2-3']
    },
    world3: {
        id: 'world3',
        name: 'Dark Castle',
        theme: 'castle',
        description: 'The final fortress where the evil king awaits.',
        colors: {
            sky: 0x2f2f4f,
            ground: 0x4a4a4a,
            accent: 0x9400d3
        },
        musicKey: 'bgm_world3',
        unlocked: false,
        levels: ['3-1', '3-2', '3-3']
    }
};

// Individual level configurations
export const LEVELS = {
    // World 1 - Grassland
    '1-1': {
        id: '1-1',
        world: 'world1',
        name: 'Green Hills',
        difficulty: 1,
        timeLimit: 300,
        starRequirements: {
            1: 1000,   // Score for 1 star
            2: 3000,   // Score for 2 stars
            3: 5000    // Score for 3 stars
        },
        enemies: {
            walker: 4,
            jumper: 1,
            flyer: 0
        },
        coins: 20,
        powerUps: ['mushroom'],
        isBoss: false,
        storyBefore: 'intro',
        storyAfter: 'level_1_1_complete'
    },
    '1-2': {
        id: '1-2',
        world: 'world1',
        name: 'Underground Cavern',
        difficulty: 2,
        timeLimit: 280,
        starRequirements: {
            1: 1500,
            2: 4000,
            3: 6000
        },
        enemies: {
            walker: 5,
            jumper: 2,
            flyer: 1
        },
        coins: 25,
        powerUps: ['mushroom', 'star'],
        isBoss: false,
        storyBefore: 'level_1_2_intro',
        storyAfter: 'level_1_2_complete'
    },
    '1-3': {
        id: '1-3',
        world: 'world1',
        name: 'Castle Approach',
        difficulty: 3,
        timeLimit: 260,
        starRequirements: {
            1: 2000,
            2: 5000,
            3: 8000
        },
        enemies: {
            walker: 6,
            jumper: 3,
            flyer: 2
        },
        coins: 30,
        powerUps: ['mushroom', 'star'],
        isBoss: true,
        bossType: 'goomba_king',
        storyBefore: 'boss1_intro',
        storyAfter: 'world1_complete'
    },
    
    // World 2 - Desert
    '2-1': {
        id: '2-1',
        world: 'world2',
        name: 'Sandy Dunes',
        difficulty: 4,
        timeLimit: 280,
        starRequirements: {
            1: 2000,
            2: 5000,
            3: 8000
        },
        enemies: {
            walker: 6,
            jumper: 3,
            flyer: 2
        },
        coins: 25,
        powerUps: ['mushroom', 'star'],
        isBoss: false,
        storyBefore: 'world2_intro',
        storyAfter: 'level_2_1_complete'
    },
    '2-2': {
        id: '2-2',
        world: 'world2',
        name: 'Ancient Pyramid',
        difficulty: 5,
        timeLimit: 260,
        starRequirements: {
            1: 2500,
            2: 6000,
            3: 9000
        },
        enemies: {
            walker: 7,
            jumper: 4,
            flyer: 2
        },
        coins: 30,
        powerUps: ['mushroom', 'star'],
        isBoss: false,
        storyBefore: 'level_2_2_intro',
        storyAfter: 'level_2_2_complete'
    },
    '2-3': {
        id: '2-3',
        world: 'world2',
        name: 'Pharaoh\'s Tomb',
        difficulty: 6,
        timeLimit: 240,
        starRequirements: {
            1: 3000,
            2: 7000,
            3: 10000
        },
        enemies: {
            walker: 8,
            jumper: 5,
            flyer: 3
        },
        coins: 35,
        powerUps: ['mushroom', 'star'],
        isBoss: true,
        bossType: 'desert_king',
        storyBefore: 'boss2_intro',
        storyAfter: 'world2_complete'
    },
    
    // World 3 - Castle
    '3-1': {
        id: '3-1',
        world: 'world3',
        name: 'Dark Entrance',
        difficulty: 7,
        timeLimit: 260,
        starRequirements: {
            1: 3000,
            2: 7000,
            3: 11000
        },
        enemies: {
            walker: 8,
            jumper: 5,
            flyer: 3
        },
        coins: 30,
        powerUps: ['mushroom', 'star'],
        isBoss: false,
        storyBefore: 'world3_intro',
        storyAfter: 'level_3_1_complete'
    },
    '3-2': {
        id: '3-2',
        world: 'world3',
        name: 'Lava Halls',
        difficulty: 8,
        timeLimit: 240,
        starRequirements: {
            1: 3500,
            2: 8000,
            3: 12000
        },
        enemies: {
            walker: 9,
            jumper: 6,
            flyer: 4
        },
        coins: 35,
        powerUps: ['mushroom', 'star'],
        isBoss: false,
        storyBefore: 'level_3_2_intro',
        storyAfter: 'level_3_2_complete'
    },
    '3-3': {
        id: '3-3',
        world: 'world3',
        name: 'Throne Room',
        difficulty: 10,
        timeLimit: 300,
        starRequirements: {
            1: 5000,
            2: 10000,
            3: 15000
        },
        enemies: {
            walker: 10,
            jumper: 6,
            flyer: 5
        },
        coins: 50,
        powerUps: ['mushroom', 'star'],
        isBoss: true,
        bossType: 'dark_king',
        storyBefore: 'boss3_intro',
        storyAfter: 'ending'
    }
};

/**
 * GameProgress - Manages player progress and saves
 */
export class GameProgress {
    constructor() {
        this.data = this.load();
    }

    /**
     * Get default progress data
     */
    getDefault() {
        return {
            currentWorld: 'world1',
            currentLevel: '1-1',
            totalScore: 0,
            totalCoins: 0,
            lives: 3,
            levels: {},
            worlds: {
                world1: { unlocked: true, completed: false },
                world2: { unlocked: false, completed: false },
                world3: { unlocked: false, completed: false }
            },
            settings: {
                musicVolume: 0.5,
                sfxVolume: 0.7,
                difficulty: 'normal',
                autoRun: false,
                largeUI: false
            },
            tutorialCompleted: false,
            firstPlay: true
        };
    }

    /**
     * Load progress from localStorage
     */
    load() {
        try {
            const saved = localStorage.getItem('mario_progress');
            if (saved) {
                return { ...this.getDefault(), ...JSON.parse(saved) };
            }
        } catch (e) {
            console.warn('[GameProgress] Failed to load:', e);
        }
        return this.getDefault();
    }

    /**
     * Save progress to localStorage
     */
    save() {
        try {
            localStorage.setItem('mario_progress', JSON.stringify(this.data));
        } catch (e) {
            console.warn('[GameProgress] Failed to save:', e);
        }
    }

    /**
     * Complete a level with score
     */
    completeLevel(levelId, score, coins) {
        const level = LEVELS[levelId];
        if (!level) return;

        // Calculate stars
        let stars = 0;
        if (score >= level.starRequirements[3]) stars = 3;
        else if (score >= level.starRequirements[2]) stars = 2;
        else if (score >= level.starRequirements[1]) stars = 1;

        // Update level data
        const existing = this.data.levels[levelId] || { completed: false, stars: 0, bestScore: 0 };
        this.data.levels[levelId] = {
            completed: true,
            stars: Math.max(existing.stars, stars),
            bestScore: Math.max(existing.bestScore, score)
        };

        // Update totals
        this.data.totalScore += score;
        this.data.totalCoins += coins;

        // Unlock next level/world
        this.unlockNext(levelId);

        this.save();
        return stars;
    }

    /**
     * Unlock next level or world
     */
    unlockNext(levelId) {
        const level = LEVELS[levelId];
        const world = WORLDS[level.world];
        const levelIndex = world.levels.indexOf(levelId);

        // If last level of world, unlock next world
        if (levelIndex === world.levels.length - 1) {
            if (level.world === 'world1') {
                this.data.worlds.world2.unlocked = true;
            } else if (level.world === 'world2') {
                this.data.worlds.world3.unlocked = true;
            }
            // Mark current world as completed
            this.data.worlds[level.world].completed = true;
        }
    }

    /**
     * Check if level is unlocked
     */
    isLevelUnlocked(levelId) {
        const level = LEVELS[levelId];
        const world = WORLDS[level.world];
        
        // Check if world is unlocked
        if (!this.data.worlds[level.world].unlocked) {
            return false;
        }

        // First level of world is always unlocked if world is unlocked
        const levelIndex = world.levels.indexOf(levelId);
        if (levelIndex === 0) return true;

        // Check if previous level is completed
        const prevLevelId = world.levels[levelIndex - 1];
        return this.data.levels[prevLevelId]?.completed || false;
    }

    /**
     * Get level stars
     */
    getLevelStars(levelId) {
        return this.data.levels[levelId]?.stars || 0;
    }

    /**
     * Get total stars
     */
    getTotalStars() {
        return Object.values(this.data.levels).reduce((sum, level) => sum + (level.stars || 0), 0);
    }

    /**
     * Reset all progress
     */
    reset() {
        this.data = this.getDefault();
        this.save();
    }
}

// Singleton instance
let progressInstance = null;

export function getGameProgress() {
    if (!progressInstance) {
        progressInstance = new GameProgress();
    }
    return progressInstance;
}
