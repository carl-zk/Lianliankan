# Game Modes System

This directory contains the modular game mode system for Lianliankan Deluxe. Each game mode is implemented as a separate class that extends the `BaseMode` abstract class.

## 📁 File Structure

```
src/modes/
├── index.js          # Mode registry and factory
├── BaseMode.js       # Abstract base class
├── ClassicMode.js    # Traditional gameplay
├── ChaosMode.js      # Horizontal rotations
├── HardcoreMode.js   # Vertical rotations + difficulty
├── ZenMode.js        # Relaxed, no time limit
└── README.md         # This file
```

## 🎮 Available Modes

### 🎯 Classic Mode
- **Difficulty**: Easy
- **Layout**: Full grid (CLASSIC)
- **Features**: Traditional gameplay, no rotations
- **Time Limit**: 120 seconds

### 🌀 Chaos Mode
- **Difficulty**: Medium
- **Layout**: Cross pattern (CROSS)
- **Features**: Horizontal row rotations after matches
- **Time Limit**: 90 seconds

### 🔥 Hardcore Mode
- **Difficulty**: Hard
- **Layout**: Diamond pattern (DIAMOND)
- **Features**: Vertical column rotations, larger board, timed triggers
- **Time Limit**: 70 seconds

### 🧘 Zen Mode
- **Difficulty**: Chill
- **Layout**: Island clusters (ISLANDS)
- **Features**: No time limit, mindfulness bonuses, peaceful gameplay
- **Time Limit**: Unlimited

## 🛠️ Creating a New Mode

To create a new game mode:

### 1. Create the Mode Class

```javascript
// src/modes/MyNewMode.js
import BaseMode from './BaseMode'

export default class MyNewMode extends BaseMode {
  getConfig() {
    return {
      rows: 6,
      cols: 8,
      timeLimit: 100,
      rotateMode: 'none',
      rotateTrigger: 'none',
      mode: 'single',
      difficulty: 'Medium',
      layoutPattern: 'CLASSIC',
      emptySpaceRatio: 0.15
    }
  }

  getName() { return 'MyNew' }
  getIcon() { return '⭐' }
  getDescription() { return 'My awesome new mode' }
  getDifficulty() { return 'Medium' }

  // Optional: Override behavior methods
  onMatch(gameState, matchInfo) {
    // Custom match behavior
    return { ...gameState, score: gameState.score + 15 }
  }
}
```

### 2. Register the Mode

```javascript
// src/modes/index.js
import MyNewMode from './MyNewMode'

export const GAME_MODES = {
  Classic: ClassicMode,
  Chaos: ChaosMode,
  Hardcore: HardcoreMode,
  Zen: ZenMode,
  MyNew: MyNewMode  // Add your new mode here
}
```

### 3. Add Mode-Specific Styles (Optional)

```css
/* src/index.css */
.mynew-mode .game-board-container {
  border-color: rgba(255, 0, 255, 0.3);
  background: rgba(255, 0, 255, 0.02);
}
```

## 🎨 Mode Configuration Options

### Basic Configuration
- `rows`: Number of board rows
- `cols`: Number of board columns
- `timeLimit`: Time limit in seconds (0 = unlimited)
- `difficulty`: Display difficulty level

### Layout Options
- `layoutPattern`: Board layout pattern
  - `'CLASSIC'`: Full rectangular grid
  - `'CROSS'`: Cross-shaped layout
  - `'DIAMOND'`: Diamond/rhombus shape
  - `'ISLANDS'`: Scattered clusters
  - `'SPIRAL'`: Spiral from center
  - `'MAZE'`: Corridor-like layout

### Rotation Options
- `rotateMode`: Type of rotation
  - `'none'`: No rotations
  - `'horizontal'`: Row rotations
  - `'vertical'`: Column rotations
- `rotateTrigger`: When rotations occur
  - `'none'`: Never
  - `'hybrid'`: After matches
  - `'timed'`: Based on time/match count

### Advanced Options
- `emptySpaceRatio`: Percentage of spaces to leave empty (0.0-1.0)
- `mode`: Game mode type ('single', 'multiplayer')

## 🔧 Overridable Methods

### Required Methods
- `getConfig()`: Return mode configuration
- `getName()`: Return mode name
- `getIcon()`: Return emoji icon
- `getDescription()`: Return description
- `getDifficulty()`: Return difficulty level

### Optional Methods
- `onMatch(gameState, matchInfo)`: Handle match events
- `onShuffle(board, rows, cols)`: Custom shuffle logic
- `onHint(board, rows, cols)`: Custom hint logic
- `getCSSClasses()`: Additional CSS classes
- `getStatistics(gameState)`: Mode-specific statistics
- `getFeatures()`: List of mode features
- `getTips()`: Gameplay tips array

## 📊 Game State Structure

The `gameState` object passed to mode methods contains:

```javascript
{
  score: 0,
  timeLeft: 120,
  hintsUsed: 0,
  totalClicks: 0,
  successfulMatches: 0,
  rotationsTriggered: 0,
  consecutiveMatches: 0,
  board: [...], // Current tile array
  rows: 6,
  cols: 8
}
```

## 🎯 Best Practices

1. **Extend BaseMode**: Always extend the `BaseMode` class
2. **Implement Required Methods**: Ensure all abstract methods are implemented
3. **Maintain Pairing**: Never break emoji pairing in custom logic
4. **Performance**: Keep mode logic lightweight for smooth gameplay
5. **Validation**: Validate board state after custom operations
6. **CSS Classes**: Use mode-specific CSS classes for styling
7. **Documentation**: Document any complex mode-specific behavior

## 🧪 Testing New Modes

1. Create your mode class
2. Register it in the mode registry
3. Test basic functionality (start game, make matches)
4. Test mode-specific features (rotations, scoring, etc.)
5. Verify pairing integrity throughout gameplay
6. Test edge cases (no moves available, time limits, etc.)

## 🔄 Mode Lifecycle

1. **Creation**: Mode instance created when selected
2. **Configuration**: Config loaded for board generation
3. **Gameplay**: Mode methods called during game events
4. **Statistics**: Mode statistics calculated and displayed
5. **Completion**: Mode-specific victory handling

This modular system makes it easy to add new gameplay mechanics, experiment with different rule sets, and maintain clean, organized code.
