#!/bin/bash

# 宝可梦知识问答接口测试脚本 - 详细版

BASE_URL="${1:-http://localhost:3000}"

echo "🧪 宝可梦知识问答接口测试"
echo "================================"
echo "API 地址: $BASE_URL"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

test_count=0
pass_count=0

# 测试函数
test_qa() {
  local test_name=$1
  local question=$2

  test_count=$((test_count + 1))
  echo -e "${YELLOW}📝 测试 $test_count: $test_name${NC}"
  echo "问题: $question"

  response=$(curl -s -X POST "$BASE_URL/api/qa" \
    -H "Content-Type: application/json" \
    -d "{\"question\": \"$question\"}")

  # 检查响应是否成功
  success=$(echo "$response" | jq -r '.success' 2>/dev/null)

  if [ "$success" = "true" ]; then
    pass_count=$((pass_count + 1))
    echo -e "${GREEN}✅ 成功${NC}"

    answer=$(echo "$response" | jq -r '.data.answer' 2>/dev/null | head -c 100)
    confidence=$(echo "$response" | jq -r '.data.confidence' 2>/dev/null)
    tokens=$(echo "$response" | jq -r '.data.meta.inputTokens' 2>/dev/null)

    echo "置信度: $confidence"
    echo "答案摘要: ${answer}..."
    echo "Token 数: $tokens"
  else
    echo -e "${RED}❌ 失败${NC}"
    error=$(echo "$response" | jq -r '.error' 2>/dev/null)
    echo "错误: $error"
  fi

  echo ""
}

# 运行测试
test_qa "宝可梦特性" "烈咬陆鲨的特性是什么？"
test_qa "对战配置" "烈咬陆鲨在VGC中的常见配置是什么？"
test_qa "属性克制" "龙属性招式对哪些属性有效果？"
test_qa "进化链" "喷火龙的进化链是什么？"
test_qa "招式学习" "皮卡丘可以学习哪些电属性招式？"
test_qa "种族值" "班基拉斯的种族值如何？"

# 总结
echo "================================"
echo -e "测试结果: ${GREEN}$pass_count/$test_count${NC} 通过"

if [ $pass_count -eq $test_count ]; then
  echo -e "${GREEN}✅ 所有测试通过！${NC}"
  exit 0
else
  echo -e "${RED}❌ 部分测试失败${NC}"
  exit 1
fi
