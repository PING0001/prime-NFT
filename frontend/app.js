// Prime NFT 前端应用
// 合约 ABI 和配置

// 请替换为您的合约地址
const CONTRACT_ADDRESS = "0xF64008E999149412FC46b165f0ca19e99482e23D"; // 本地测试地址

// 合约 ABI（简化版，包含主要函数）
const CONTRACT_ABI = [
    // 只读函数
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function mintPrice() view returns (uint256)",
    "function maxSupply() view returns (uint256)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address owner) view returns (uint256)",
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "function isPrime(uint256 n) pure returns (bool)",
    "function isPrimeUsed(uint256 prime) view returns (bool)",
    "function getPrimeByTokenId(uint256 tokenId) view returns (uint256)",
    "function getTokenIdByPrime(uint256 prime) view returns (uint256)",
    "function getPrimesOfOwner(address owner) view returns (uint256[])",
    "function tokensOfOwner(address owner) view returns (uint256[])",
    "function remainingSupply() view returns (uint256)",
    
    // 写入函数
    "function mint(address to, uint256 primeNumber, string memory tokenURI) payable returns (uint256)",
    "function batchMint(address to, uint256[] memory primeNumbers, string[] memory tokenURIs) payable returns (uint256[])",
    
    // 事件
    "event Minted(address indexed to, uint256 indexed tokenId, uint256 prime, string tokenURI)"
];

// 全局变量
let contract = null;
let signer = null;
let userAddress = null;

// DOM 元素
const elements = {
    connectWalletBtn: document.getElementById('connectWalletBtn'),
    disconnectWalletBtn: document.getElementById('disconnectWalletBtn'),
    walletStatus: document.getElementById('walletStatus'),
    walletAddress: document.getElementById('walletAddress'),
    contractInfoCard: document.getElementById('contractInfoCard'),
    primeCheckCard: document.getElementById('primeCheckCard'),
    mintCard: document.getElementById('mintCard'),
    batchMintCard: document.getElementById('batchMintCard'),
    myNFTsCard: document.getElementById('myNFTsCard'),
    messageArea: document.getElementById('messageArea'),
    checkPrimeBtn: document.getElementById('checkPrimeBtn'),
    primeCheckInput: document.getElementById('primeCheckInput'),
    primeCheckResult: document.getElementById('primeCheckResult'),
    mintBtn: document.getElementById('mintBtn'),
    mintPrimeInput: document.getElementById('mintPrimeInput'),
    mintResult: document.getElementById('mintResult'),
    batchMintBtn: document.getElementById('batchMintBtn'),
    batchPrimesInput: document.getElementById('batchPrimesInput'),
    batchMintResult: document.getElementById('batchMintResult'),
    refreshNFTsBtn: document.getElementById('refreshNFTsBtn'),
    myNFTsList: document.getElementById('myNFTsList')
};

// 事件监听器
elements.connectWalletBtn.addEventListener('click', connectWallet);
elements.disconnectWalletBtn.addEventListener('click', disconnectWallet);
elements.checkPrimeBtn.addEventListener('click', checkPrime);
elements.mintBtn.addEventListener('click', mintNFT);
elements.batchMintBtn.addEventListener('click', batchMintNFT);
elements.refreshNFTsBtn.addEventListener('click', loadUserNFTs);

// 连接钱包
async function connectWallet() {
    try {
        if (typeof window.ethereum !== 'undefined') {
            // 请求账户访问
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });
            
            if (accounts.length > 0) {
                userAddress = accounts[0];
                elements.walletStatus.textContent = '已连接';
                elements.walletAddress.textContent = userAddress;
                elements.walletAddress.style.display = 'inline-block';
                elements.connectWalletBtn.style.display = 'none';
                elements.disconnectWalletBtn.style.display = 'inline-block';
                
                // 初始化合约
                await initContract();
                
                // 显示功能区域
                showFunctionCards();
                
                // 加载合约信息和用户 NFT
                await loadContractInfo();
                await loadUserNFTs();
                
                showMessage('钱包连接成功！', 'success');
            }
        } else {
            showMessage('请先安装 MetaMask！', 'error');
        }
    } catch (error) {
        console.error('连接钱包失败:', error);
        showMessage('连接钱包失败: ' + error.message, 'error');
    }
}

// 断开钱包连接
function disconnectWallet() {
    userAddress = null;
    signer = null;
    contract = null;
    
    elements.walletStatus.textContent = '未连接';
    elements.walletAddress.style.display = 'none';
    elements.connectWalletBtn.style.display = 'inline-block';
    elements.disconnectWalletBtn.style.display = 'none';
    
    hideFunctionCards();
    
    showMessage('已断开钱包连接', 'info');
}

// 初始化合约
async function initContract() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

// 显示功能区域
function showFunctionCards() {
    elements.contractInfoCard.style.display = 'block';
    elements.primeCheckCard.style.display = 'block';
    elements.mintCard.style.display = 'block';
    elements.batchMintCard.style.display = 'block';
    elements.myNFTsCard.style.display = 'block';
}

// 隐藏功能区域
function hideFunctionCards() {
    elements.contractInfoCard.style.display = 'none';
    elements.primeCheckCard.style.display = 'none';
    elements.mintCard.style.display = 'none';
    elements.batchMintCard.style.display = 'none';
    elements.myNFTsCard.style.display = 'none';
}

// 加载合约信息
async function loadContractInfo() {
    try {
        const name = await contract.name();
        const mintPrice = await contract.mintPrice();
        const maxSupply = await contract.maxSupply();
        const totalSupply = await contract.totalSupply();
        const remainingSupply = await contract.remainingSupply();
        
        document.getElementById('contractAddress').textContent = CONTRACT_ADDRESS;
        document.getElementById('mintPrice').textContent = ethers.formatEther(mintPrice) + ' ETH';
        document.getElementById('maxSupply').textContent = maxSupply.toString();
        document.getElementById('currentSupply').textContent = totalSupply.toString();
        document.getElementById('remainingSupply').textContent = remainingSupply.toString();
        
        // 加载用户余额
        const balance = await ethers.provider.getBalance(userAddress);
        document.getElementById('userBalance').textContent = ethers.formatEther(balance).substring(0, 6);
    } catch (error) {
        console.error('加载合约信息失败:', error);
        showMessage('加载合约信息失败: ' + error.message, 'error');
    }
}

// 检查素数
async function checkPrime() {
    const input = elements.primeCheckInput.value;
    
    if (!input || input < 2) {
        elements.primeCheckResult.innerHTML = '<div class="prime-status prime-invalid">请输入有效的数字（≥2）</div>';
        return;
    }
    
    try {
        const num = BigInt(input);
        const isPrime = await contract.isPrime(num);
        const isUsed = await contract.isPrimeUsed(num);
        
        if (!isPrime) {
            elements.primeCheckResult.innerHTML = '<div class="prime-status prime-invalid">❌ ' + input + ' 不是素数</div>';
        } else if (isUsed) {
            elements.primeCheckResult.innerHTML = '<div class="prime-status prime-used">⚠️ 素数 ' + input + ' 已被其他用户铸造</div>';
        } else {
            elements.primeCheckResult.innerHTML = '<div class="prime-status prime-available">✅ 素数 ' + input + ' 可用，可以铸造！</div>';
        }
    } catch (error) {
        console.error('检查素数失败:', error);
        elements.primeCheckResult.innerHTML = '<div class="prime-status prime-invalid">检查失败: ' + error.message + '</div>';
    }
}

// 铸造单个 NFT
async function mintNFT() {
    const primeInput = elements.mintPrimeInput.value;
    
    if (!primeInput || primeInput < 2) {
        elements.mintResult.innerHTML = '<div class="error-box">请输入有效的素数</div>';
        return;
    }
    
    try {
        elements.mintBtn.disabled = true;
        elements.mintResult.innerHTML = '<div class="loading">正在铸造...</div>';
        
        const prime = BigInt(primeInput);
        const mintPrice = await contract.mintPrice();
        const tokenURI = `prime-${prime}.json`;
        
        const tx = await contract.mint(userAddress, prime, tokenURI, {
            value: mintPrice
        });
        
        elements.mintResult.innerHTML = '<div class="info-box">交易已提交，等待确认...<br>交易哈希: ' + tx.hash + '</div>';
        
        const receipt = await tx.wait();
        
        elements.mintResult.innerHTML = '<div class="success-box">✅ NFT 铸造成功！<br>交易哈希: ' + tx.hash + '</div>';
        
        // 刷新信息
        await loadContractInfo();
        await loadUserNFTs();
        
        showMessage('NFT 铸造成功！', 'success');
        
    } catch (error) {
        console.error('铸造失败:', error);
        let errorMsg = '铸造失败: ' + error.message;
        
        if (error.message.includes('Invalid prime number')) {
            errorMsg = '该数字不是素数！';
        } else if (error.message.includes('Prime already used')) {
            errorMsg = '该素数已被其他用户铸造！';
        } else if (error.message.includes('Insufficient payment')) {
            errorMsg = '余额不足！';
        }
        
        elements.mintResult.innerHTML = '<div class="error-box">' + errorMsg + '</div>';
        showMessage(errorMsg, 'error');
    } finally {
        elements.mintBtn.disabled = false;
    }
}

// 批量铸造 NFT
async function batchMintNFT() {
    const primesInput = elements.batchPrimesInput.value;
    
    if (!primesInput) {
        elements.batchMintResult.innerHTML = '<div class="error-box">请输入素数（用逗号分隔）</div>';
        return;
    }
    
    try {
        elements.batchMintBtn.disabled = true;
        elements.batchMintResult.innerHTML = '<div class="loading">正在批量铸造...</div>';
        
        // 解析素数数组
        const primes = primesInput.split(',').map(p => BigInt(p.trim()));
        const tokenURIs = primes.map(p => `prime-${p}.json`);
        
        const mintPrice = await contract.mintPrice();
        const totalPrice = mintPrice * BigInt(primes.length);
        
        const tx = await contract.batchMint(userAddress, primes, tokenURIs, {
            value: totalPrice
        });
        
        elements.batchMintResult.innerHTML = '<div class="info-box">交易已提交，等待确认...<br>交易哈希: ' + tx.hash + '</div>';
        
        const receipt = await tx.wait();
        
        elements.batchMintResult.innerHTML = '<div class="success-box">✅ 批量铸造成功！<br>交易哈希: ' + tx.hash + '<br>铸造数量: ' + primes.length + '</div>';
        
        // 刷新信息
        await loadContractInfo();
        await loadUserNFTs();
        
        showMessage('批量铸造成功！', 'success');
        
    } catch (error) {
        console.error('批量铸造失败:', error);
        let errorMsg = '批量铸造失败: ' + error.message;
        
        if (error.message.includes('Invalid prime number')) {
            errorMsg = '输入的数字中包含非素数！';
        } else if (error.message.includes('Prime already used')) {
            errorMsg = '输入的数字中包含已被使用的素数！';
        } else if (error.message.includes('Insufficient payment')) {
            errorMsg = '余额不足！';
        }
        
        elements.batchMintResult.innerHTML = '<div class="error-box">' + errorMsg + '</div>';
        showMessage(errorMsg, 'error');
    } finally {
        elements.batchMintBtn.disabled = false;
    }
}

// 加载用户的 NFT
async function loadUserNFTs() {
    try {
        const tokenIds = await contract.tokensOfOwner(userAddress);
        const primes = await contract.getPrimesOfOwner(userAddress);
        
        document.getElementById('userNFTCount').textContent = tokenIds.length;
        
        elements.myNFTsList.innerHTML = '';
        
        if (tokenIds.length === 0) {
            elements.myNFTsList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666;">您还没有任何 NFT</p>';
            return;
        }
        
        for (let i = 0; i < tokenIds.length; i++) {
            const tokenId = tokenIds[i];
            const prime = primes[i];
            const tokenURI = await contract.tokenURI(tokenId);
            
            const nftCard = document.createElement('div');
            nftCard.className = 'nft-card';
            nftCard.innerHTML = `
                <h3>#${prime.toString()}</h3>
                <p>Token ID: ${tokenId.toString()}</p>
                <p style="font-size: 0.8em; margin-top: 10px; opacity: 0.8;">素数 NFT</p>
            `;
            
            elements.myNFTsList.appendChild(nftCard);
        }
        
    } catch (error) {
        console.error('加载 NFT 失败:', error);
        showMessage('加载 NFT 失败: ' + error.message, 'error');
    }
}

// 显示消息
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'success-box' : type === 'error' ? 'error-box' : 'info-box';
    messageDiv.textContent = message;
    
    elements.messageArea.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// 监听账户切换
if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
            userAddress = accounts[0];
            elements.walletAddress.textContent = userAddress;
            loadContractInfo();
            loadUserNFTs();
            showMessage('账户已切换', 'info');
        } else {
            disconnectWallet();
        }
    });
    
    window.ethereum.on('chainChanged', () => {
        window.location.reload();
    });
}

// 页面加载时检查是否已连接
window.addEventListener('load', async () => {
    if (typeof window.ethereum !== 'undefined') {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        
        if (accounts.length > 0) {
            userAddress = accounts[0].address;
            elements.walletStatus.textContent = '已连接';
            elements.walletAddress.textContent = userAddress;
            elements.walletAddress.style.display = 'inline-block';
            elements.connectWalletBtn.style.display = 'none';
            elements.disconnectWalletBtn.style.display = 'inline-block';
            
            await initContract();
            showFunctionCards();
            await loadContractInfo();
            await loadUserNFTs();
        }
    }
});

