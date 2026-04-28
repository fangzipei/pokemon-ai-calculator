#!/bin/bash

# 宝可梦知识问答接口测试脚本

BASE_URL="http://localhost:3000"

echo "🧪 宝可梦知识问答接口测试"
echo "================================"
echo ""

# 测试 1: 基础问题
echo "📝 测试 1: 烈咬陆鲨的特性"
curl -X POST "$BASE_URL/api/qa" \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨的特性是什么？"}' \
  -s | jq .
echo ""

# 测试 2: 对战策略问题
echo "📝 测试 2: 烈咬陆鲨的对战配置"
curl -X POST "$BASE_URL/api/qa" \
  -H "Content-Type: application/json" \
  -d '{"question": "烈咬陆鲨在VGC中的常见配置是什么？"}' \
  -s | jq .
echo ""

# 测试 3: 属性克制问题
echo "📝 测试 3: 龙属性克制关系"
curl -X POST "$BASE_URL/api/qa" \
  -H "Content-Type: application/json" \
  -d '{"question": "龙属性招式对哪些属性有效果？"}' \
  -s | jq .
echo ""

# 测试 4: 进化链问题
echo "📝 测试 4: 喷火龙的进化链"
curl -X POST "$BASE_URL/api/qa" \
  -H "Content-Type: application/json" \
  -d '{"question": "喷火龙的进化链是什么？"}' \
  -s | jq .
echo ""

echo "✅ 测试完成"
