# 电子签签署管理文档

## 1. 功能概述

电子签签署管理模块主要用于管理系统中的电子签名签署流程，包括签署文档的查看、签署、催办、作废、批量下载等功能。该模块提供了完整的签署生命周期管理。

## 2. 交互流程

```mermaid
graph TD
    A[进入列表页] --> B[加载签署列表]
    B --> C{选择操作}
    C -->|签署| D[打开签署链接]
    C -->|催办| E[发送催办通知]
    C -->|作废| F[作废文档]
    C -->|下载| G[下载文档]
    C -->|批量操作| H[批量处理]
    D --> I[完成签署]
    E --> J[更新签署状态]
    F --> K[更新文档状态]
    G --> L[下载PDF文件]
    H --> M[批量下载/催办]
    I --> B
    J --> B
    K --> B
    L --> B
    M --> B
```

## 3. 功能模块说明

### 3.1 列表页功能

#### 3.1.1 搜索功能
- 支持简单搜索和高级搜索
- 可重置搜索条件
- 支持分页查询
- 支持流程状态筛选

```typescript
// 搜索相关代码
async function handleSearch(id?: any) {
  const { data: params } = await getSimpleParams()
  if (id) {
    params.queryCriterias.push({ sign: 'LIKE', property: 'insKey', value: id })
  }
  search(params, flowStatusList.value, nodeStatusList.value)
}

async function handleAdvanceSearch() {
  const res = await getAdvanceParams()
  if (res.status) {
    search(res.data)
  }
}
```

#### 3.1.2 表格展示
- 展示签署文档列表
- 支持表格列配置
- 提供签署、催办、作废、下载等操作按钮
- 支持批量操作

### 3.2 签署功能

#### 3.2.1 签署操作
- 获取签署链接
- 打开签署页面
- 完成签署流程

```typescript
// 签署功能代码
async function handleSign(row: any) {
  const signUrl = await getSignUrl(row)
  window.open(signUrl)
}

async function getSignUrl(row: any): Promise<any> {
  loading.value = true
  let ajaxFn = instanceSignUrl
  if (isMarket.value) {
    ajaxFn = orgInstanceSignUrl
  }
  const res = await ajaxFn({ id: row.id })
  loading.value = false
  if (res.status) {
    return res.data
  } else {
    ElMessage('正在生成签署链接，请稍后再试')
    throw new Error('Sign URL generation pending')
  }
}
```

#### 3.2.2 批量下载
- 支持多选文档
- 批量下载PDF文件
- 自动打包为ZIP文件

```typescript
// 批量下载功能
async function handleBatchDownload() {
  loading.value = true
  const canDownloadList: any[] = []
  const noCanDownloadList: any[] = []
  selectList.value.forEach((item: any, index: number) => {
    if (['SIGNED', 'CANCEL'].includes(item.flowStatus)) {
      if (item.flowDocOssKey) {
        canDownloadList.push({
          name: `${index + 1}.${item.docTitle}.pdf`,
          flowDocOssKey: item.flowDocOssKey,
          url: '',
        })
      } else {
        noCanDownloadList.push(`"${item.docTitle}"`)
      }
    }
  })
  // ... 下载处理逻辑
}
```

## 4. API 接口说明

### 4.1 接口列表

```typescript
// 获取签署列表
export async function fetchEleSignManageRecords(params: any)

// 获取授权签署列表
export async function fetchEleSignManageRecordsByAuth(params: any)

// 获取签署详情
export async function readEleSignManageDetail(id: string)

// 获取签署数量统计
export async function instanceCount(params: any)

// 导出签署数据
export async function instanceExport(params: any)

// 批量催办
export async function instanceUrgeBatch(params: any)

// 获取签署链接
export async function instanceSignUrl(params: any)

// 获取机构签署链接
export async function orgInstanceSignUrl(params: any)

// 作废文档
export async function instanceCancel(params: any)

// 获取签署明细
export async function instanceSignDetail(params: any)
```

## 5. 权限控制

```typescript
// 权限控制示例
function getSignBtnAuth(row: any) {
  let hadAuth = false
  if (isMarket.value) {
    if (isMyFilesDetail.value && row.flowStatus === 'SIGNING' && row.signerMobile && row.signerMobile.length === 11) {
      hadAuth = true
    }
  } else {
    if (isMyFilesDetail.value && row.flowStatus === 'SIGNING' && row.signerMobile === userInfo?.account) {
      hadAuth = true
    }
  }
  return hadAuth
}
```

## 6. 数据结构

### 6.1 签署文档信息
```typescript
interface SignDocument {
  id: string;                    // 文档ID
  docTitle: string;              // 文档标题
  flowStatus: string;            // 流程状态
  signerMobile: string;          // 签署人手机号
  flowDocOssKey: string;         // 文档存储键
  signTime: string;              // 签署时间
  cancelTime: string;            // 作废时间
  signDetail: {                  // 签署明细
    signer: string;              // 签署人
    signTime: string;            // 签署时间
    signType: string;            // 签署类型
  }[];
}
```

## 7. 注意事项

1. 签署状态说明：
   - SIGNING：签署中
   - SIGNED：已签署
   - CANCEL：已作废
   - EXPIRED：已过期

2. 签署权限：
   - 需要验证签署人身份
   - 手机号必须为11位
   - 机构签署需要特殊权限

3. 批量操作：
   - 批量下载仅支持已签署或已作废的文档
   - 批量催办仅支持签署中状态的文档
   - 批量操作有数量限制

## 8. 错误处理

1. 签署链接生成失败：提示用户稍后重试
2. 下载失败：提示具体原因并提供重试选项
3. 催办失败：显示失败原因和重试时间
4. 权限不足：提示用户无权限执行该操作

## 9. 性能优化

1. 使用分页加载数据
2. 表格列配置本地存储
3. 批量下载使用压缩
4. 签署链接缓存
5. 数据缓存处理 