@echo off
REM update-recipes.bat
REM 一键更新菜谱数据（Windows）
REM 用法: scripts\update-recipes.bat

echo ========================================
echo   Coffee Flow Finder - 数据更新
echo ========================================

echo.
echo [1/4] 提取 PDF 文本...
python scripts/extract-pdf-text.py
if %errorlevel% neq 0 (
    echo 提取失败，请检查 PyMuPDF 是否安装
    echo 运行: pip install PyMuPDF
    pause
    exit /b 1
)

echo.
echo [2/4] 规范化数据...
python scripts/normalize-recipes.py
if %errorlevel% neq 0 (
    echo 规范化失败
    pause
    exit /b 1
)

echo.
echo [3/4] 校验数据...
python scripts/validate-recipes.py
if %errorlevel% neq 0 (
    echo 校验发现问题，请检查输出
    pause
)

echo.
echo [4/4] 复制到前端...
copy /Y data\recipes.json src\data\recipes.json >nul

echo.
echo ========================================
echo   完成！请重启 npm run dev 查看更新
echo ========================================
pause
