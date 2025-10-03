# 🎮 Lianliankan Deluxe

A modern, full-featured implementation of the classic Lianliankan (Connect-the-Pairs) puzzle game built with React and Vite.

## ✨ Features

- 🎯 **Multiple Game Modes**: Classic, Chaos, Hardcore, and Zen modes
- 🎨 **Beautiful UI**: Modern design with smooth animations
- 🔊 **Audio System**: Sound effects and background music
- 🌐 **Multiplayer Support**: Real-time online gameplay via Socket.IO
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎮 **Advanced Gameplay**: Hints, shuffling, and dynamic board layouts
- 🏆 **Scoring System**: Points, time bonuses, and statistics tracking

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lianliankan_full
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **For multiplayer (optional)**
   ```bash
   # In a separate terminal
   npm run server
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI elements (Button, etc.)
│   ├── layout/         # Layout components (Header, etc.)
│   └── game/           # Game-specific components
├── pages/              # Route-level components
├── hooks/              # Custom React hooks
├── modes/              # Game mode implementations
├── game/               # Core game logic
├── services/           # External service integrations
├── utils/              # Utility functions
├── constants/          # Shared constants
└── config/             # Configuration files
```

## 🎮 Game Modes

### Classic Mode
- Traditional Lianliankan gameplay
- Standard scoring and time limits

### Chaos Mode
- Tiles rotate after each match
- Increased difficulty and excitement

### Hardcore Mode
- Limited hints and time pressure
- Advanced scoring system

### Zen Mode
- Relaxed gameplay with unlimited time
- Focus on mindfulness and strategy

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run server` - Start multiplayer server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run test` - Run tests
- `npm run check` - Run linting and formatting checks

### 🤖 AI Assistant Commands

**Important**: This project uses Git Bash with Node.js configured in `.bashrc`. If you're an AI assistant and npm commands fail in PowerShell, use these batch file wrappers:

```bash
# Instead of: npm --version
.\npm.bat --version

# Instead of: npm run dev  
.\dev.bat

# Instead of: npm run build
.\build.bat

# General npm commands
.\npm.bat [any-npm-command]
```

### Code Quality

This project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **Vitest** for testing
- **PropTypes** for type checking

### Environment Variables

Copy `src/config/env.example` to `.env.local` and configure:

```env
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
VITE_DEFAULT_DIFFICULTY=Easy
VITE_DEBUG_MODE=true
```

## 🧪 Testing

Run the test suite:

```bash
npm run test
```

Tests are located in `src/components/__tests__/` and use Vitest with React Testing Library.

## 🏗️ Architecture

### Game Logic
- **Board Generation**: Dynamic layouts with various patterns
- **Pathfinding**: Efficient algorithm for valid connections
- **Mode System**: Modular game mode implementations
- **State Management**: React hooks and context

### UI Components
- **Modular Design**: Reusable components with PropTypes
- **Responsive Layout**: CSS Grid and Flexbox
- **Animations**: CSS animations and transitions
- **Accessibility**: ARIA labels and keyboard navigation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Run `npm run check` before committing

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Classic Lianliankan game concept
- React and Vite communities
- Contributors and testers

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page
2. Create a new issue with detailed information
3. Include steps to reproduce any bugs

---

**Enjoy playing Lianliankan Deluxe! 🎉**