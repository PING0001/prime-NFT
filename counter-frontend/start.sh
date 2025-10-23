#!/bin/bash

# Counter DApp 启动脚本
# 用于启动 Counter 前端应用的本地服务器

echo "🚀 启动 Counter DApp 前端应用..."
echo ""

# 检查是否安装了 Python
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
else
    echo "❌ 错误: 未找到 Python，请先安装 Python"
    echo "   下载地址: https://www.python.org/downloads/"
    exit 1
fi

# 检查 Python 版本
PYTHON_VERSION=$($PYTHON_CMD --version 2>&1 | cut -d' ' -f2 | cut -d'.' -f1-2)
echo "✅ 检测到 Python $PYTHON_VERSION"

# 获取当前目录
CURRENT_DIR=$(pwd)
echo "📁 当前目录: $CURRENT_DIR"

# 检查必要文件是否存在
if [ ! -f "index.html" ]; then
    echo "❌ 错误: 未找到 index.html 文件"
    echo "   请确保在 counter-frontend 目录下运行此脚本"
    exit 1
fi

if [ ! -f "counter-app.js" ]; then
    echo "❌ 错误: 未找到 counter-app.js 文件"
    exit 1
fi

echo "✅ 文件检查完成"
echo ""

# 显示重要提示
echo "⚠️  重要提示:"
echo "   1. 请确保已部署 Counter 合约到 Flow 测试网"
echo "   2. 请在 counter-app.js 中设置正确的合约地址"
echo "   3. 请确保 MetaMask 已安装并连接到 Flow 测试网"
echo ""

# 显示网络配置信息
echo "🌐 Flow 测试网配置:"
echo "   网络名称: Flow Testnet"
echo "   RPC URL: https://testnet.evm.nodes.onflow.org"
echo "   Chain ID: 545"
echo "   区块浏览器: https://testnet.flowview.app/"
echo ""

# 获取可用端口
PORT=8080
while lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; do
    PORT=$((PORT + 1))
done

echo "🌍 启动本地服务器..."
echo "   端口: $PORT"
echo "   地址: http://localhost:$PORT"
echo ""
echo "📝 使用说明:"
echo "   - 在浏览器中打开上述地址"
echo "   - 点击 '连接 MetaMask' 连接钱包"
echo "   - 确保 MetaMask 连接到 Flow 测试网"
echo "   - 开始使用 Counter DApp！"
echo ""
echo "🛑 停止服务器: 按 Ctrl+C"
echo ""
echo "----------------------------------------"

# 启动 HTTP 服务器
if [[ "$PYTHON_VERSION" == "3."* ]]; then
    $PYTHON_CMD -m http.server $PORT
else
    $PYTHON_CMD -m SimpleHTTPServer $PORT
fi
