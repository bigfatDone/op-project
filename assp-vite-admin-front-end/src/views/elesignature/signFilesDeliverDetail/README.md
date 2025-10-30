# 资料申请明细管理文档

## 1. 功能概述

资料申请明细管理模块主要用于管理系统中的资料申请记录，包括申请记录的查询、查看、处理等功能。该模块支持按条件筛选申请记录，并提供导出功能。

## 2. 交互流程

```mermaid
graph TD
    A[进入申请明细列表] --> B[加载申请记录]
    B --> C{选择操作}
    C -->|查看| D[查看申请详情]
    C -->|处理| E[处理申请]
    C -->|导出| F[导出申请记录]
    C -->|搜索| G[条件搜索]
    G -->|简单搜索| H[执行搜索]
    G -->|高级搜索| I[执行高级搜索]
    H --> B
    I --> B
    D --> B
    E --> B
    F --> B
```

## 3. 功能模块说明

### 3.1 列表页功能

#### 3.1.1 搜索功能
- 支持简单搜索和高级搜索
- 可重置搜索条件
- 支持分页查询

```typescript
// 搜索相关代码
async function handleSearch(id?: any) {
  const { data: params } = await getSimpleParams()
  if (id) {
    params.queryCriterias.push({ 
      sign: 'LIKE', 
      property: 'glqszlfbid', 
      value: id 
    })
  }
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
- 展示申请记录列表
- 支持表格列配置
- 提供查看、处理等操作按钮
- 支持导出功能

```typescript
// 处理权限判断
function canDealTask(row: any) {
  if (row.finished) {
    return false
  }
  const ids = row.groupTaskId.split(';')
  if (ids.length > 1) {
    return false
  }
  if (row.groupUserId) {
    const hasCurrentTaskUserId = row.groupUserId.includes(userInfo?.userId)
    return hasCurrentTaskUserId
  } else {
    return false
  }
}
```

### 3.2 权限控制

```typescript
// 权限控制示例
<el-button 
  v-if="!isMarket" 
  v-permissions:ASSP="'signFilesApplyDetailExport'" 
  :icon="Download" 
  @click="handleExport"
>
  导出
</el-button>
```

## 4. API 接口说明

### 4.1 接口列表

```typescript
// 获取申请记录列表
export async function fetchSignFilesDeliverDetailRecords(params: any)

// 导出申请记录
export async function notAuthExport(params: any)
```

## 5. 数据结构

### 5.1 申请记录信息
```typescript
interface SignFilesDeliverDetail {
  id: string;                    // 记录ID
  groupTaskId: string;           // 任务组ID
  groupUserId: string;           // 用户组ID
  finished: boolean;             // 是否完成
  // ... 其他字段
}
```

## 6. 注意事项

1. 处理权限：
   - 已完成的任务不可处理
   - 多任务组不可处理
   - 需要验证当前用户是否在处理人列表中

2. 导出功能：
   - 仅非市场用户可见
   - 需要特定权限

3. 搜索功能：
   - 支持按ID精确搜索
   - 支持高级条件组合搜索

## 7. 错误处理

1. 搜索错误：显示具体的错误信息
2. 权限不足：提示用户无权限执行该操作
3. 导出失败：显示失败原因
4. 处理失败：提示处理失败原因

## 8. 性能优化

1. 使用分页加载数据
2. 表格列配置本地存储
3. 搜索条件缓存
4. 数据导出优化
5. 权限数据缓存 