# 🍄 Super Mario Clone

A comprehensive 2D side-scrolling platformer game inspired by Super Mario, built with **Phaser.js 3**.

![Game Screenshot](screenshots/gameplay.png)

## ✨ Features

### 🎮 Gameplay
- **Multi-Level System** - 9 levels across 3 unique worlds
- **Star Rating** - Earn 1-3 stars based on your score
- **Power-Ups** - Mushrooms, Stars, and more!
- **Enemy AI** - Walkers, Jumpers, and Flyers with smart behavior
- **Boss Battles** - Face the Goomba King, Pharaoh Koopa, and Dark Bowser

### 📖 Story Mode
- **100+ Story Segments** - Rich narrative experience
- **9 Unique Characters** - Each with distinct personalities
- **Cutscenes** - Before and after each level
- **Epic Ending** - Satisfying conclusion

### 🗺️ Three Worlds
1. **Mushroom Kingdom** - Classic grasslands and underground caves
2. **Scorching Sands** - Desert pyramids and ancient tombs
3. **Dark Castle** - Lava halls and the final showdown

### 🎨 UI/UX
- **Interactive World Map** - Level selection with visual progression
- **Tutorial System** - Step-by-step guide for new players
- **Settings Menu** - Audio controls and accessibility options
- **Responsive Design** - Works on desktop and mobile

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Node.js (optional, for local development server)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/super-mario-clone.git
   cd super-mario-clone
   ```

2. **Start a local server**
   ```bash
   npx http-server -p 8080 -c-1
   ```

3. **Open in browser**
   ```
   http://localhost:8080
   ```

### Or Play Online
Simply open `index.html` in your browser (some features may be limited without a server).

## 🎮 Controls

| Action | Keyboard | Mobile |
|--------|----------|--------|
| Move Left | ← or A | Touch left |
| Move Right | → or D | Touch right |
| Jump | Space, W, or ↑ | Touch jump button |
| Double Jump | Press jump again in mid-air | Same |
| Pause | ESC | Menu button |

## 📁 Project Structure

```
super_mario/
├── index.html          # Main HTML file
├── src/
│   ├── main.js         # Game configuration
│   ├── scenes/
│   │   ├── PreloadScene.js    # Asset loading
│   │   ├── MenuScene.js       # Main menu
│   │   ├── WorldMapScene.js   # Level selection
│   │   ├── StoryScene.js      # Cutscenes
│   │   ├── TutorialScene.js   # Tutorial
│   │   ├── SettingsScene.js   # Settings
│   │   ├── GameScene.js       # Main gameplay
│   │   └── UIScene.js         # HUD overlay
│   ├── objects/
│   │   ├── Player.js          # Player class
│   │   ├── Enemy.js           # Enemy AI
│   │   ├── Coin.js            # Collectibles
│   │   └── Platform.js        # Platform types
│   ├── systems/
│   │   ├── AudioManager.js    # 8-bit sound
│   │   └── LevelManager.js    # Level loading
│   ├── data/
│   │   ├── LevelData.js       # Level configs
│   │   └── StoryData.js       # Story content
│   └── utils/
│       └── ObjectPool.js      # Object pooling
├── assets/
│   ├── sprites/               # Game sprites
│   └── tilesets/              # Level data
└── README.md
```

## 🛠️ Technologies Used

- **[Phaser.js 3](https://phaser.io/)** - HTML5 game framework
- **ES6 Modules** - Modern JavaScript
- **Web Audio API** - Procedural 8-bit sound effects
- **LocalStorage** - Progress saving

## 🎯 Game Features

### Enemy Types
- **Walker** - Basic patrol enemy
- **Jumper** - Periodic jumping enemy
- **Flyer** - Flying wave pattern enemy

### Power-Ups
- **Mushroom** - Extra life
- **Star** - Invincibility

### Platforms
- **Ground/Brick** - Solid platforms
- **Question Block** - Contains items
- **Moving Platform** - Horizontal/vertical movement

## 📊 Scoring

| Action | Points |
|--------|--------|
| Collect Coin | 100 |
| Stomp Enemy | 100 |
| Hit Question Block | 50 |
| Complete Level | 1000 bonus |

### Star Requirements (per level)
- ⭐ 1 Star: 1000-2000 points
- ⭐⭐ 2 Stars: 3000-5000 points  
- ⭐⭐⭐ 3 Stars: 5000+ points

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Nintendo's Super Mario Bros.
- Built with Phaser.js 3
- Font: Press Start 2P by CodeMan38

## 📧 Contact

Dimas Aditya - [@dimasaditya](https://github.com/dimasaditya)

Project Link: [https://github.com/dimasaditya/super-mario-clone](https://github.com/dimasaditya/super-mario-clone)

---

⭐ **Star this repo if you like it!** ⭐
