#!/bin/bash

# 电商生图网站生产环境启动脚本

# 设置端口
PORT=${DEPLOY_RUN_PORT:-3000}

echo "🚀 启动电商生图网站..."
echo "🌐 服务端口: $PORT"

# 检查dist目录是否存在
if [ ! -d "dist" ]; then
    echo "❌ dist目录不存在，请先运行构建命令"
    exit 1
fi

# 启动HTTP服务器
if command -v python3 &> /dev/null; then
    echo "🐍 使用Python3启动HTTP服务器..."
    cd dist
    python3 -m http.server $PORT
elif command -v python &> /dev/null; then
    echo "🐍 使用Python启动HTTP服务器..."
    cd dist
    python -m SimpleHTTPServer $PORT 2>/dev/null || python -m http.server $PORT
elif command -v npx &> /dev/null; then
    echo "📦 使用npx serve启动服务..."
    npx serve -s dist -l $PORT
else
    echo "❌ 未找到可用的HTTP服务器，请安装Python3或npx serve"
    exit 1
fi
