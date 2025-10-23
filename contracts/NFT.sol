// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title PrimeNFT
 * @dev 一个基于素数的 ERC-721 NFT 合约
 * 特性：
 * - ERC-721 标准实现
 * - 可枚举（可查询所有代币）
 * - URI 存储（每个 NFT 都有唯一的元数据 URI）
 * - 所有权管理
 * - 每个 NFT 对应一个唯一的素数
 * - 用户可选择特定素数进行铸造
 * - 素数验证和唯一性保证
 * - 批量铸造
 * - 设置基础 URI
 * - 重入攻击保护
 */
contract NFT is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable, ReentrancyGuard {
    
    // 基础 URI，用于存储元数据
    string private _baseTokenURI;
    
    // 铸造价格
    uint256 public mintPrice;
    
    // 最大供应量
    uint256 public maxSupply;
    
    // 当前代币 ID 计数器
    uint256 private _tokenIdCounter;
    
    // 素数映射系统
    mapping(uint256 => bool) private _primeUsed;           // 记录已被铸造的素数
    mapping(uint256 => uint256) private _tokenIdToPrime;   // tokenId → 素数
    mapping(uint256 => uint256) private _primeToTokenId;   // 素数 → tokenId
    
    // 事件：当 NFT 被铸造时触发（包含素数信息）
    event Minted(address indexed to, uint256 indexed tokenId, uint256 prime, string tokenURI);
    
    // 事件：当铸造价格更新时触发
    event MintPriceUpdated(uint256 newPrice);
    
    /**
     * @dev 构造函数
     * @param name NFT 集合名称
     * @param symbol NFT 集合符号
     * @param baseTokenURI 基础 URI（用于元数据）
     * @param _mintPrice 铸造价格（单位：wei）
     * @param _maxSupply 最大供应量（建议 500,000）
     */
    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI,
        uint256 _mintPrice,
        uint256 _maxSupply
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _baseTokenURI = baseTokenURI;
        mintPrice = _mintPrice;
        maxSupply = _maxSupply;
        _tokenIdCounter = 0;
    }
    
    /**
     * @dev 素数验证函数（优化的试除法 + 平方根优化）
     * @param n 要验证的数
     * @return 如果是素数返回 true，否则返回 false
     */
    function isPrime(uint256 n) public pure returns (bool) {
        // 小于 2 的数不是素数
        if (n < 2) return false;
        
        // 2 是唯一的偶素数
        if (n == 2) return true;
        
        // 偶数（除了2）不是素数
        if (n % 2 == 0) return false;
        
        // 检查 3 到 sqrt(n) 之间的奇数因子
        for (uint256 i = 3; i * i <= n; i += 2) {
            if (n % i == 0) return false;
        }
        
        return true;
    }
    
    /**
     * @dev 铸造单个 NFT（使用指定的素数）
     * @param to 接收者地址
     * @param primeNumber 要使用的素数
     * @param tokenURI 代币的 URI（元数据地址）
     * @return tokenId 新铸造的代币 ID
     */
    function mint(address to, uint256 primeNumber, string memory tokenURI) 
        public 
        payable 
        nonReentrant 
        returns (uint256) 
    {
        require(msg.value >= mintPrice, "NFT: Insufficient payment");
        require(totalSupply() < maxSupply, "NFT: Max supply reached");
        require(isPrime(primeNumber), "NFT: Invalid prime number");
        require(!_primeUsed[primeNumber], "NFT: Prime already used");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        // 记录素数映射
        _primeUsed[primeNumber] = true;
        _tokenIdToPrime[tokenId] = primeNumber;
        _primeToTokenId[primeNumber] = tokenId;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit Minted(to, tokenId, primeNumber, tokenURI);
        
        return tokenId;
    }
    
    /**
     * @dev 批量铸造 NFT（使用指定的素数数组）
     * @param to 接收者地址
     * @param primeNumbers 素数数组
     * @param tokenURIs 代币 URI 数组
     * @return tokenIds 新铸造的代币 ID 数组
     */
    function batchMint(address to, uint256[] memory primeNumbers, string[] memory tokenURIs) 
        public 
        payable 
        nonReentrant 
        returns (uint256[] memory) 
    {
        require(primeNumbers.length == tokenURIs.length, "NFT: Array length mismatch");
        require(msg.value >= mintPrice * primeNumbers.length, "NFT: Insufficient payment");
        require(totalSupply() + primeNumbers.length <= maxSupply, "NFT: Max supply reached");
        
        // 验证所有素数
        for (uint256 i = 0; i < primeNumbers.length; i++) {
            require(isPrime(primeNumbers[i]), "NFT: Invalid prime number");
            require(!_primeUsed[primeNumbers[i]], "NFT: Prime already used");
        }
        
        uint256[] memory tokenIds = new uint256[](primeNumbers.length);
        
        for (uint256 i = 0; i < primeNumbers.length; i++) {
            uint256 tokenId = _tokenIdCounter;
            _tokenIdCounter++;
            
            // 记录素数映射
            _primeUsed[primeNumbers[i]] = true;
            _tokenIdToPrime[tokenId] = primeNumbers[i];
            _primeToTokenId[primeNumbers[i]] = tokenId;
            
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, tokenURIs[i]);
            
            tokenIds[i] = tokenId;
            emit Minted(to, tokenId, primeNumbers[i], tokenURIs[i]);
        }
        
        return tokenIds;
    }
    
    /**
     * @dev 免费铸造（仅所有者，使用指定的素数）
     * @param to 接收者地址
     * @param primeNumber 要使用的素数
     * @param tokenURI 代币的 URI
     * @return tokenId 新铸造的代币 ID
     */
    function freeMint(address to, uint256 primeNumber, string memory tokenURI) 
        public 
        onlyOwner 
        returns (uint256) 
    {
        require(totalSupply() < maxSupply, "NFT: Max supply reached");
        require(isPrime(primeNumber), "NFT: Invalid prime number");
        require(!_primeUsed[primeNumber], "NFT: Prime already used");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        // 记录素数映射
        _primeUsed[primeNumber] = true;
        _tokenIdToPrime[tokenId] = primeNumber;
        _primeToTokenId[primeNumber] = tokenId;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit Minted(to, tokenId, primeNumber, tokenURI);
        
        return tokenId;
    }
    
    /**
     * @dev 更新铸造价格
     * @param newPrice 新的铸造价格
     */
    function setMintPrice(uint256 newPrice) public onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }
    
    /**
     * @dev 设置基础 URI
     * @param baseTokenURI 新的基础 URI
     */
    function setBaseURI(string memory baseTokenURI) public onlyOwner {
        _baseTokenURI = baseTokenURI;
    }
    
    /**
     * @dev 提取合约中的 ETH
     */
    function withdraw() public onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "NFT: No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "NFT: Withdrawal failed");
    }
    
    /**
     * @dev 获取当前代币 ID 计数
     */
    function getCurrentTokenId() public view returns (uint256) {
        return _tokenIdCounter;
    }
    
    /**
     * @dev 获取剩余可铸造数量
     */
    function remainingSupply() public view returns (uint256) {
        return maxSupply - totalSupply();
    }
    
    /**
     * @dev 获取用户拥有的所有代币 ID
     * @param owner 用户地址
     * @return 代币 ID 数组
     */
    function tokensOfOwner(address owner) public view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokens = new uint256[](tokenCount);
        
        for (uint256 i = 0; i < tokenCount; i++) {
            tokens[i] = tokenOfOwnerByIndex(owner, i);
        }
        
        return tokens;
    }
    
    /**
     * @dev 根据 tokenId 获取对应的素数
     * @param tokenId 代币 ID
     * @return 对应的素数
     */
    function getPrimeByTokenId(uint256 tokenId) public view returns (uint256) {
        require(_ownerOf(tokenId) != address(0), "NFT: Token does not exist");
        return _tokenIdToPrime[tokenId];
    }
    
    /**
     * @dev 根据素数获取对应的 tokenId
     * @param prime 素数
     * @return 对应的代币 ID
     */
    function getTokenIdByPrime(uint256 prime) public view returns (uint256) {
        require(_primeUsed[prime], "NFT: Prime not used");
        return _primeToTokenId[prime];
    }
    
    /**
     * @dev 检查素数是否已被使用
     * @param prime 素数
     * @return 如果已被使用返回 true，否则返回 false
     */
    function isPrimeUsed(uint256 prime) public view returns (bool) {
        return _primeUsed[prime];
    }
    
    /**
     * @dev 获取用户拥有的所有素数
     * @param owner 用户地址
     * @return 素数数组
     */
    function getPrimesOfOwner(address owner) public view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory primes = new uint256[](tokenCount);
        
        for (uint256 i = 0; i < tokenCount; i++) {
            uint256 tokenId = tokenOfOwnerByIndex(owner, i);
            primes[i] = _tokenIdToPrime[tokenId];
        }
        
        return primes;
    }
    
    // ============ 必需的覆盖函数 ============
    
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }
    
    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }
    
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}


