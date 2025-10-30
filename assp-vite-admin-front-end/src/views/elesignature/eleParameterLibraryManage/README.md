# 电子签参数库管理文档

## 1. 功能概述

电子签参数库管理模块主要用于管理系统中的电子签名相关参数，包括参数的新增、编辑、查看等功能。该模块分为列表页和详情页两个主要界面。

## 2. 交互流程

```mermaid
graph TD
    A[进入列表页] --> B[加载参数列表]
    B --> C{选择操作}
    C -->|新增| D[进入新增页面]
    C -->|编辑| E[进入编辑页面]
    C -->|查看| F[进入查看页面]
    D --> G[填写参数信息]
    E --> H[修改参数信息]
    G --> I[保存参数]
    H --> I
    I --> J[返回列表页]
    F --> J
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
- 展示参数列表信息
- 支持表格列配置
- 提供编辑和查看操作按钮

### 3.2 详情页功能

#### 3.2.1 基本信息
- 所属事业部选择
- 模板类型选择

#### 3.2.2 参数库信息
- 参数列表展示
- 支持添加新参数
- 支持启用/禁用参数

```typescript
// 参数列表配置
const header = ref([
  {
    label: '序号',
    value: 'index',
    width: 80,
    type: 'index',
  },
  {
    label: '参数名',
    value: 'paramsName',
  },
  {
    label: '参数编码',
    value: 'paramsCode',
  },
  // ... 其他字段
])
```

## 4. API 接口说明

### 4.1 接口列表

```typescript
// 更新参数库
export async function updateEleParameterLibraryManage(params: any)

// 获取参数库列表
export async function fetchEleParameterLibraryManageRecords(params: any)

// 获取参数库详情
export async function readEleParameterLibraryManageDetail(id: string)
```

## 5. 权限控制

```typescript
// 权限控制示例
<el-button
  v-permissions:ASSP="'editEleParameterLibraryManage'"
  plain
  size="small"
  type="primary"
  @click="handleEdit(scope.row)"
>
  编辑
</el-button>
```

## 6. 数据结构

### 6.1 参数库基本信息
```typescript
interface ParameterLibrary {
  belongMarketClassify: string;  // 所属事业部
  type: string;                  // 模板类型
  paramList: Parameter[];        // 参数列表
}
```

### 6.2 参数信息
```typescript
interface Parameter {
  paramsName: string;    // 参数名
  paramsCode: string;    // 参数编码
  paramsType: string;    // 参数字段类型
  mockVal: string;       // 绑定字段
  forbid: boolean;       // 是否禁用
}
```

## 7. 注意事项

1. 参数编码必须唯一
2. 禁用参数后，该参数将无法在电子签名流程中使用
3. 修改参数信息时需要确保数据的完整性和正确性
4. 所有操作都需要相应的权限才能执行

## 8. 错误处理

1. 表单验证错误：显示具体的错误信息
2. 接口调用错误：显示友好的错误提示
3. 权限不足：提示用户无权限执行该操作

## 9. 性能优化

1. 使用分页加载数据
2. 表格列配置本地存储
3. 表单验证优化
4. 数据缓存处理 