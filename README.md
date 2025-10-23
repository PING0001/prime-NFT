# Prime NFT - 素数 NFT 项目

一个基于素数的 ERC-721 NFT 智能合约项目，每个 NFT 对应一个唯一的素数。

## 🚀 项目特性

- **素数验证**: 内置素数算法，确保只有素数可以被铸造
- **唯一性保证**: 每个素数只能被铸造一次
- **灵活铸造**: 支持单个和批量铸造
- **Web3 前端**: 完整的前端界面，支持 MetaMask 连接
- **多网络支持**: 支持 Flow 测试网等多个区块链网络

## 📁 项目结构

```
├── contracts/          # 智能合约
│   └── NFT.sol        # Prime NFT 主合约
├── frontend/          # 前端应用
│   ├── index.html     # 主页面
│   └── app.js         # 前端逻辑
├── ignition/          # 部署脚本
│   └── modules/       # Hardhat Ignition 模块
├── test/              # 测试文件
└── hardhat.config.ts  # Hardhat 配置
```

## 🛠️ 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 编译合约
```bash
npx hardhat compile
```

### 3. 运行测试
```bash
npx hardhat test
```

### 4. 部署合约
```bash
# 部署到本地网络
npx hardhat ignition deploy ignition/modules/NFT.ts

# 部署到 Flow 测试网
npx hardhat ignition deploy --network flowTestnet ignition/modules/NFT.ts
```

### 5. 启动前端
```bash
cd frontend
./start.sh
# 或直接用浏览器打开 index.html
```

## 🎯 主要功能

### 智能合约功能
- `isPrime(uint256 n)` - 检查数字是否为素数
- `mint(address to, uint256 primeNumber, string memory tokenURI)` - 铸造单个素数 NFT
- `batchMint(address to, uint256[] memory primeNumbers, string[] memory tokenURIs)` - 批量铸造
- `getPrimesOfOwner(address owner)` - 获取用户拥有的所有素数

### 前端功能
- 🔗 连接 MetaMask 钱包
- 🔍 素数检查工具
- 🎨 NFT 铸造界面
- 📊 合约信息展示
- 👤 用户 NFT 管理

## ⚙️ 配置

### 环境变量
创建 `.env` 文件并配置：
```env
FLOW_TESTNET_RPC_URL=your_rpc_url
FLOW_TESTNET_PRIVATE_KEY=your_private_key
```

### 网络配置
项目支持多个网络，在 `hardhat.config.ts` 中配置。

## 📖 技术栈

- **智能合约**: Solidity ^0.8.28, OpenZeppelin
- **开发框架**: Hardhat 3.0
- **前端**: HTML/CSS/JavaScript, ethers.js v6
- **测试**: Mocha, Chai
- **部署**: Hardhat Ignition

## 🔗 相关链接

- [Hardhat 文档](https://hardhat.org/docs)
- [OpenZeppelin 合约](https://docs.openzeppelin.com/contracts)
- [ethers.js 文档](https://docs.ethers.org)

## 📄 许可证

MIT License