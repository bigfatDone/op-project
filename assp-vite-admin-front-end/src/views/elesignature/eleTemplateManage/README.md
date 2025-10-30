# 电子签模板管理文档

## 1. 功能概述

电子签模板管理模块主要用于管理系统中的电子签名模板，包括模板的新增、编辑、查看、启用/禁用、版本管理等功能。该模块分为列表页和详情页两个主要界面。

## 2. 交互流程

```mermaid
graph TD
    A[进入列表页] --> B[加载模板列表]
    B --> C{选择操作}
    C -->|新增| D[进入新增页面]
    C -->|编辑| E[进入编辑页面]
    C -->|查看| F[进入查看页面]
    C -->|启用/禁用| G[更新模板状态]
    C -->|历史版本| H[查看历史版本]
    D --> I[上传PDF模板]
    I --> J[配置签章位置]
    J --> K[保存草稿/发布]
    E --> L[修改模板信息]
    L --> K
    G --> B
    H --> F
    K --> B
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
- 展示模板列表信息
- 支持表格列配置
- 提供编辑、查看、启用/禁用、历史版本等操作按钮

### 3.2 详情页功能

#### 3.2.1 基本信息
- 电子签模板名称
- 所属事业部
- 模板类型

#### 3.2.2 模板配置
- PDF模板上传
- 签章位置配置
- 参数配置
- 预览和下载功能

```typescript
// 模板预览功能
async function previewTemplate() {
  if (!formData.content) {
    ElMessage('请先制作模板！')
    return
  }
  const res = await templatePreview({
    content: formData.content,
    params: JSON.stringify(makePdf.value.allPoiList),
    seals: JSON.stringify(makePdf.value.allSealsList),
  })
  if (res) {
    const blob = new Blob([res], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    window.open(url)
  }
}
```

## 4. API 接口说明

### 4.1 接口列表

```typescript
// 创建模板
export async function createEleTemplateManage(params: any)

// 修改模板
export async function modifyEleTemplateManage(params: any)

// 发布模板
export async function updateEleTemplateManage(params: any)

// 获取模板列表
export async function fetchEleTemplateManageRecords(params: any)

// 删除模板
export async function deleteEleTemplateManage(params: any)

// 获取模板详情
export async function readEleTemplateManageDetail(id: string)

// 更改模板状态
export async function changeStatusEleTemplateManage(params: any)

// 获取历史版本
export async function historyListEleTemplateManage(params: any)

// 获取印章列表
export async function getSealList(params: any)

// 模板预览
export async function templatePreview(params: any)
```

## 5. 权限控制

```typescript
// 权限控制示例
<el-button
  v-permissions:ASSP="'createEleTemplateManage'"
  :icon="Plus"
  plain
  type="primary"
  @click="handleAdd"
>
  新增
</el-button>
```

## 6. 数据结构

### 6.1 模板基本信息
```typescript
interface Template {
  id: string;                    // 模板ID
  name: string;                  // 模板名称
  belongMarketClassify: string;  // 所属事业部
  type: string;                  // 模板类型
  content: string;               // 模板内容
  status: 'DRAFT' | 'ACTIVATED' | 'DISABLE';  // 模板状态
  params: string;                // 参数配置
  seals: string;                 // 签章配置
}
```

## 7. 注意事项

1. 模板状态说明：
   - DRAFT：草稿状态，可编辑和删除
   - ACTIVATED：已启用状态，可使用
   - DISABLE：已禁用状态，不可使用

2. 版本管理：
   - 发布新版会升级版本号
   - 历史版本可查看但不可编辑
   - 电子签发布时只能选择最新版本

3. 模板配置：
   - 必须上传PDF格式的模板文件
   - 签章位置必须合理配置
   - 参数配置需要与业务需求匹配

## 8. 错误处理

1. 表单验证错误：显示具体的错误信息
2. 文件上传错误：提示文件格式或大小不符合要求
3. 接口调用错误：显示友好的错误提示
4. 权限不足：提示用户无权限执行该操作

## 9. 性能优化

1. 使用分页加载数据
2. 表格列配置本地存储
3. 文件上传进度提示
4. 预览和下载功能优化
5. 数据缓存处理 