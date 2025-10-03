@echo off
echo === AI Assistant Environment Check ===
echo.
echo This project requires special npm handling.
echo.
if exist npm.bat (
    echo ✓ Found npm.bat wrapper
    echo Testing: .\npm.bat --version
    .\npm.bat --version
) else (
    echo ✗ npm.bat not found
)
echo.
if exist dev.bat (
    echo ✓ Found dev.bat wrapper - use .\dev.bat to start dev server
) else (
    echo ✗ dev.bat not found
)
echo.
if exist build.bat (
    echo ✓ Found build.bat wrapper - use .\build.bat to build
) else (
    echo ✗ build.bat not found
)
echo.
echo REMEMBER: Use .\npm.bat instead of npm in this project
echo === Setup Check Complete ===
