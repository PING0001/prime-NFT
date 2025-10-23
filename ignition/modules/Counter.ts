import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CounterModule", (m) => {
  // 部署 Counter 合约
  const counter = m.contract("Counter");

  // 部署后初始化：将计数器增加 5
  // 注意：这会在部署时自动执行，确保合约有正确的初始状态
  m.call(counter, "incBy", [5n]);

  return { counter };
});
