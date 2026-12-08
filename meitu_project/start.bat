@echo off
chcp 65001 >nul
title 美图秀秀三级项目 - 本地服务 8525
cd /d %~dp0backend
echo 正在启动后端服务，请稍候...
call npm start
echo.
echo 服务已停止，按任意键关闭窗口。
pause >nul
