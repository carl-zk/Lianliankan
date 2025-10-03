# AI Assistant Command Reference

## NPM Commands for AI Assistant

**IMPORTANT**: In this project, npm is not available directly in PowerShell. Use these batch file wrappers instead:

### Available Commands:
- `.\npm.bat [command]` - General npm wrapper
- `.\dev.bat` - Start development server (npm run dev)
- `.\build.bat` - Build project (npm run build)

### Examples:
```bash
# Check npm version
.\npm.bat --version

# Install dependencies
.\npm.bat install

# Start dev server
.\dev.bat

# Build project
.\build.bat

# Run any npm script
.\npm.bat run [script-name]
```

### Why These Exist:
The project uses Git Bash with Node.js configured in .bashrc, but the AI terminal defaults to PowerShell. These batch files bridge the gap by automatically calling Git Bash with the proper environment.

### DO NOT USE:
- `npm [command]` - Will fail in PowerShell
- Direct bash commands without proper setup
