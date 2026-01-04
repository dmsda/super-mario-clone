/**
 * AudioManager - Centralized Audio System
 * 
 * Manages all game audio including background music and sound effects.
 * Uses procedural audio generation via Web Audio API for SFX.
 * 
 * Features:
 * - Procedurally generated 8-bit style sounds
 * - Volume control per channel (music/sfx)
 * - Mute toggle with persistence
 * - Sound pooling for performance
 */

export class AudioManager {
    /**
     * Initialize the audio manager
     * @param {Phaser.Scene} scene - Scene to attach audio context to
     */
    constructor(scene) {
        this.scene = scene;
        this.game = scene.game;
        
        // Audio context
        this.context = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;
        
        // State
        this.isMuted = localStorage.getItem('mario_muted') === 'true';
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        
        // Current music
        this.currentMusic = null;
        this.musicSource = null;
        
        // Initialize audio context
        this.initAudioContext();
        
        // Generate sound effects
        this.sounds = {};
        this.generateSounds();
    }

    /**
     * Initialize Web Audio API context
     */
    initAudioContext() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            
            // Master gain (for mute)
            this.masterGain = this.context.createGain();
            this.masterGain.connect(this.context.destination);
            this.masterGain.gain.value = this.isMuted ? 0 : 1;
            
            // Music channel
            this.musicGain = this.context.createGain();
            this.musicGain.connect(this.masterGain);
            this.musicGain.gain.value = this.musicVolume;
            
            // SFX channel
            this.sfxGain = this.context.createGain();
            this.sfxGain.connect(this.masterGain);
            this.sfxGain.gain.value = this.sfxVolume;
            
        } catch (e) {
            console.warn('[AudioManager] Web Audio API not supported:', e);
        }
    }

    /**
     * Generate all sound effects procedurally
     */
    generateSounds() {
        if (!this.context) return;
        
        // Jump sound - rising tone
        this.sounds.jump = this.createJumpSound();
        
        // Coin sound - two-tone bling
        this.sounds.coin = this.createCoinSound();
        
        // Stomp sound - thud
        this.sounds.stomp = this.createStompSound();
        
        // Hurt sound - descending tone
        this.sounds.hurt = this.createHurtSound();
        
        // Powerup sound - ascending arpeggio
        this.sounds.powerup = this.createPowerupSound();
        
        // 1UP sound
        this.sounds.oneup = this.createOneUpSound();
        
        // Block hit sound
        this.sounds.block = this.createBlockSound();
    }

    /**
     * Create jump sound effect
     */
    createJumpSound() {
        const duration = 0.15;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            // Rising frequency from 150Hz to 400Hz
            const freq = 150 + (t / duration) * 250;
            data[i] = Math.sin(2 * Math.PI * freq * t) * (1 - t / duration) * 0.3;
        }
        
        return buffer;
    }

    /**
     * Create coin collect sound
     */
    createCoinSound() {
        const duration = 0.2;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            // Two notes: B5 (987Hz) then E6 (1318Hz)
            const freq = t < 0.1 ? 987 : 1318;
            const env = Math.exp(-t * 10) * 0.4;
            data[i] = Math.sin(2 * Math.PI * freq * t) * env;
        }
        
        return buffer;
    }

    /**
     * Create enemy stomp sound
     */
    createStompSound() {
        const duration = 0.1;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            // Low thud with noise
            const freq = 80 - t * 200;
            const env = (1 - t / duration) * 0.5;
            data[i] = (Math.sin(2 * Math.PI * freq * t) + (Math.random() * 2 - 1) * 0.2) * env;
        }
        
        return buffer;
    }

    /**
     * Create player hurt sound
     */
    createHurtSound() {
        const duration = 0.3;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            // Descending harsh tone
            const freq = 400 - t * 300;
            const env = (1 - t / duration) * 0.4;
            // Square-ish wave for harsh sound
            data[i] = (Math.sin(2 * Math.PI * freq * t) > 0 ? 1 : -1) * env * 0.3;
        }
        
        return buffer;
    }

    /**
     * Create powerup collect sound
     */
    createPowerupSound() {
        const duration = 0.5;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        const notes = [261.63, 329.63, 392, 523.25]; // C, E, G, C (major arpeggio)
        const noteDuration = duration / notes.length;
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            const noteIndex = Math.floor(t / noteDuration);
            const noteT = (t % noteDuration);
            
            if (noteIndex < notes.length) {
                const freq = notes[noteIndex];
                const env = (1 - noteT / noteDuration) * 0.4;
                data[i] = Math.sin(2 * Math.PI * freq * t) * env;
            }
        }
        
        return buffer;
    }

    /**
     * Create 1-UP sound
     */
    createOneUpSound() {
        const duration = 0.6;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50]; // C5-E5-G5-C6-G5-C6
        const noteDuration = duration / notes.length;
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            const noteIndex = Math.floor(t / noteDuration);
            const noteT = (t % noteDuration);
            
            if (noteIndex < notes.length) {
                const freq = notes[noteIndex];
                const env = (1 - noteT / noteDuration) * 0.35;
                data[i] = Math.sin(2 * Math.PI * freq * t) * env;
            }
        }
        
        return buffer;
    }

    /**
     * Create block hit sound
     */
    createBlockSound() {
        const duration = 0.08;
        const buffer = this.context.createBuffer(1, this.context.sampleRate * duration, this.context.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < data.length; i++) {
            const t = i / this.context.sampleRate;
            // Quick percussive hit
            const freq = 200 + Math.random() * 50;
            const env = (1 - t / duration) * 0.5;
            data[i] = (Math.sin(2 * Math.PI * freq * t) + Math.random() * 0.3) * env;
        }
        
        return buffer;
    }

    /**
     * Play a sound effect
     * @param {string} key - Sound key (jump, coin, stomp, hurt, powerup)
     */
    play(key) {
        if (!this.context || !this.sounds[key]) return;
        
        // Resume context if suspended (browser autoplay policy)
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
        
        const source = this.context.createBufferSource();
        source.buffer = this.sounds[key];
        source.connect(this.sfxGain);
        source.start(0);
    }

    /**
     * Start background music (procedural 8-bit loop)
     */
    startMusic() {
        if (!this.context) return;
        
        // Stop existing music
        this.stopMusic();
        
        // Resume context if suspended
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
        
        // Create a simple looping bass/melody pattern
        this.musicInterval = setInterval(() => {
            if (this.isMuted) return;
            this.playMusicNote();
        }, 200);
        
        this.musicNoteIndex = 0;
        this.musicPattern = [
            { freq: 130.81, type: 'bass' },    // C3
            { freq: 0, type: 'rest' },
            { freq: 164.81, type: 'bass' },    // E3
            { freq: 0, type: 'rest' },
            { freq: 196.00, type: 'bass' },    // G3
            { freq: 0, type: 'rest' },
            { freq: 164.81, type: 'bass' },    // E3
            { freq: 0, type: 'rest' },
        ];
    }

    /**
     * Play a single music note
     */
    playMusicNote() {
        if (!this.context) return;
        
        const note = this.musicPattern[this.musicNoteIndex];
        this.musicNoteIndex = (this.musicNoteIndex + 1) % this.musicPattern.length;
        
        if (note.freq === 0) return;
        
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        
        osc.type = 'square';
        osc.frequency.value = note.freq;
        
        gain.gain.setValueAtTime(this.musicVolume * 0.15, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15);
        
        osc.connect(gain);
        gain.connect(this.musicGain);
        
        osc.start();
        osc.stop(this.context.currentTime + 0.15);
    }

    /**
     * Stop background music
     */
    stopMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    }

    /**
     * Toggle mute state
     * @returns {boolean} New mute state
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.masterGain) {
            this.masterGain.gain.value = this.isMuted ? 0 : 1;
        }
        
        // Persist state
        localStorage.setItem('mario_muted', this.isMuted.toString());
        
        return this.isMuted;
    }

    /**
     * Set mute state directly
     * @param {boolean} muted - Mute state
     */
    setMuted(muted) {
        this.isMuted = muted;
        
        if (this.masterGain) {
            this.masterGain.gain.value = this.isMuted ? 0 : 1;
        }
        
        localStorage.setItem('mario_muted', this.isMuted.toString());
    }

    /**
     * Set music volume
     * @param {number} volume - Volume (0-1)
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.musicGain) {
            this.musicGain.gain.value = this.musicVolume;
        }
    }

    /**
     * Set SFX volume
     * @param {number} volume - Volume (0-1)
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        if (this.sfxGain) {
            this.sfxGain.gain.value = this.sfxVolume;
        }
    }

    /**
     * Get current mute state
     * @returns {boolean} Is muted
     */
    getMuted() {
        return this.isMuted;
    }

    /**
     * Destroy the audio manager
     */
    destroy() {
        this.stopMusic();
        
        if (this.context) {
            this.context.close();
        }
        
        this.sounds = {};
    }
}

// Singleton instance for global access
let audioManagerInstance = null;

/**
 * Get or create the audio manager singleton
 * @param {Phaser.Scene} scene - Scene to initialize with
 * @returns {AudioManager} Audio manager instance
 */
export function getAudioManager(scene) {
    if (!audioManagerInstance && scene) {
        audioManagerInstance = new AudioManager(scene);
    }
    return audioManagerInstance;
}
