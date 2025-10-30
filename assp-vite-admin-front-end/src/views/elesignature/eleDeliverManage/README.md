# 电子签发布管理文档

## 1. 功能概述

电子签发布管理模块主要用于管理系统中的电子签名发布流程，包括发布的新增、编辑、查看、删除、签署明细查看等功能。该模块分为列表页和详情页两个主要界面。

## 2. 交互流程

```mermaid
graph TD
    A[进入列表页] --> B[加载发布列表]
    B --> C{选择操作}
    C -->|新增| D[进入新增页面]
    C -->|编辑| E[进入编辑页面]
    C -->|查看| F[进入查看页面]
    C -->|删除| G[删除发布]
    C -->|签署明细| H[查看签署明细]
    C -->|处理| I[处理待办]
    D --> J[选择模板]
    J --> K[导入数据]
    K --> L[配置接收范围]
    L --> M[提交审批]
    E --> N[修改发布信息]
    N --> M
    G --> B
    H --> O[查看签署状态]
    I --> P[处理审批]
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
- 展示发布列表信息
- 支持表格列配置
- 提供编辑、查看、删除、签署明细等操作按钮

### 3.2 详情页功能

#### 3.2.1 基本信息
- 发布名称
- 所属事业部
- 发布类型
- 接收范围

#### 3.2.2 模板配置
- 选择电子签模板
- 导入数据
- 预览功能

```typescript
// 模板预览功能
async function previewItem(row: any, type: any) {
  loading.value = true
  let ajaxFn = null
  let ajaxParams = {}
  if (type === 'template') {
    ajaxFn = templatePreview
    ajaxParams = {
      content: row.content,
      params: row.params,
      seals: row.seals,
    }
  } else {
    ajaxFn = instancePreview
    ajaxParams = {
      businessKey: formData.tempBusinessKey,
      version: formData.tempVersion,
      instanceData: row.instanceData.instanceData,
    }
  }
  const res = await ajaxFn(ajaxParams)
  loading.value = false
  if (res) {
    const blob = new Blob([res as any], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    window.open(url)
  }
}
```

## 4. API 接口说明

### 4.1 接口列表

```typescript
// 创建发布
export async function createEleDeliverManage(params: any)

// 更新发布
export async function updateEleDeliverManage(params: any)

// 获取发布列表
export async function fetchEleDeliverManageRecords(params: any)

// 删除发布
export async function deleteEleDeliverManage(params: any)

// 获取发布详情
export async function readEleDeliverManageDetail(id: string)

// 导出发布数据
export async function reportPubContract(params: any)

// 实例数据导入
export async function instanceImport(params: any)

// 实例数据验证
export async function instanceValidateImport(params: any)

// 获取实例列表
export async function instancePageFindByCriteria(params: any)

// 提交发布
export async function contractPubCommit(params: any)
```

## 5. 权限控制

```typescript
// 权限控制示例
<el-button
  v-permissions:ASSP="'createEleDeliverManage'"
  :icon="Plus"
  plain
  type="primary"
  @click="handleAdd"
>
  新增
</el-button>
```

## 6. 数据结构

### 6.1 发布基本信息
```typescript
interface Deliver {
  id: string;                    // 发布ID
  name: string;                  // 发布名称
  belongMarketClassify: string;  // 所属事业部
  type: string;                  // 发布类型
  status: string;                // 发布状态
  tempName: string;              // 模板名称
  tempBusinessKey: string;       // 模板业务键
  tempVersion: string;           // 模板版本
  receiveRange: {                // 接收范围
    classify: any[];
    markets: any[];
    oppein: any[];
    position: any[];
    skills: any[];
    users: any[];
  };
}
```

## 7. 注意事项

1. 发布状态说明：
   - IN_DRAFT：草稿状态，可编辑和删除
   - PUBLISHED：已发布状态，可查看签署明细
   - PROCESSING：处理中状态，需要审批

2. 数据导入：
   - 支持Excel文件导入
   - 导入前需进行数据验证
   - 导入数据需符合模板要求

3. 审批流程：
   - 支持多级审批
   - 可配置审批人
   - 支持会签功能

## 8. 错误处理

1. 表单验证错误：显示具体的错误信息
2. 数据导入错误：提示数据格式或内容不符合要求
3. 接口调用错误：显示友好的错误提示
4. 权限不足：提示用户无权限执行该操作

## 9. 性能优化

1. 使用分页加载数据
2. 表格列配置本地存储
3. 数据导入进度提示
4. 预览功能优化
5. 数据缓存处理 