# Prime NFT 实现完成总结

## 概述

已成功实现一个基于素数的 NFT 系统，每个 NFT 对应一个唯一的素数。用户可以选择特定素数进行铸造，已被使用的素数不能再被铸造。

## 已完成的修改

### 1. NFT 合约 (`contracts/NFT.sol`)

#### 核心功能：

- **素数映射系统**：
  - `_primeUsed`: 记录已被铸造的素数
  - `_tokenIdToPrime`: tokenId → 素数的映射
  - `_primeToTokenId`: 素数 → tokenId 的映射

- **素数验证函数**：
  ```solidity
  function isPrime(uint256 n) public pure returns (bool)
  ```
  - 使用优化的试除法 + 平方根优化算法
  - 支持验证任意大小的素数

- **更新的铸造函数**：
  - `mint(address to, uint256 primeNumber, string memory tokenURI)`
  - `batchMint(address to, uint256[] memory primeNumbers, string[] memory tokenURIs)`
  - `freeMint(address to, uint256 primeNumber, string memory tokenURI)`
  
  所有函数都要求：
  - 素数必须有效（通过 `isPrime` 验证）
  - 素数未被使用（通过 `_primeUsed` 检查）

- **新增查询函数**：
  - `getPrimeByTokenId(uint256 tokenId)`: 根据 tokenId 查询对应素数
  - `getTokenIdByPrime(uint256 prime)`: 根据素数查询对应 tokenId
  - `isPrimeUsed(uint256 prime)`: 检查素数是否已被使用
  - `getPrimesOfOwner(address owner)`: 获取用户拥有的所有素数

- **更新的事件**：
  ```solidity
  event Minted(address indexed to, uint256 indexed tokenId, uint256 prime, string tokenURI)
  ```

#### 素数范围：
- 最大供应量：500,000
- 支持的素数范围：2 到约 7,368,787（前 500,000 个素数）

### 2. 测试文件 (`test/NFT.ts`)

#### 新增测试覆盖：

- **素数验证测试**：
  - 正确识别小素数（2, 3, 5, 7, 11, 13, 17, 19, 23, 29）
  - 正确识别非素数（0, 1, 4, 6, 8, 9, 10, 15, 21, 25）
  - 正确识别较大素数（97, 101, 103, 107, 109）

- **铸造功能测试**：
  - 使用素数铸造 NFT
  - 拒绝非素数铸造
  - 拒绝重复素数铸造
  - 铸造事件包含素数信息
  - 达到最大供应量时拒绝铸造

- **批量铸造测试**：
  - 使用素数数组批量铸造
  - 拒绝批量铸造非素数
  - 拒绝批量铸造重复素数
  - 数组长度验证

- **免费铸造测试**：
  - 所有者可使用素数免费铸造
  - 非所有者无法调用
  - 拒绝免费铸造非素数

- **查询功能测试**：
  - 根据 tokenId 查询素数
  - 根据素数查询 tokenId
  - 检查素数使用状态
  - 获取用户拥有的所有素数

### 3. 部署脚本 (`scripts/deploy-nft.ts`)

- 更新合约名称为 "Prime NFT Collection"
- 更新符号为 "PNFT"
- 最大供应量设为 500,000
- 添加素数范围说明

### 4. 铸造脚本

#### `scripts/mint-nft.ts`：
- 支持命令行参数指定素数
- 铸造前验证素数有效性
- 检查素数是否已被使用
- 显示铸造后的素数信息
- 显示用户拥有的所有素数

**使用方法**：
```bash
npx hardhat run scripts/mint-nft.ts --network localhost
npx hardhat run scripts/mint-nft.ts --network localhost 7  # 铸造素数 7
```

#### `scripts/batch-mint-nft.ts`：
- 使用预定义的素数数组（2, 3, 5, 7, 11）
- 批量验证所有素数
- 显示批量铸造结果
- 显示用户拥有的所有素数

**使用方法**：
```bash
npx hardhat run scripts/batch-mint-nft.ts --network localhost
```

### 5. 查询脚本 (`scripts/query-prime-nft.ts`)

新增的查询工具，提供以下功能：

- 显示合约基本信息（名称、符号、供应量等）
- 显示用户拥有的所有 NFT 及其对应素数
- 查询特定素数状态
- 查询特定 tokenId 信息
- 素数使用情况统计

**使用方法**：
```bash
# 查询用户拥有的所有 NFT
npx hardhat run scripts/query-prime-nft.ts --network localhost

# 查询特定素数
npx hardhat run scripts/query-prime-nft.ts --network localhost 7

# 查询特定代币
npx hardhat run scripts/query-prime-nft.ts --network localhost -- 0

# 同时查询素数和代币
npx hardhat run scripts/query-prime-nft.ts --network localhost 7 0
```

## 技术特性

### 安全性

1. **素数唯一性保证**：通过 `_primeUsed` mapping 确保每个素数只能被铸造一次
2. **素数验证**：链上验证确保只有真正的素数可以被铸造
3. **重入攻击保护**：保留 `ReentrancyGuard` 保护
4. **输入验证**：所有铸造函数都验证素数有效性

### Gas 优化

1. **素数验证算法**：使用优化的试除法，只检查到 sqrt(n)
2. **映射存储**：使用高效的 mapping 结构存储素数关系
3. **批量铸造**：减少交易次数，降低总 gas 成本

### 用户体验

1. **灵活选择**：用户可以选择任意未被使用的素数
2. **查询便利**：提供多种查询方式（通过 tokenId、素数、用户地址）
3. **错误提示**：清晰的错误信息帮助用户了解失败原因
4. **批量操作**：支持批量铸造多个素数 NFT

## 使用示例

### 部署合约

```bash
npx hardhat run scripts/deploy-nft.ts --network localhost
```

### 铸造单个素数 NFT

```bash
# 铸造素数 2
npx hardhat run scripts/mint-nft.ts --network localhost 2

# 铸造素数 97
npx hardhat run scripts/mint-nft.ts --network localhost 97
```

### 批量铸造

```bash
npx hardhat run scripts/batch-mint-nft.ts --network localhost
```

### 查询信息

```bash
# 查看用户拥有的所有 NFT
npx hardhat run scripts/query-prime-nft.ts --network localhost

# 检查素数 7 是否可用
npx hardhat run scripts/query-prime-nft.ts --network localhost 7
```

## 注意事项

### Node.js 版本兼容性

当前项目使用 Node.js 20.17.0，但 Hardhat 推荐使用 Node.js 22.10.0 或更高版本。如果遇到编译问题，建议：

1. 升级到 Node.js 22.10.0 或更高版本
2. 或使用 nvm 切换 Node.js 版本：
   ```bash
   nvm install 22
   nvm use 22
   ```

### 素数验证 Gas 消耗

对于较大的素数（> 10,000），链上验证会消耗较多 gas。建议：

1. 前端预先验证素数，减少失败交易
2. 使用批量铸造功能分摊 gas 成本
3. 考虑使用链下预言机提供素数验证

### 元数据建议

建议在 tokenURI 中包含素数相关的元数据：

```json
{
  "name": "Prime #7",
  "description": "A unique NFT representing the prime number 7",
  "image": "https://example.com/primes/7.png",
  "attributes": [
    {
      "trait_type": "Prime Number",
      "value": 7
    },
    {
      "trait_type": "Prime Index",
      "value": 4
    },
    {
      "trait_type": "Category",
      "value": "Small Prime"
    }
  ]
}
```

## 未来扩展建议

1. **素数排名**：添加函数返回素数在素数序列中的排名
2. **素数分类**：根据素数大小进行分类（小、中、大素数）
3. **稀有度系统**：基于素数的数学特性设置稀有度
4. **素数生成器**：提供函数帮助用户找到下一个可用素数
5. **拍卖功能**：允许用户拍卖稀有素数 NFT
6. **合成功能**：允许用户将多个素数 NFT 合成为特殊 NFT

## 总结

Prime NFT 系统已完整实现，包含：

- ✅ 素数验证和唯一性保证
- ✅ 灵活的铸造机制（单个/批量/免费）
- ✅ 完整的查询功能
- ✅ 全面的测试覆盖
- ✅ 用户友好的脚本工具
- ✅ 安全性和 gas 优化

系统支持至少 500,000 个素数，用户可以选择任意未被使用的素数进行铸造，每个素数都是独一无二的 NFT。




