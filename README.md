# 安方处方流转 MVP

基于 React 和 Java Spring Boot 的可展示处方流转系统，包含移动患者端和桌面管理端。

## 已实现流程

```text
待审核 → 审核通过 → 调剂中 → 待配送 → 配送中 → 患者签收 → 已完成
```

- 患者端：处方列表、处方笺、药品用法、真实流转事件、配送信息、确认收货。
- 管理端：实时指标、处方搜索与筛选、审核、调剂、配送出库。
- 后端：状态机、乐观锁、状态事件、异常响应、演示数据和 H2 数据库。
- 测试：完整正常流转及非法状态转换测试。

## 环境要求

- Node.js 20+
- Java 21
- Maven 3.9+

macOS 可以安装：

```bash
brew install openjdk@21 maven
```

## 一键运行

```bash
npm install
npm run start:mvp
```

访问终端中 Vite 输出的地址，默认是 [http://localhost:5173](http://localhost:5173)。如果端口被占用，Vite 会自动使用下一个端口。

也可以分别启动：

```bash
# 终端 1
cd server
JAVA_HOME=/opt/homebrew/opt/openjdk@21 mvn spring-boot:run

# 终端 2
npm run dev
```

## 验证

```bash
npm run build
npm run test:server
```

接口基地址为 `http://localhost:8080/api/v1`，H2 控制台为 `http://localhost:8080/h2-console`。

## 演示方法

1. 顶部切换到管理端。
2. 找到“待审核”处方并依次点击“审核通过”“开始调剂”“完成调剂”“配送出库”。
3. 切换患者端，打开配送中的处方并点击“确认收货”。
4. 返回管理端，可看到处方状态变为“已完成”，流转事件已完整记录。

详细方案见 [docs/mvp-technical-plan.md](docs/mvp-technical-plan.md)。
