# 🏰 Battle Village - Award-Winning Edition

![Battle Village Landscape](static/assets/Battle-Village-Landscape.svg)

Welcome to Battle Village - a next-generation archery defense game featuring award-winning UI/UX, addictive gameplay mechanics, and stunning visual effects! Defend your village against waves of enemies with rich particle effects, power-ups, and boss battles.

## ✨ Award-Winning Features

### 🎨 Premium Visual Experience
- **Glassmorphism UI Design**: Modern, polished interface with blur effects and gradients
- **Advanced Particle System**:
  - Explosions with dynamic colors
  - Arrow and bomb trails
  - Hit sparkles and critical hit effects
  - Smoke and environmental effects
  - Power-up collection animations
- **Screen Effects**:
  - Dynamic screen shake on hits and explosions
  - Flash effects for critical moments
  - Slow-motion for critical hits
  - Zoom effects for emphasis
  - Vignette effects
- **Rich Animations**:
  - Smooth sprite animations
  - Floating damage numbers
  - Combo notifications
  - Achievement pop-ups
  - Button hover effects with ripples

### ⚡ Addictive Gameplay Mechanics
- **Combo System**: Chain hits for massive score multipliers (up to 5x!)
- **6 Power-Up Types**:
  - 🔥 Rapid Fire - Shoot arrows faster
  - ⚡ Multi Shot - Triple arrow attack
  - 🛡️ Shield - Invulnerability
  - 💎 Double Points - 2x score multiplier
  - ⏰ Slow Time - Slow down enemies
  - 🎯 Mega Arrow - Massive damage
- **Wave-Based Progression**: Increasing difficulty with diverse enemy types
- **Boss Battles**: Epic encounters every 5 waves
- **Critical Hits**: 15% chance for double damage with special effects

### 🎯 Enemy Variety
- **Scout**: Fast and nimble (3 HP)
- **Soldier**: Balanced threat (5 HP)
- **Tank**: Heavy armor, dual attacks (15 HP)
- **Assassin**: Quick with spread shots (4 HP)
- **Boss**: Epic encounters with radial attacks (50 HP)

### 🏆 Progression Systems
- **Achievement System**: 8+ achievements to unlock
  - First Blood, Sharpshooter, Combo Master
  - Survivor, Millionaire, Collector
  - Untouchable, Rapid Fire
- **Currency System**: Earn coins and XP
- **Level System**: Progressive leveling with XP
- **Upgrade Shop**: 5 upgrade categories
  - Arrow Damage
  - Fire Rate
  - Max Health
  - Movement Speed
  - Coin Multiplier

### 🎮 Enhanced User Experience
- **Pause Menu**: Full game control with ESC key
- **Settings Panel**:
  - Music and SFX volume controls
  - Particle effects toggle
  - Screen shake toggle
- **Dynamic Difficulty**: Scales with survival time
- **Leaderboards**: Track top scores with rankings
- **Mobile Support**: Touch controls for mobile devices
- **Fullscreen Mode**: Immersive gameplay
- **Weather Effects**: Optional rain for atmosphere

## 🚀 Getting Started

### Prerequisites

- Python 3.x
- Flask
- SQLAlchemy
- Modern web browser with JavaScript enabled

### Installation

1. Clone the repository:
```bash
git clone https://github.com/awaliuddin/Game-Battle-Village.git
cd Game-Battle-Village
```

2. Set up a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
# Create a .env file with the following:
DATABASE_URL=sqlite:///game.db  # or your preferred database URL
SESSION_SECRET=your_secret_key
```

5. Run the application:
```bash
python main.py
```

6. Open your browser and navigate to `http://localhost:5000`

## 🎯 How to Play

### Getting Started
1. **Create an Account**: Register to save progress and compete on leaderboards
2. **Start the Game**: Click "Play" to begin your epic defense

### Controls
- **Desktop**:
  - Arrow Keys / A-D: Move left and right
  - Spacebar: Shoot arrows
  - ESC: Pause game
- **Mobile**:
  - Touch controls for movement and shooting
  - Fully responsive design

### Gameplay Tips
1. **Build Combos**: Chain hits without missing to multiply your score
2. **Collect Power-Ups**: They fall from the top - catch them for huge advantages
3. **Watch for Bosses**: Every 5th wave brings a boss fight
4. **Critical Hits**: 15% chance for double damage - look for the special effects!
5. **Manage Health**: Shield power-ups and dodging are key to survival
6. **Score Big**: Combine power-ups with combos for maximum points

## 🛠️ Tech Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: PostgreSQL via Supabase / SQLAlchemy
- **Authentication**: Flask-Login
- **Security**: Werkzeug Security
- **Deployment**: Vercel Serverless

### Frontend
- **Core**: HTML5 Canvas, Modern JavaScript (ES6+)
- **Styling**: CSS3 with Glassmorphism
- **Fonts**: Google Fonts (Poppins)
- **Audio**: Tone.js
- **Animations**: Custom animation framework with tweening

### Advanced Systems
- **Particle Engine**: Custom WebGL-ready particle system
- **Animation Framework**: Sprite animation controller with easing
- **Game Systems**:
  - Power-up manager with multiple types
  - Combo system with multipliers
  - Wave-based enemy spawning
  - Achievement tracking
  - Currency and upgrade system
  - Dynamic difficulty scaling
- **Visual Effects**:
  - Screen shake, flash, slow-motion
  - Floating damage numbers
  - Weather effects (rain)
  - Parallax backgrounds (ready)

## 📊 Performance

- **60 FPS Gameplay**: Smooth animations and responsive controls
- **Optimized Rendering**: Efficient canvas drawing
- **Mobile Optimized**: Touch controls and responsive design
- **Particle Limiting**: Settings to disable effects on low-end devices

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## 🎮 Play Now!

Ready to defend your village? [Play Battle Village](http://localhost:5000) now and become the legendary archer your village needs!

---

Made with ❤️ by Ayana.Code
