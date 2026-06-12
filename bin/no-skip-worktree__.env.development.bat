@echo off
echo.
echo [信息] 不跳过工作树--.env.development。
echo.

%~d0
cd %~dp0

cd ..
git update-index --no-skip-worktree -- .env.development

pause