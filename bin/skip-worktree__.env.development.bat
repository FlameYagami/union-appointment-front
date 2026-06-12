@echo off
echo.
echo [信息] 跳过工作树--.env.development。
echo.

%~d0
cd %~dp0

cd ..
git update-index --skip-worktree -- .env.development

pause