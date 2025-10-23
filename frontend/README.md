# Prime NFT 前端应用

这是一个简单的 HTML/JavaScript 前端应用，用于与 Prime NFT 智能合约交互。

## 功能特性

- ✅ 连接 MetaMask 钱包
- ✅ 查看合约信息（名称、价格、供应量等）
- ✅ 检查数字是否为素数
- ✅ 铸造单个素数 NFT
- ✅ 批量铸造多个素数 NFT
- ✅ 查看用户拥有的所有 NFT
- ✅ 实时显示铸造状态和交易信息

## 快速开始

### 1. 安装依赖

前端使用 CDN 加载 ethers.js，无需安装依赖。

### 2. 配置合约地址

在 `app.js` 文件中，将 `CONTRACT_ADDRESS` 替换为您的合约地址：

```javascript
const CONTRACT_ADDRESS = "0x您的合约地址";
```

### 3. 启动本地服务器

在 WSL Ubuntu 环境中，可以使用 Python 启动简单的 HTTP 服务器：

```bash
# 进入前端目录
cd frontend

# 使用 Python 3 启动服务器
python3 -m http.server 8080

# 或者使用 Node.js http-server（如果已安装）
npx http-server -p 8080
```

### 4. 访问应用

在浏览器中打开：
```
http://localhost:8080
```

### 5. 连接 MetaMask

1. 确保 MetaMask 已安装并配置了本地网络
2. 点击"连接 MetaMask"按钮
3. 在 MetaMask 中确认连接

## 使用指南

### 连接钱包
- 点击"连接 MetaMask"按钮
- 在 MetaMask 中授权连接
- 连接成功后，所有功能区域将显示

### 检查素数
1. 在"素数检查"区域输入数字
2. 点击"检查"按钮
3. 查看结果：
   - ✅ 绿色：可用，可以铸造
   - ⚠️ 红色：已被其他用户铸造
   - ❌ 黄色：不是素数

### 铸造 NFT
1. 在"铸造 Prime NFT"区域输入素数
2. 点击"铸造 NFT"按钮
3. 在 MetaMask 中确认交易
4. 等待交易确认
5. 刷新列表查看新铸造的 NFT

### 批量铸造
1. 在"批量铸造"区域输入多个素数（用逗号分隔）
2. 例如：`2,3,5,7,11`
3. 点击"批量铸造"按钮
4. 在 MetaMask 中确认交易

### 查看我的 NFT
- 在"我的 Prime NFT"区域自动显示您拥有的所有 NFT
- 点击"刷新列表"按钮手动刷新

## MetaMask 配置

### 本地开发网络配置

在 MetaMask 中添加本地网络：

- **网络名称**: Localhost 8545
- **RPC URL**: http://127.0.0.1:8545
- **链 ID**: 31337
- **货币符号**: ETH

### 获取测试 ETH

在本地 Hardhat 网络中，测试账户会自动获得 ETH。如果需要更多：

```bash
# 启动 Hardhat 本地节点
npx hardhat node

# 查看账户地址和私钥
```

## 部署步骤

### 1. 部署合约

```bash
# 启动本地节点
npx hardhat node

# 在新终端部署合约
npx hardhat run scripts/deploy-nft.ts --network localhost
```

### 2. 复制合约地址

部署成功后，复制合约地址到 `app.js`：

```javascript
const CONTRACT_ADDRESS = "0x部署的合约地址";
```

### 3. 启动前端

```bash
cd frontend
python3 -m http.server 8080
```

### 4. 访问并测试

在浏览器中打开 http://localhost:8080

## 文件结构

```
frontend/
├── index.html      # 主页面
├── app.js          # 应用逻辑
└── README.md       # 说明文档
```

## 故障排除

### 问题：无法连接 MetaMask

**解决方案**：
1. 确保 MetaMask 已安装
2. 确保 MetaMask 已解锁
3. 刷新页面重试

### 问题：交易失败

**可能原因**：
1. 余额不足
2. 素数已被使用
3. 输入的不是素数
4. 网络不匹配

**解决方案**：
- 检查错误提示信息
- 确保有足够的 ETH
- 使用不同的素数

### 问题：无法加载合约信息

**解决方案**：
1. 检查合约地址是否正确
2. 确保 Hardhat 节点正在运行
3. 确保 MetaMask 连接到正确的网络

### 问题：页面显示空白

**解决方案**：
1. 打开浏览器开发者工具（F12）查看错误
2. 确保使用 HTTP 服务器访问（不是直接打开文件）
3. 检查控制台是否有 JavaScript 错误

## 技术栈

- **HTML5**: 页面结构
- **CSS3**: 样式设计
- **JavaScript (ES6+)**: 应用逻辑
- **ethers.js v6**: 以太坊交互库
- **MetaMask**: 钱包连接

## 浏览器兼容性

- ✅ Chrome / Edge (推荐)
- ✅ Firefox
- ✅ Brave
- ❌ Safari (需要额外配置)

## 安全注意事项

⚠️ **重要提示**：
- 此应用仅用于开发和测试
- 不要在生产环境中使用
- 不要暴露私钥
- 不要在不信任的网站上连接钱包

## 下一步

可以考虑添加以下功能：

1. **NFT 图片生成**: 为每个素数生成独特的可视化
2. **素数信息**: 显示素数的数学特性
3. **稀有度系统**: 基于素数大小和特性计算稀有度
4. **交易历史**: 显示铸造和转移历史
5. **搜索功能**: 搜索特定的素数或 tokenId
6. **响应式设计**: 优化移动端体验

## 许可证

MIT License

## 联系方式

如有问题，请查看项目主目录的 README.md 文件。

