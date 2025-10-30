# 电子签Hooks文档

## 1. 功能概述

电子签Hooks模块提供了电子签名相关的核心功能封装，包括坐标转换、数据管理、分类管理等。该模块主要包含三个核心Hook：`useElesignCoordinate`、`useElesignData`和`useClassifyData`。

## 2. 交互流程

```mermaid
graph TD
    A[初始化Hooks] --> B[加载数据]
    B --> C{选择Hook}
    C -->|坐标转换| D[useElesignCoordinate]
    C -->|数据管理| E[useElesignData]
    C -->|分类管理| F[useClassifyData]
    D --> G[坐标转换处理]
    E --> H[数据状态管理]
    F --> I[分类数据处理]
    G --> J[返回转换结果]
    H --> K[返回数据状态]
    I --> L[返回分类数据]
```

## 3. 功能模块说明

### 3.1 坐标转换 Hook (useElesignCoordinate)

```typescript
// 坐标转换功能
const translatePoi = (x: number, y: number, type = '') => {
  let domyHeight = 20
  if (type === 'sign') {
    domyHeight = 100
  }
  const pdfx = Number((x - left.value).toFixed(0))
  const pdfy = Number((841 + top.value - y).toFixed(0))
  const domx = Number((x - left.value + marginLeft.value).toFixed(0))
  const domy = Number((y - top.value - domyHeight).toFixed(0))
  return {
    left: pdfx,
    bottom: pdfy,
    domx,
    domy,
  }
}

// PDF坐标判断
const judgePoiInPdf = (pdfLeft: number, pdfBottom: number) => {
  return !(pdfLeft < 0 || pdfLeft > 595 || pdfBottom < 0 || pdfBottom > 841)
}
```

### 3.2 数据管理 Hook (useElesignData)

```typescript
// 模板类型列表
const templateTypeList = ref([
  { label: '合作协议', value: 'CONTRACT_EXTEND' },
  { label: '对赌协议', value: 'GAMBLE_AGREEMENT' },
  // ... 其他类型
])

// 状态列表
const statusList = ref([
  { label: '已启用', value: 'ACTIVATED' },
  { label: '已禁用', value: 'DISABLE' },
  { label: '草稿中', value: 'DRAFT' },
])

// 获取列表名称
const getListName = (list: any, key: string | number, objKey: string, objNameKey: string) => {
  let name = ''
  const nameObj = list.find((x: any) => x[objKey] === key)
  if (nameObj) name = nameObj[objNameKey]
  return name
}
```

### 3.3 分类管理 Hook (useClassifyData)

```typescript
// 用户类型判断
const userType = computed(() => {
  let userType = ''
  const roleList = userInfo?.authorities
  const isAdminList = new Set(['asspAdmin', 'asspdianziqianAdmin'])
  const isClassifyAdmin = new Set([
    'asspelectronicvisabusinesslineadmin',
    'asspelectronicvisaDepartmentAdmin',
    // ... 其他角色
  ])
  if (roleList?.some((x) => isAdminList.has(x.authority))) {
    userType = 'isAdmin'
  } else if (roleList?.some((x) => isClassifyAdmin.has(x.authority))) {
    userType = 'isClassifyAdmin'
  }
  return userType
})

// 获取用户分类
const getUserClassify = async () => {
  if (userType.value === 'isAdmin') {
    await useElesignature.getEleClassifyList({ pageNo: 1, pageSize: 500 })
  } else if (userType.value === 'isClassifyAdmin') {
    await useElesignature.getEleClassifyListFromClassify({ type: 2 })
  }
  // ... 分类排序逻辑
}
```

## 4. 数据结构

### 4.1 坐标数据结构
```typescript
interface Coordinate {
  left: number;    // PDF左坐标
  bottom: number;  // PDF底部坐标
  domx: number;    // DOM X坐标
  domy: number;    // DOM Y坐标
}
```

### 4.2 状态数据结构
```typescript
interface StatusItem {
  label: string;   // 状态名称
  value: string;   // 状态值
  noShow?: boolean; // 是否显示
}
```

## 5. 注意事项

1. 坐标转换：
   - PDF坐标范围限制（0-595, 0-841）
   - 签名类型影响高度计算
   - 坐标精度控制

2. 数据管理：
   - 状态值唯一性
   - 列表数据缓存
   - 数据格式统一

3. 分类管理：
   - 用户权限验证
   - 分类数据排序
   - 数据更新同步

## 6. 错误处理

1. 坐标转换错误：
   - 坐标超出范围处理
   - 数值精度处理
   - 类型转换错误

2. 数据管理错误：
   - 数据格式验证
   - 状态值验证
   - 列表数据完整性

3. 分类管理错误：
   - 权限验证失败
   - 数据获取失败
   - 排序异常处理

## 7. 性能优化

1. 数据缓存：
   - 使用ref缓存数据
   - 避免重复请求
   - 数据本地存储

2. 计算优化：
   - 使用computed缓存计算结果
   - 减少不必要的计算
   - 优化排序算法

3. 状态管理：
   - 使用Pinia管理全局状态
   - 状态更新优化
   - 避免重复渲染 