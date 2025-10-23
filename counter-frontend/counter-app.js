// Counter DApp JavaScript
// 合约配置

// 请替换为您部署的 Counter 合约地址
const CONTRACT_ADDRESS = "0xf59465295e9Dd9C707B90e36D6fE855E808910B3"; // 需要替换为实际部署的地址

// Counter 合约 ABI
const CONTRACT_ABI = [
    // 只读函数
    "function x() view returns (uint256)",
    
    // 写入函数
    "function inc() external",
    "function incBy(uint256 by) external",
    
    // 事件
    "event Increment(uint256 by)"
];

// 全局变量
let contract = null;
let provider = null;
let signer = null;
let userAddress = null;
let transactionHistory = [];

// DOM 元素
const elements = {
    connectWalletBtn: document.getElementById('connectWalletBtn'),
    disconnectWalletBtn: document.getElementById('disconnectWalletBtn'),
    walletStatus: document.getElementById('walletStatus'),
    walletAddress: document.getElementById('walletAddress'),
    contractInfoCard: document.getElementById('contractInfoCard'),
    counterCard: document.getElementById('counterCard'),
    historyCard: document.getElementById('historyCard'),
    contractAddress: document.getElementById('contractAddress'),
    userBalance: document.getElementById('userBalance'),
    counterValue: document.getElementById('counterValue'),
    incBtn: document.getElementById('incBtn'),
    refreshBtn: document.getElementById('refreshBtn'),
    incByBtn: document.getElementById('incByBtn'),
    incrementInput: document.getElementById('incrementInput'),
    operationResult: document.getElementById('operationResult'),
    transactionHistory: document.getElementById('transactionHistory'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    messageArea: document.getElementById('messageArea')
};

// 事件监听器
elements.connectWalletBtn.addEventListener('click', connectWallet);
elements.disconnectWalletBtn.addEventListener('click', disconnectWallet);
elements.incBtn.addEventListener('click', incrementCounter);
elements.incByBtn.addEventListener('click', incrementByAmount);
elements.refreshBtn.addEventListener('click', refreshCounterValue);
elements.clearHistoryBtn.addEventListener('click', clearTransactionHistory);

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
                
                // 更新 UI
                elements.walletStatus.textContent = '已连接';
                elements.walletStatus.className = 'status connected';
                elements.walletAddress.textContent = userAddress;
                elements.walletAddress.classList.remove('hidden');
                elements.connectWalletBtn.classList.add('hidden');
                elements.disconnectWalletBtn.classList.remove('hidden');
                
                // 初始化合约
                await initContract();
                
                // 显示功能区域
                showFunctionCards();
                
                // 加载合约信息
                await loadContractInfo();
                await refreshCounterValue();
                
                showMessage('钱包连接成功！', 'success');
            }
        } else {
            showMessage('请先安装 MetaMask 钱包！', 'error');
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
    provider = null;
    
    // 更新 UI
    elements.walletStatus.textContent = '未连接';
    elements.walletStatus.className = 'status disconnected';
    elements.walletAddress.classList.add('hidden');
    elements.connectWalletBtn.classList.remove('hidden');
    elements.disconnectWalletBtn.classList.add('hidden');
    
    // 隐藏功能区域
    hideFunctionCards();
    
    showMessage('已断开钱包连接', 'info');
}

// 初始化合约
async function initContract() {
    if (CONTRACT_ADDRESS === "YOUR_COUNTER_CONTRACT_ADDRESS_HERE") {
        throw new Error("请先在 counter-app.js 中设置正确的合约地址！");
    }
    
    provider = new ethers.providers.Web3Provider(window.ethereum);
    signer = provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    
    // 监听合约事件
    contract.on("Increment", (by, event) => {
        console.log("Increment event:", by.toString());
        addTransactionToHistory({
            type: 'Increment',
            amount: by.toString(),
            txHash: event.transactionHash,
            timestamp: new Date()
        });
        refreshCounterValue();
    });
}

// 显示功能区域
function showFunctionCards() {
    elements.contractInfoCard.classList.remove('hidden');
    elements.counterCard.classList.remove('hidden');
    elements.historyCard.classList.remove('hidden');
}

// 隐藏功能区域
function hideFunctionCards() {
    elements.contractInfoCard.classList.add('hidden');
    elements.counterCard.classList.add('hidden');
    elements.historyCard.classList.add('hidden');
}

// 加载合约信息
async function loadContractInfo() {
    try {
        elements.contractAddress.textContent = CONTRACT_ADDRESS;
        
        // 加载用户余额
        const balance = await provider.getBalance(userAddress);
        elements.userBalance.textContent = ethers.utils.formatEther(balance).substring(0, 8) + ' ETH';
    } catch (error) {
        console.error('加载合约信息失败:', error);
        showMessage('加载合约信息失败: ' + error.message, 'error');
    }
}

// 刷新计数器值
async function refreshCounterValue() {
    try {
        const currentValue = await contract.x();
        elements.counterValue.textContent = currentValue.toString();
    } catch (error) {
        console.error('获取计数器值失败:', error);
        showMessage('获取计数器值失败: ' + error.message, 'error');
    }
}

// 增加计数器 (+1)
async function incrementCounter() {
    try {
        elements.incBtn.disabled = true;
        elements.operationResult.innerHTML = '<div class="loading">正在提交交易...</div>';
        
        const tx = await contract.inc({
            gasLimit: 100000,
            gasPrice: ethers.utils.parseUnits('20', 'gwei')
        });
        
        elements.operationResult.innerHTML = `
            <div class="info-box">
                交易已提交，等待确认...<br>
                交易哈希: <span class="tx-hash">${tx.hash}</span>
            </div>
        `;
        
        const receipt = await tx.wait();
        
        elements.operationResult.innerHTML = `
            <div class="success-box">
                ✅ 计数器增加成功！<br>
                交易哈希: <span class="tx-hash">${tx.hash}</span><br>
                Gas 使用: ${receipt.gasUsed.toString()}
            </div>
        `;
        
        // 刷新计数器值和余额
        await refreshCounterValue();
        await loadContractInfo();
        
        showMessage('计数器增加成功！', 'success');
        
    } catch (error) {
        console.error('增加计数器失败:', error);
        let errorMsg = '增加计数器失败: ' + error.message;
        
        if (error.message.includes('insufficient funds')) {
            errorMsg = '余额不足，请确保账户有足够的 ETH 支付 gas 费用！';
        } else if (error.message.includes('user rejected')) {
            errorMsg = '用户取消了交易';
        }
        
        elements.operationResult.innerHTML = `<div class="error-box">${errorMsg}</div>`;
        showMessage(errorMsg, 'error');
    } finally {
        elements.incBtn.disabled = false;
    }
}

// 按指定数量增加计数器
async function incrementByAmount() {
    const amount = elements.incrementInput.value;
    
    if (!amount || amount <= 0) {
        elements.operationResult.innerHTML = '<div class="error-box">请输入有效的增量数值（大于0）</div>';
        return;
    }
    
    try {
        elements.incByBtn.disabled = true;
        elements.operationResult.innerHTML = '<div class="loading">正在提交交易...</div>';
        
        const tx = await contract.incBy(ethers.BigNumber.from(amount), {
            gasLimit: 150000,
            gasPrice: ethers.utils.parseUnits('20', 'gwei')
        });
        
        elements.operationResult.innerHTML = `
            <div class="info-box">
                交易已提交，等待确认...<br>
                增量: ${amount}<br>
                交易哈希: <span class="tx-hash">${tx.hash}</span>
            </div>
        `;
        
        const receipt = await tx.wait();
        
        elements.operationResult.innerHTML = `
            <div class="success-box">
                ✅ 计数器增加 ${amount} 成功！<br>
                交易哈希: <span class="tx-hash">${tx.hash}</span><br>
                Gas 使用: ${receipt.gasUsed.toString()}
            </div>
        `;
        
        // 刷新计数器值和余额
        await refreshCounterValue();
        await loadContractInfo();
        
        showMessage(`计数器增加 ${amount} 成功！`, 'success');
        
        // 清空输入框
        elements.incrementInput.value = '';
        
    } catch (error) {
        console.error('增加计数器失败:', error);
        let errorMsg = '增加计数器失败: ' + error.message;
        
        if (error.message.includes('increment should be positive')) {
            errorMsg = '增量必须大于0！';
        } else if (error.message.includes('insufficient funds')) {
            errorMsg = '余额不足，请确保账户有足够的 ETH 支付 gas 费用！';
        } else if (error.message.includes('user rejected')) {
            errorMsg = '用户取消了交易';
        }
        
        elements.operationResult.innerHTML = `<div class="error-box">${errorMsg}</div>`;
        showMessage(errorMsg, 'error');
    } finally {
        elements.incByBtn.disabled = false;
    }
}

// 添加交易到历史记录
function addTransactionToHistory(transaction) {
    transactionHistory.unshift(transaction);
    
    // 限制历史记录数量
    if (transactionHistory.length > 50) {
        transactionHistory = transactionHistory.slice(0, 50);
    }
    
    updateTransactionHistoryUI();
}

// 更新交易历史 UI
function updateTransactionHistoryUI() {
    if (transactionHistory.length === 0) {
        elements.transactionHistory.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 20px;">暂无交易记录</p>';
        return;
    }
    
    const historyHTML = transactionHistory.map(tx => `
        <div class="tx-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <strong>${tx.type} +${tx.amount}</strong>
                <small>${tx.timestamp.toLocaleString()}</small>
            </div>
            <div class="tx-hash">交易: ${tx.txHash}</div>
        </div>
    `).join('');
    
    elements.transactionHistory.innerHTML = historyHTML;
}

// 清空交易历史
function clearTransactionHistory() {
    transactionHistory = [];
    updateTransactionHistoryUI();
    showMessage('交易历史已清空', 'info');
}

// 显示消息
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'success-box' : type === 'error' ? 'error-box' : 'info-box';
    messageDiv.textContent = message;
    
    elements.messageArea.appendChild(messageDiv);
    
    // 自动移除消息
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// 监听账户切换
if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0 && accounts[0] !== userAddress) {
            userAddress = accounts[0];
            elements.walletAddress.textContent = userAddress;
            loadContractInfo();
            refreshCounterValue();
            showMessage('账户已切换', 'info');
        } else if (accounts.length === 0) {
            disconnectWallet();
        }
    });
    
    window.ethereum.on('chainChanged', () => {
        showMessage('网络已切换，页面将重新加载', 'info');
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    });
}

// 页面加载时检查是否已连接
window.addEventListener('load', async () => {
    // 等待一小段时间确保 ethers 库完全加载
    setTimeout(async () => {
        if (typeof ethers === 'undefined') {
            console.error('Ethers.js 库未加载成功');
            showMessage('Ethers.js 库加载失败，请刷新页面重试', 'error');
            return;
        }
        
        console.log('Ethers.js 加载成功');
        
        if (typeof window.ethereum !== 'undefined') {
            try {
                const provider = new ethers.providers.Web3Provider(window.ethereum);
                const accounts = await provider.listAccounts();
                
                if (accounts.length > 0) {
                    userAddress = accounts[0];
                    elements.walletStatus.textContent = '已连接';
                    elements.walletStatus.className = 'status connected';
                    elements.walletAddress.textContent = userAddress;
                    elements.walletAddress.classList.remove('hidden');
                    elements.connectWalletBtn.classList.add('hidden');
                    elements.disconnectWalletBtn.classList.remove('hidden');
                    
                    await initContract();
                    showFunctionCards();
                    await loadContractInfo();
                    await refreshCounterValue();
                }
            } catch (error) {
                console.error('自动连接失败:', error);
            }
        }
    }, 500); // 等待500ms确保库加载完成
});

// 键盘事件监听
elements.incrementInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        incrementByAmount();
    }
});

// 定期刷新计数器值（可选）
setInterval(async () => {
    if (contract && userAddress) {
        try {
            await refreshCounterValue();
        } catch (error) {
            // 静默处理错误，避免频繁提示
            console.log('定期刷新失败:', error.message);
        }
    }
}, 30000); // 每30秒刷新一次
