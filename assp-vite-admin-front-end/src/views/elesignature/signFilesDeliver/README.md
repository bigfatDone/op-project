# 资料发布管理文档

## 1. 功能概述

资料发布管理模块主要用于管理系统中的资料发布流程，包括资料的新增、编辑、查看、删除、上下线等功能。该模块分为列表页和详情页两个主要界面，支持资料的分发和权限控制。

## 2. 交互流程

```mermaid
graph TD
    A[进入列表页] --> B[加载资料列表]
    B --> C{选择操作}
    C -->|新增| D[进入新增页面]
    C -->|编辑| E[进入编辑页面]
    C -->|查看| F[查看资料详情]
    C -->|删除| G[删除资料]
    C -->|上下线| H[切换资料状态]
    C -->|申请| I[发起资料申请]
    D --> J[填写资料信息]
    E --> K[修改资料信息]
    J --> L[配置接收范围]
    K --> L
    L --> M[发布资料]
    G --> B
    H --> B
    I --> N[查看申请记录]
    M --> B
```

## 3. 功能模块说明

### 3.1 列表页功能

#### 3.1.1 搜索功能
- 支持简单搜索和高级搜索
- 可重置搜索条件
- 支持分页查询

```typescript
// 搜索相关代码
async function handleSearch() {
  const { data: params } = await getSimpleParams()
  search(params)
}

async function handleAdvanceSearch() {
  const res = await getAdvanceParams()
  if (res.status) {
    search(res.data)
  }
}
```

#### 3.1.2 表格展示
- 展示资料列表信息
- 支持表格列配置
- 提供编辑、删除、上下线等操作按钮
- 支持资料申请功能

### 3.2 详情页功能

#### 3.2.1 基本信息
- 资料发布名称
- 所属事业部
- 资料类型
- 接收范围
- 发布说明

```typescript
// 表单提交代码
async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  if (!valid) {
    return
  }
  router.replace({ name: 'SignFilesDeliver' })
}
```

#### 3.2.2 权限控制
- 事业部权限控制
- 用户权限控制
- 岗位权限控制

## 4. API 接口说明

### 4.1 接口列表

```typescript
// 创建资料发布
export async function createSignFilesDeliver(params: any)

// 更新资料发布
export async function updateSignFilesDeliver(params: any)

// 获取资料发布列表
export async function fetchSignFilesDeliverRecords(params: any)

// 删除资料发布
export async function deleteSignFilesDeliver(params: any)

// 切换资料状态
export async function statusSignFilesDeliver(params: any)

// 获取授权资料列表
export async function fetchSignFilesDeliverRecordsAuth(params: any)
```

## 5. 权限控制

```typescript
// 权限控制示例
<el-button
  v-permissions:ASSP="'signFilesDeliverCreate'"
  :icon="Plus"
  plain
  type="primary"
  @click="handleAdd"
>
  新增
</el-button>
```

## 6. 数据结构

### 6.1 资料发布信息
```typescript
interface SignFilesDeliver {
  id: string;                    // 资料ID
  name: string;                  // 资料名称
  belongMarketClassify: string;  // 所属事业部
  type: string;                  // 资料类型
  status: 'UP' | 'DOWN';         // 资料状态
  receiveRange: {                // 接收范围
    classify: any[];             // 事业部
    markets: any[];              // 市场
    oppein: any[];               // 欧派
    position: any[];             // 岗位
    skills: any[];               // 技能
    users: any[];                // 用户
  };
  requiredDesc: string;          // 发布说明
}
```

## 7. 注意事项

1. 资料状态说明：
   - UP：上线状态，可被申请
   - DOWN：下线状态，不可申请

2. 权限控制：
   - 需要验证用户权限
   - 事业部权限控制
   - 岗位权限控制

3. 资料申请：
   - 仅上线状态的资料可申请
   - 申请需要符合接收范围
   - 申请记录可查看

## 8. 错误处理

1. 表单验证错误：显示具体的错误信息
2. 权限不足：提示用户无权限执行该操作
3. 状态切换失败：显示失败原因
4. 删除失败：提示删除失败原因

## 9. 性能优化

1. 使用分页加载数据
2. 表格列配置本地存储
3. 表单验证优化
4. 数据缓存处理
5. 权限数据缓存 