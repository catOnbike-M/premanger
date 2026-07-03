# 处方流转系统 MVP 技术方案

## 1. 建设目标

实现一条最小但完整、可追溯的处方流转链路：

```text
医生开方 → 药师审核 → 药房调剂 → 配送 → 患者签收 → 完成
```

MVP 优先验证：

- 患者可以安全查看本人处方和实时进度。
- 管理人员可以处理审核、调剂和配送环节。
- 每次状态变化均记录操作人、时间和备注。
- 异常处方可以驳回、失败并重新处理。

暂不包含医保结算、在线支付、智能审方、实时库存及第三方物流自动对接。

## 2. MVP 功能范围

### 2.1 患者端

- 手机号验证码登录。
- 查看本人处方列表。
- 查看处方药品、用量和费用。
- 查看流转时间轴及配送信息。
- 确认收货。

### 2.2 管理端

- 账号密码登录。
- 处方列表、搜索与状态筛选。
- 查看处方详情和操作记录。
- 药师审核通过或驳回。
- 药房确认开始调剂、调剂完成或失败。
- 录入配送公司及物流单号。
- 更新配送状态。
- 查看和处理异常处方。

### 2.3 系统管理

- 管理后台账号管理。
- 简单角色及数据权限。
- 医疗机构、药房基础数据。
- 操作审计日志。

## 3. 技术选型

| 层级 | 技术方案 |
|---|---|
| 患者端 | React、TypeScript、Vite、Ant Design Mobile |
| 管理端 | React、TypeScript、Vite、Ant Design |
| 服务端 | Java 21、Spring Boot 3 |
| 数据访问 | MyBatis-Plus、Flyway |
| 数据库 | PostgreSQL 16 |
| 缓存 | Redis 7 |
| 认证授权 | Spring Security、JWT、RBAC |
| 文件存储 | MinIO |
| 接口文档 | OpenAPI 3 / Swagger |
| 部署 | Docker Compose、Nginx |

MVP 使用模块化单体架构，不拆分微服务，不引入消息队列和分布式事务。

## 4. 系统架构

```text
患者 H5 ─────┐
             ├── Nginx ── Spring Boot API ── PostgreSQL
管理后台 ────┘                    │
                                  ├── Redis
                                  └── MinIO
```

服务端模块：

- `auth`：登录、认证与权限。
- `patient`：患者及就诊人。
- `prescription`：处方和药品明细。
- `workflow`：状态机及流转事件。
- `pharmacy`：药房调剂。
- `delivery`：配送管理。
- `notification`：站内通知。
- `audit`：操作审计。

## 5. 处方状态机

### 5.1 正常状态

```text
PENDING_REVIEW       待审核
REVIEW_APPROVED      审核通过
DISPENSING           调剂中
READY_FOR_DELIVERY   待配送
DELIVERING           配送中
SIGNED               已签收
COMPLETED            已完成
```

### 5.2 异常状态

```text
REVIEW_REJECTED      审核驳回
DISPENSING_FAILED    调剂失败
DELIVERY_FAILED      配送失败
CANCELLED            已取消
EXPIRED              已过期
```

### 5.3 状态转换权限

| 当前状态 | 操作 | 下一状态 | 角色 |
|---|---|---|---|
| 待审核 | 审核通过 | 审核通过 | 药师 |
| 待审核 | 驳回 | 审核驳回 | 药师 |
| 审核通过 | 开始调剂 | 调剂中 | 药房人员 |
| 调剂中 | 调剂完成 | 待配送 | 药房人员 |
| 调剂中 | 调剂失败 | 调剂失败 | 药房人员 |
| 待配送 | 配送出库 | 配送中 | 药房人员 |
| 配送中 | 确认签收 | 已签收 | 患者或管理员 |
| 已签收 | 自动完成 | 已完成 | 系统 |

前端不得直接指定目标状态。服务端根据当前状态、业务操作和用户角色计算下一状态。

## 6. 核心数据模型

### 6.1 用户与患者

```text
users
- id
- username
- phone
- password_hash
- user_type
- status
- created_at

roles
- id
- code
- name

user_roles
- user_id
- role_id

patients
- id
- user_id
- name
- id_card_encrypted
- phone
- gender
- birthday
```

### 6.2 处方

```text
prescriptions
- id
- prescription_no
- patient_id
- hospital_id
- department_name
- doctor_name
- prescription_type
- diagnosis
- status
- total_amount
- prescribed_at
- expires_at
- version
- created_at
- updated_at

prescription_items
- id
- prescription_id
- drug_name
- specification
- quantity
- unit
- dosage
- frequency
- administration
- days
- amount
```

`version` 用于乐观锁，避免多人同时更新同一处方。

### 6.3 审核、配送与流转

```text
review_records
- id
- prescription_id
- reviewer_id
- result
- comment
- reviewed_at

deliveries
- id
- prescription_id
- receiver_name
- receiver_phone
- receiver_address_encrypted
- carrier_name
- tracking_no
- status
- delivered_at

prescription_events
- id
- prescription_id
- event_type
- from_status
- to_status
- operator_id
- operator_role
- remark
- event_time
```

患者端流转时间轴直接读取 `prescription_events`，不得根据当前状态临时推算。

## 7. 核心 API

### 7.1 患者端

```http
POST /api/v1/auth/sms/login
GET  /api/v1/patient/prescriptions
GET  /api/v1/patient/prescriptions/{id}
GET  /api/v1/patient/prescriptions/{id}/events
GET  /api/v1/patient/prescriptions/{id}/delivery
POST /api/v1/patient/prescriptions/{id}/confirm-receipt
```

### 7.2 管理端

```http
POST /api/v1/admin/auth/login
GET  /api/v1/admin/prescriptions
GET  /api/v1/admin/prescriptions/{id}
GET  /api/v1/admin/prescriptions/{id}/events
POST /api/v1/admin/prescriptions/{id}/review
POST /api/v1/admin/prescriptions/{id}/start-dispensing
POST /api/v1/admin/prescriptions/{id}/complete-dispensing
POST /api/v1/admin/prescriptions/{id}/delivery
POST /api/v1/admin/prescriptions/{id}/delivery-status
GET  /api/v1/admin/dashboard/summary
```

审核请求示例：

```json
{
  "action": "APPROVE",
  "comment": "处方审核通过",
  "version": 3
}
```

## 8. 事务与幂等

每次流转操作必须在同一数据库事务中完成：

1. 查询并锁定处方。
2. 验证用户角色和数据权限。
3. 验证状态转换是否合法。
4. 更新处方状态和版本号。
5. 写入业务记录。
6. 写入流转事件。
7. 写入审计日志。
8. 提交事务。

写操作使用 `prescription_id + action + idempotency_key` 防止重复提交。

## 9. 权限与数据隔离

| 角色 | 数据范围 |
|---|---|
| 患者 | 仅本人处方 |
| 药师 | 所属机构待审核处方 |
| 药房人员 | 所属药房承接处方 |
| 运营管理员 | 授权机构全部处方 |
| 系统管理员 | 全部系统配置 |

数据范围必须由服务端根据登录身份确定，不接受前端传入患者 ID 或机构 ID 作为授权依据。

## 10. 安全要求

- 全站 HTTPS。
- 身份证、地址等敏感字段加密存储。
- 手机号、身份证号默认脱敏展示。
- 密码使用 BCrypt 或 Argon2。
- JWT 使用短期访问令牌。
- 管理端限制连续登录失败次数。
- 所有关键操作写入不可篡改的审计记录。
- 日志中禁止记录完整处方和身份信息。
- PostgreSQL 每日备份并定期验证恢复。
- 处方详情禁止被搜索引擎收录。
- 正式接入真实医疗数据前完成等保、隐私及电子处方法规评估。

## 11. 项目结构

```text
prescription-platform/
├── apps/
│   ├── patient-web/
│   ├── admin-web/
│   └── server/
├── deploy/
│   ├── docker-compose.yml
│   └── nginx.conf
├── docs/
│   ├── api/
│   ├── database/
│   └── architecture/
└── README.md
```

## 12. 测试策略

### 单元测试

- 状态机转换。
- 角色和数据权限。
- 处方金额计算。
- 数据脱敏。
- 处方过期判断。

### 集成测试

- 审核通过和审核驳回事务。
- 调剂、配送及签收流程。
- 重复请求幂等性。
- 并发状态更新。
- 患者越权访问。

### 端到端测试

```text
创建测试处方
→ 药师审核
→ 药房调剂
→ 创建配送
→ 患者确认收货
→ 验证状态及流转事件完整
```

## 13. 部署方案

MVP 使用 Docker Compose 单机部署：

```text
Nginx
├── patient-web
├── admin-web
└── /api → Spring Boot

Docker Compose
├── api
├── postgres
├── redis
└── minio
```

建议初始配置：4 核 CPU、8 GB 内存、PostgreSQL 独立数据盘、每日全量备份、保留 30 天，并隔离测试、预发布和生产环境。

## 14. 开发排期

| 周期 | 交付内容 |
|---|---|
| 第 1 周 | 数据库、认证、权限、处方基础接口 |
| 第 2 周 | 患者端处方列表、详情和时间轴 |
| 第 3 周 | 审核、调剂和配送状态流转 |
| 第 4 周 | 管理后台、异常处理和操作日志 |
| 第 5 周 | 联调、自动化测试和安全检查 |
| 第 6 周 | 试运行、问题修复和生产部署 |

建议团队配置：前端 1 人、后端 2 人、测试兼产品验收 1 人。

## 15. MVP 验收标准

- 患者只能查看本人处方。
- 管理端可以完成整条流转链路。
- 非法状态转换被服务端拒绝。
- 重复请求不会产生重复记录。
- 所有关键操作都有人员、时间及状态记录。
- 处方当前状态与流转事件一致。
- 患者端在常见手机尺寸下无横向溢出。
- 管理端可以筛选和处理处方。
- 核心接口通过权限及越权测试。
- 数据备份和恢复流程可执行。
