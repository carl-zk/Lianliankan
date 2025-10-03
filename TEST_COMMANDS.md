# Testing Guide for Lianliankan Game

This guide shows you how to run the comprehensive test suite to ensure bug fixes don't introduce regressions.

## 🚀 Quick Start

```bash
# Run all tests once
npm run test:run

# Run tests in watch mode (reruns on file changes)
npm run test

# Run tests with coverage report
npm run test:coverage

# Run tests with UI (visual test runner)
npm run test:ui
```

## 📋 Test Coverage Summary

### ✅ **Core Game Logic Tests (61 tests passing)**

1. **Board Creation Tests** (`src/game/__tests__/board.test.js`)
   - 12 tests covering board initialization for all difficulty levels
   - Tests for Easy Mode (fully populated boards)
   - Tests for Medium/Hard modes (empty spaces)
   - Tests for consistent board shapes across calls
   - Tests for proper emoji pairing (even numbers)

2. **Board Shuffling Tests** 
   - Tests that shuffle preserves board structure
   - Tests that shuffle maintains empty space positions
   - Tests that shuffle preserves matched tiles correctly
   - Tests emoji redistribution among active tiles
   - Tests integrity of emoji pairing after shuffle

3. **Pathfinding Tests** (`src/game/__tests__/pathfinding.test.js`)
   - 14 tests covering comprehensive pathfinding scenarios
   - Straight horizontal and vertical paths
   - One-turn paths with obstacles
   - Edge connection paths (around board borders)
   - Blocked path detection
   - Performance tests for larger boards
   - Error handling for invalid inputs

4. **Game Utilities Tests** (`src/utils/__tests__/gameUtils.test.js`)
   - 13 tests covering game helper functions
   - Connectable pair detection
   - Hint finding functionality
   - Async chunked operations for performance
   - Edge cases and error handling

5. **Hook Tests** (`src/hooks/__tests__/useGameState.test.jsx`)
   - 15 tests covering React hook behavior
   - State management and updates
   - Shuffle and next level functionality
   - Referential stability
   - Edge cases and error handling

6. **Component Tests** (`src/components/__tests__/Tile.test.jsx`)
   - 7 tests covering UI component behavior
   - Tile rendering and interaction
   - Empty tile handling
   - State-based styling (selected, hint, matched)

## 🔧 Running Specific Test Suites

```bash
# Test only board creation logic
npm run test src/game/__tests__/board.test.js

# Test only pathfinding
npm run test src/game/__tests__/pathfinding.test.js

# Test only game utilities
npm run test src/utils/__tests__/gameUtils.test.js

# Test only hooks
npm run test src/hooks/__tests__/useGameState.test.jsx

# Test only components
npm run test src/components/__tests__/Tile.test.jsx
```

## 🐛 Before Making Bug Fixes

**Always run the test suite before making changes:**

```bash
# 1. Run tests to ensure current state is clean
npm run test:run

# 2. Make your bug fix in the codebase

# 3. Run tests again to ensure no regressions
npm run test:run

# 4. If tests fail, investigate why
npm run test  # Use watch mode for development
```

## 🧪 Adding New Tests

When you add new functionality or fix bugs, consider adding tests:

```javascript
// Example: Testing a new board creation feature
describe('New Feature', () => {
    it('should work as expected', () => {
        // Test implementation
        expect(result).toBe(expectedValue)
    })
})
```

## 📊 Test Coverage Areas

### **Critical Path Coverage:**
- ✅ Board creation and initialization
- ✅ Pathfinding algorithm correctness
- ✅ Shuffle functionality integrity
- ✅ Game state management
- ✅ Component rendering and interaction

### **Edge Cases Covered:**
- ✅ Empty boards and invalid inputs
- ✅ Completely blocked paths
- ✅ Boundary conditions (edge connections)
- ✅ Performance with large boards
- ✅ React state mutation edge cases

### **Error Handling:**
- ✅ Invalid board dimensions
- ✅ Missing or invalid tiles
- ✅ Destructuring errors
- ✅ Null/undefined inputs

## 🚨 Common Test Patterns

### Testing Board Creation:
```javascript
const board = createBoard(4, 4, 'Easy')
expect(board.length).toBe(16) // 4x4 grid
expect(board.filter(t => t.isEmpty).length).toBe(0) // Fully populated
```

### Testing Pathfinding:
```javascript
const path = findPath(tileA, tileB, board, rows, cols)
if (path) {
    expect(path[0]).toEqual(startPosition)
    expect(path[path.length - 1]).toEqual(endPosition)
} else {
    expect(path).toBeNull() // No valid path exists
}
```

### Testing React Hooks:
```javascript
const { result } = renderHook(() => useGameState({ settings }))
act(() => {
    result.current.someFunction()
})
expect(result.current.state).toBe(expectedValue)
```

## 🔄 Continuous Integration

These tests can be integrated into CI/CD pipelines:

```bash
# CI pipeline command
npm run test:run --reporter=json > test-results.json
```

## 🎯 Test-Driven Development

For new features, write tests first:

1. **Write a failing test** for the desired behavior
2. **Implement the minimum code** to make it pass
3. **Refactor** while ensuring tests still pass
4. **Add edge case tests** for robustness

This ensures comprehensive coverage and prevents regressions!
