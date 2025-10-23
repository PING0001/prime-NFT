#!/bin/bash

# Prime NFT 前端启动脚本
# 适用于 WSL Ubuntu 环境

echo "========================================="
echo "   Prime NFT 前端应用启动脚本"
echo "========================================="
echo ""

# 检查是否在 frontend 目录
if [ ! -f "index.html" ]; then
    echo "❌ 错误: 请在 frontend 目录中运行此脚本"
    echo "   使用方法: cd frontend && ./start.sh"
    exit 1
fi

# 检查 Python 是否安装
if ! command -v python3 &> /dev/null; then
    echo "❌ 错误: 未找到 Python 3"
    echo "   请安装 Python 3: sudo apt install python3"
    exit 1
fi

echo "✅ Python 3 已安装"
echo ""

# 检查端口是否被占用
if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  警告: 端口 8080 已被占用"
    echo "   正在尝试停止占用端口的进程..."
    kill -9 $(lsof -t -i:8080) 2>/dev/null
    sleep 2
fi

echo "🚀 启动 HTTP 服务器..."
echo ""
echo "========================================="
echo "   服务器地址: http://localhost:8080"
echo "   按 Ctrl+C 停止服务器"
echo "========================================="
echo ""

# 启动 Python HTTP 服务器
python3 -m http.server 8080




