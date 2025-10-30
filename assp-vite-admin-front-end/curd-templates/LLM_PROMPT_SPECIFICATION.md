# Easy-CURD LLM Prompt Specification

**Version**: 1.0
**Date**: 2025-07-29
**Purpose**: 将 Easy-CURD 命令行组件生成器转换为大语言模型提示词规范文档

## 📁 模板文件使用指南

### 重要说明
本文档与 `curd-templates/` 目录下的模板文件配套使用。当你将此规范提供给其他项目时，**必须同时复制整个 `curd-templates` 目录**。

### 模板文件结构
```
curd-templates/
├── LLM_PROMPT_SPECIFICATION.md    # 本文档
├── api.hbs                        # API接口层模板
├── List.hbs                       # 列表页面模板
├── Detail.hbs                     # 详情页面模板
├── route.json.hbs                 # 路由配置模板
├── composables/                   # 组合式函数模板
│   ├── index.hbs                 # 统一导出模板
│   ├── form.hbs                  # 表单逻辑模板
│   ├── form-only-list.hbs        # 仅列表页表单模板
│   ├── table.hbs                 # 表格逻辑模板
│   └── permission.hbs            # 权限控制模板
└── components/                    # 组件模板
    └── AddDialog/                # 弹窗组件模板
        ├── Dialog.hbs           # 弹窗容器模板
        ├── FormDetail.hbs       # 表单内容模板
        └── index.hbs            # 弹窗API模板
```

### Claude Code 模板查找策略

当使用本规范生成代码时，Claude Code 应按以下策略查找和使用模板：

#### 1. 模板文件定位
```typescript
// 模板文件相对于本文档的路径
const TEMPLATE_BASE_PATH = './curd-templates/'

// 核心模板文件映射
const TEMPLATE_PATHS = {
  // 页面模板
  LIST: `${TEMPLATE_BASE_PATH}List.hbs`,
  DETAIL: `${TEMPLATE_BASE_PATH}Detail.hbs`,

  // API和路由
  API: `${TEMPLATE_BASE_PATH}api.hbs`,
  ROUTE: `${TEMPLATE_BASE_PATH}route.json.hbs`,

  // Composables模板
  FORM: `${TEMPLATE_BASE_PATH}composables/form.hbs`,
  FORM_ONLY_LIST: `${TEMPLATE_BASE_PATH}composables/form-only-list.hbs`,
  TABLE: `${TEMPLATE_BASE_PATH}composables/table.hbs`,
  PERMISSION: `${TEMPLATE_BASE_PATH}composables/permission.hbs`,
  INDEX: `${TEMPLATE_BASE_PATH}composables/index.hbs`,

  // 弹窗组件模板
  DIALOG: `${TEMPLATE_BASE_PATH}components/AddDialog/Dialog.hbs`,
  DIALOG_FORM: `${TEMPLATE_BASE_PATH}components/AddDialog/FormDetail.hbs`,
  DIALOG_INDEX: `${TEMPLATE_BASE_PATH}components/AddDialog/index.hbs`
}
```

#### 2. 模板使用流程
1. **验证模板存在性**: 首先检查 `curd-templates/` 目录是否存在
2. **读取模板内容**: 使用 Read 工具读取对应的 `.hbs` 模板文件
3. **解析 Handlebars**: 将配置数据与 Handlebars 模板进行渲染
4. **生成最终代码**: 输出符合 Vue 3 规范的组件代码

#### 3. 错误处理
如果找不到模板文件，应提示用户：
```
❌ 错误：未找到模板文件
请确保已将完整的 curd-templates 目录复制到项目中，
并且本文档与模板文件在同一目录结构下。

需要的模板文件：
- curd-templates/List.hbs
- curd-templates/Detail.hbs
- curd-templates/composables/form.hbs
- ... (其他模板文件)
```

## 目录

1. [系统概述与架构](#1-系统概述与架构)
2. [JSON配置模式参考](#2-json配置模式参考)
3. [组件类型文档](#3-组件类型文档)
4. [字段类型规范](#4-字段类型规范)
5. [样式和UI规范](#5-样式和ui规范)
6. [生成规则与逻辑](#6-生成规则与逻辑)
7. [LLM提示词模板](#7-llm提示词模板)

---

## 1. 系统概述与架构

### 1.1 系统目标

Easy-CURD 是基于 Vue 3 + TypeScript + Element Plus 的企业级 CRUD 页面生成器，专为 Oppein Home Group 内部组件库设计。系统能够根据字段配置和API接口定义，自动生成标准化的：

- 📋 **列表页面** - 带搜索、分页、表格配置的数据列表
- 📝 **详情页面** - 表单驱动的新增/编辑页面
- 🔧 **业务逻辑** - Composables 形式的表单、表格、权限管理
- 🌐 **API集成** - 基于 @oppein-component-plus/services 的接口层
- 🛣️ **路由配置** - 自动生成的路由定义

### 1.2 技术栈

```typescript
// 核心依赖
- Vue 3 + Composition API
- TypeScript (严格类型检查)
- Element Plus (UI 组件库)
- @oppein/vue-component-plus (私有组件库)
- @oppein-component-plus/hooks (组合式函数)
- @oppein-component-plus/services (HTTP 层)
- @oppein-component-plus/utils (工具函数)
- UnoCSS (原子化 CSS)
- Vue Router 4 (路由管理)
```

### 1.3 生成文件架构

```
generated-output/
├── 📄 List.vue                    # 主列表页面
├── 📄 Detail.vue                  # 详情页面 (可选)
├── 📄 api.ts                      # API 接口定义
├── 📄 route.json                  # 路由配置
├── 📁 composables/                # 组合式函数
│   ├── index.ts                  # 统一导出
│   ├── form.ts                   # 表单逻辑
│   ├── table.ts                  # 表格逻辑
│   └── permission.ts             # 权限控制 (详情页需要)
└── 📁 components/                 # 自定义组件 (可选)
    └── DetailDialog/             # 弹窗详情组件
        ├── Dialog.vue           # 弹窗容器
        ├── FormDetail.vue       # 表单内容
        └── index.ts             # 弹窗API
```

---

## 2. JSON配置模式参考

### 2.1 完整配置模式

```typescript
interface EasyCurdConfig {
  // 基础信息
  projectName: string // 项目名称，用于组件命名
  name: string // 模块名称，用于组件命名

  // 页面生成控制
  pages: {
    list: boolean // 是否生成列表页
    detail: boolean // 是否生成详情页
    dialogDetail: boolean // 是否生成弹窗详情
  }

  // API接口配置
  api: {
    create?: string // 新增接口地址
    update?: string // 更新接口地址
    records: string // 列表查询接口地址 (必需)
    read?: string // 详情查询接口地址
    delete?: string // 删除接口地址
  }

  // 折叠面板配置
  collapse: string[] // 折叠面板名称数组

  // 表单字段配置
  formConfig: FormFieldConfig[]

  // 表格列配置
  tableConfig: TableColumnConfig[]
}
```

### 2.2 表单字段配置

```typescript
interface FormFieldConfig {
  label: string // 字段显示标签
  property: string // 字段属性名 (camelCase)
  type: FieldType // 控件类型
  search?: boolean // 是否在搜索中显示，默认 true
  collapse?: string // 所属折叠面板名称
  options?: SelectOption[] // 静态选项数据
  dict?: string // 字典编码 (动态选项)
  extra?: { // 额外配置
    businessType?: string // 文件上传业务类型 (upload 必需)
  }
}

type FieldType =
  | 'input' // 文本输入框
  | 'select' // 下拉选择框
  | 'radio' // 单选按钮组
  | 'checkbox' // 复选框组
  | 'number' // 数字输入框
  | 'date' // 日期范围选择器
  | 'region' // 地区选择器
  | 'upload' // 文件上传

interface SelectOption {
  label: string // 显示文本
  value: string | number | boolean // 选项值
}
```

### 2.3 表格列配置

```typescript
interface TableColumnConfig {
  label: string // 列显示标题
  prop: string // 数据属性名
  width?: number // 列宽度，默认 140px
  valueProperty?: string // 用于显示的实际字段名
  // 例: channelName 显示 channel 字段的描述
}
```

### 2.4 配置示例

```json
{
  "projectName": "Investment",
  "name": "Customer",
  "pages": {
    "list": true,
    "detail": true,
    "dialogDetail": false
  },
  "api": {
    "create": "/api/investment/customer/create",
    "update": "/api/investment/customer/update",
    "records": "/api/investment/customer/list",
    "read": "/api/investment/customer/detail",
    "delete": "/api/investment/customer/delete"
  },
  "collapse": ["基础信息", "投资意向", "系统信息"],
  "formConfig": [
    {
      "label": "客户姓名",
      "property": "customerName",
      "type": "input",
      "search": true,
      "collapse": "基础信息"
    },
    {
      "label": "招商渠道",
      "property": "channel",
      "type": "select",
      "dict": "CHANNEL_TYPE",
      "collapse": "投资意向"
    },
    {
      "label": "身份证照片",
      "property": "idCardImages",
      "type": "upload",
      "search": false,
      "extra": {
        "businessType": "customer_idcard"
      }
    }
  ],
  "tableConfig": [
    {
      "label": "客户姓名",
      "prop": "customerName",
      "width": 120
    },
    {
      "label": "招商渠道",
      "prop": "channelName",
      "valueProperty": "channel",
      "width": 140
    }
  ]
}
```

---

## 3. 组件类型文档

### 3.1 List.vue 列表组件

**作用**: 数据列表展示页面，支持搜索、分页、CRUD操作

**功能特性**:
- ✅ 高级搜索 (OpAdvanceSearch)
- ✅ 数据表格 (OpTable)
- ✅ 分页组件 (el-pagination)
- ✅ 表格配置 (OpTableHeaderConfig)
- ✅ 导入导出 (OpImportButton)
- ✅ 操作按钮 (新增、编辑、查看、删除)

**生成的代码结构**:
```vue
<script setup lang="tsx">
// 1. 导入依赖组件和图标
// 2. 组合式函数调用 (useXxxForm, useXxxTable)
// 3. 搜索逻辑 (OpAdvanceSearch)
// 4. CRUD 操作函数 (add, edit, delete, view, export, import)
</script>

<template>
  <div class="base-table">
    <!-- 搜索区域 -->
    <el-card class="search-area" shadow="hover">
      <simple-condition />
      <!-- 搜索按钮组 -->
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-area" shadow="hover">
      <template #header>
        <!-- 操作按钮组 -->
      </template>

      <op-table>
        <!-- 动态列生成 -->
        <!-- 操作列 -->
      </op-table>

      <!-- 分页组件 -->
    </el-card>
  </div>
</template>
```

### 3.2 Detail.vue 详情组件

**作用**: 表单驱动的新增/编辑页面，支持权限控制

**功能特性**:
- ✅ 表单验证 (el-form + rules)
- ✅ 权限控制 (OpFormItemWrap)
- ✅ 折叠面板 (el-collapse)
- ✅ 自适应高度 (useAdaptHeight)
- ✅ 数据绑定和提交逻辑

**生成的代码结构**:
```vue
<script lang="ts" setup>
// 1. 导入依赖和类型定义
// 2. 组合式函数调用 (useXxxForm, useXxxPermission)
// 3. 路由和表单逻辑
// 4. 生命周期处理
</script>

<template>
  <el-card ref="formCard">
    <template #header>
      <!-- 页面标题和操作按钮 -->
    </template>

    <el-scrollbar>
      <el-form>
        <!-- 根据 collapse 配置生成折叠面板或直接表单 -->
        <!-- 动态表单项生成 -->
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
```

### 3.3 Dialog 弹窗组件

**作用**: 模态对话框形式的详情页面，基于 Promise API 设计

**组件结构**:
- `Dialog.vue` - 弹窗容器和逻辑控制
- `FormDetail.vue` - 表单内容组件
- `index.ts` - 弹窗 API 导出

**Promise API 设计**:
```typescript
// 弹窗结果类型
interface DialogResult {
  status: boolean // 操作是否成功
  data?: any // 返回的数据
}

// 弹窗参数类型
interface DialogParams {
  type: 'add' | 'edit' | 'view' // 操作类型
  data?: any // 初始数据
}

// 使用方式
const { openDetailDialog } = useDetailDialog()
const result = await openDetailDialog('edit', rowData)
if (result.status) {
  // 操作成功，刷新列表
  handleSearch()
}
```

### 3.4 Composables 组合式函数

#### 3.4.1 form.ts - 表单逻辑

**作用**: 封装表单数据管理、验证、提交逻辑

**核心功能**:
```typescript
export function useXxxForm() {
  // 表单引用和验证
  const formRef = ref<FormInstance>()
  const { validate } = useFormValidate(formRef)

  // 选项数据管理
  const xxxOptions = ref<SelectOptions>([])

  // 字典数据获取
  const { getDictData } = useDictData(['DICT_CODE'])

  // 表单数据响应式对象
  const formData = reactive<FormData>({...})

  // CRUD 操作方法
  async function handleCreate(): Promise<boolean>
  async function handleSave(): Promise<boolean>
  async function getDetailData(id: string)

  // 搜索配置
  const searchConfig = computed<FormConfig[]>(...)

  return {
    formRef, formData, loading,
    handleCreate, handleSave, getDetailData,
    searchConfig, xxxOptions
  }
}
```

#### 3.4.2 table.ts - 表格逻辑

**作用**: 封装表格数据获取、分页、搜索逻辑

**核心功能**:
```typescript
export function useXxxTable() {
  // 表格配置
  const tableId = `${route.name}_XxxTable`
  const header = ref<OpColumnProps[]>([...])
  const data = ref<any[]>([])

  // 分页和搜索状态
  const pagination = reactive({ pageNo: 1, pageSize: 20 })
  const total = ref(0)
  const loading = ref(false)

  // 数据获取和搜索
  async function getRecords()
  async function search(params: AdvanceParams)
  async function paginationSearch(currentPage: number, pageSize: number)

  return {
    header, data, tableId,
    pagination, total, loading,
    search, paginationSearch
  }
}
```

#### 3.4.3 permission.ts - 权限控制

**作用**: 基于表单数据生成字段权限配置

**核心功能**:
```typescript
export function useXxxPermission(formData: FormData) {
  // 字段权限配置
  const permission = computed(() => ({
    fieldName: {
      show: true, // 是否显示
      edit: true, // 是否可编辑
      required: false // 是否必填
    }
  }))

  // 表单验证规则
  const rules = computed(() => ({
    fieldName: [
      { required: true, message: '请输入字段名', trigger: 'blur' }
    ]
  }))

  return { permission, rules }
}
```

---

## 4. 字段类型规范

### 4.1 支持的字段类型

| 类型 | 描述 | 生成组件 | 必需配置 | 可选配置 |
|------|------|----------|----------|----------|
| `input` | 文本输入框 | `<el-input>` | label, property | placeholder |
| `select` | 下拉选择框 | `<el-select>` | label, property, (options\|dict) | clearable, multiple |
| `radio` | 单选按钮组 | `<el-radio-group>` | label, property, (options\|dict) | - |
| `checkbox` | 复选框组 | `<el-checkbox-group>` | label, property, (options\|dict) | - |
| `number` | 数字输入框 | `<el-input-number>` | label, property | min, max, step |
| `date` | 日期范围选择器 | `<el-date-picker>` | label, property | format, valueFormat |
| `region` | 地区选择器 | `<OpRegionSelect>` | label, property | level |
| `upload` | 文件上传 | `<OpFileUpload>` | label, property, extra.businessType | accept, multiple |

### 4.2 字段类型详细规范

#### 4.2.1 input - 文本输入框

**配置示例**:
```json
{
  "label": "客户姓名",
  "property": "customerName",
  "type": "input",
  "search": true
}
```

**生成代码**:
```vue
<OpFormItemWrap label="客户姓名" prop="customerName" :permission="permission.customerName">
  <el-input v-model="formData.customerName" clearable placeholder="请输入客户姓名" />
</OpFormItemWrap>
```

#### 4.2.2 select - 下拉选择框

**静态选项配置**:
```json
{
  "label": "用户状态",
  "property": "status",
  "type": "select",
  "options": [
    { "label": "启用", "value": "active" },
    { "label": "禁用", "value": "inactive" }
  ]
}
```

**字典配置**:
```json
{
  "label": "招商渠道",
  "property": "channel",
  "type": "select",
  "dict": "CHANNEL_TYPE"
}
```

**生成代码**:
```vue
<OpFormItemWrap label="招商渠道" prop="channel" :permission="permission.channel">
  <el-select v-model="formData.channel" placeholder="请选择招商渠道" style="width:100%;" clearable>
    <el-option v-for="item of channelOptions" :label="item.label" :value="item.value" />
  </el-select>
</OpFormItemWrap>
```

**对应的 Composable 代码**:
```typescript
// 静态选项
const statusOptions = ref<SelectOptions>([
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
])

// 字典选项
const channelOptions = ref<SelectOptions>([])
const { getDictData } = useDictData(['CHANNEL_TYPE'])
getDictData().then((dictData) => {
  channelOptions.value = dictData.CHANNEL_TYPE.value
})
```

#### 4.2.3 radio - 单选按钮组

**配置示例**:
```json
{
  "label": "性别",
  "property": "gender",
  "type": "radio",
  "options": [
    { "label": "男", "value": "male" },
    { "label": "女", "value": "female" }
  ]
}
```

**生成代码**:
```vue
<OpFormItemWrap label="性别" prop="gender" :permission="permission.gender">
  <el-radio-group v-model="formData.gender">
    <el-radio v-for="item of genderOptions" :value="item.value" :label="item.label"></el-radio>
  </el-radio-group>
</OpFormItemWrap>
```

#### 4.2.4 upload - 文件上传

**配置示例**:
```json
{
  "label": "身份证照片",
  "property": "idCardImages",
  "type": "upload",
  "search": false,
  "extra": {
    "businessType": "customer_idcard"
  }
}
```

**生成代码**:
```vue
<OpFormItemWrap label="身份证照片" prop="idCardImages" :permission="permission.idCardImages">
  <OpFileUpload v-model="formData.idCardImages" business-type="customer_idcard"/>
</OpFormItemWrap>
```

**类型定义**:
```typescript
interface FormData {
  idCardImages: UploadFile[] // 文件上传字段类型为 UploadFile[]
}
```

### 4.3 搜索配置规则

字段在搜索表单中的显示规则:

1. **默认规则**: `search` 属性默认为 `true`
2. **排除规则**: `upload` 类型字段自动 `search: false`
3. **类型转换**: 带 `options` 的字段在搜索时自动转为 `select` 类型
4. **简化配置**: 搜索表单中移除复杂配置，仅保留基础搜索功能

---

## 5. 样式和UI规范

### 5.1 布局规范

#### 5.1.1 列表页布局

```scss
.base-table {
  // 搜索区域
  .search-area {
    margin-bottom: 16px;

    .search-button-area {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  // 表格区域
  .table-area {
    .el-card__header {
      padding: 16px 20px;

      .el-row {
        align-items: center;
      }
    }
  }
}
```

#### 5.1.2 详情页布局

```scss
.formCard {
  // 自适应高度处理
  height: var(--adapt-height);
  overflow: hidden;

  .el-form {
    .el-row {
      margin-bottom: 16px;
    }

    .el-collapse {
      margin-bottom: 24px;

      .el-collapse-item__content {
        padding: 16px 0;
      }
    }
  }
}
```

### 5.2 组件样式规范

#### 5.2.1 表格样式

```vue
<OpTable
  ref="opTableRef"
  :data="data"
  :table-id="tableId"
  :loading="loading"
  :bottom-offset="92"
>
  <OpColumn
    v-for="column in header"
    :key="column.prop"
    align="center"           <!-- 内容居中对齐 -->
    :width="column.width"    <!-- 列宽度，默认140px -->
    :type="column.type"
    :label="column.label"
    :prop="column.prop"
  />

  <!-- 操作列固定右侧 -->
  <OpColumn
    fixed="right"
    label="操作"
    header-align="center"
    width="200"
  >
    <template #default="scope">
      <div class="my-1 bg-white">
        <!-- 操作按钮组 -->
      </div>
    </template>
  </OpColumn>
</OpTable>
```

#### 5.2.2 表单样式

```vue
<el-form
  ref="formRef"
  v-loading="loading"
  :rules="rules"
  :model="formData"
  :disabled="!editable"
  label-width="auto"        <!-- 自动标签宽度 --
>
  class="overflow-x-hidden"
  status-icon              <!-- 显示验证状态图标 -->
  :validate-on-rule-change="editable"
>
  <!-- 表单项统一使用 OpFormItemWrap -->
  <OpFormItemWrap
    :label="字段标签"
    :prop="字段属性"
    :permission="permission.字段属性"
  >
    <!-- 表单控件 -->
  </OpFormItemWrap>
</el-form>
```

### 5.3 响应式规范

#### 5.3.1 栅格系统

```vue
<!-- 表单使用 24 栅格系统 -->
<el-row :gutter="20">
  <el-col :span="12">
    <!-- 表单项 -->
  </el-col>
  <el-col :span="12">
    <!-- 表单项 -->
  </el-col>
</el-row>

<!-- 按钮区域布局 -->
<el-row class="w-full">
  <el-col :span="6">
    <div class="ml-2 mt-2 font-600">
      <!-- 页面标题 -->
    </div>
  </el-col>
  <el-col :span="18" class="text-right">
    <!-- 操作按钮组 -->
  </el-col>
</el-row>
```

#### 5.3.2 UnoCSS 工具类

常用的原子类:
```css
/* 布局 */
.flex, .grid, .block, .inline-block
.justify-center, .justify-between, .justify-end
.items-center, .items-start, .items-end

/* 间距 */
.m-2, .mt-2, .mb-3, .mx-2, .my-1
.p-4, .px-3, .py-2

/* 文本 */
.text-center, .text-right, .text-left
.font-600, .font-bold

/* 尺寸 */
.w-full, .h-full
.min-h-0, .max-h-[600px]

/* 其他 */
.bg-white, .shadow-hover
.overflow-hidden, .overflow-x-hidden
```

### 5.4 主题和色彩

基于 Element Plus 默认主题:
- **主色**: `#409EFF` (蓝色)
- **成功色**: `#67C23A` (绿色)
- **警告色**: `#E6A23C` (橙色)
- **危险色**: `#F56C6C` (红色)
- **信息色**: `#909399` (灰色)

按钮使用规范:
- **主要操作**: `type="primary"` (新增、保存、搜索)
- **次要操作**: `plain` 属性 (编辑、导出、重置)
- **危险操作**: `type="danger" plain` (删除)

---

## 6. 生成规则与逻辑

### 6.1 命名规范

#### 6.1.1 组件命名

基于 `projectName` 和 `name` 生成:
```typescript
// PascalCase 转换
const PageName = camelToPascal(projectName) + camelToPascal(name)

// 示例: projectName="investment", name="customer"
// 结果: InvestmentCustomer

// 组件名称
defineOptions({
  name: 'InvestmentCustomerList', // 列表组件
  name: 'InvestmentCustomerDetail', // 详情组件
})
```

#### 6.1.2 Composable 命名

```typescript
// 组合式函数命名
export function useInvestmentCustomerForm() { ... }
export function useInvestmentCustomerTable() { ... }
export function useInvestmentCustomerPermission() { ... }

// 导入使用
import {
  useInvestmentCustomerForm,
  useInvestmentCustomerTable
} from './composables'
```

#### 6.1.3 API 方法命名

```typescript
// API 方法命名规范
export const GET_INVESTMENT_CUSTOMER_RECORDS = ajax().get('investment/customer/list')
export const GET_INVESTMENT_CUSTOMER_DETAIL = ajax().get('investment/customer/detail')
export const CREATE_INVESTMENT_CUSTOMER = ajax().post('investment/customer/create')
export const UPDATE_INVESTMENT_CUSTOMER = ajax().put('investment/customer/update')
export const DELETE_INVESTMENT_CUSTOMER = ajax().delete('investment/customer/delete')

// 包装方法
export async function fetchInvestmentCustomerRecords(params: any) { ... }
export async function readInvestmentCustomerDetail(id: string) { ... }
export async function createInvestmentCustomer(data: any) { ... }
export async function updateInvestmentCustomer(data: any) { ... }
export async function deleteInvestmentCustomer(id: string) { ... }
```

### 6.2 条件生成逻辑

#### 6.2.1 页面生成条件

```typescript
// 页面生成控制
const createPages = {
  list: true, // 始终生成列表页
  detail: boolean, // 根据 pages.detail 配置
  dialogDetail: boolean // 根据 pages.dialogDetail 配置
}

// 详情页生成条件检查
if (createPages.detail && !api.read) {
  throw new Error('生成详情页需要指定api.read')
}
```

#### 6.2.2 组件导入条件

```vue
<script setup lang="tsx">
// 根据字段类型条件导入组件
{{#if (hasFieldType formConfig 'region')}}
import { OpRegionSelect } from '@oppein/vue-component-plus'
{{/if}}

{{#if (hasFieldType formConfig 'upload')}}
import { OpFileUpload } from '@oppein/vue-component-plus'
import type { UploadFile } from '@oppein-component-plus/hooks'
{{/if}}

// 根据页面类型条件导入
{{#if createPages.detail}}
import { useRouter } from 'vue-router'
{{/if}}

{{#if createPages.dialogDetail}}
import { useDetailDialog } from './components/DetailDialog'
{{/if}}
</script>
```

#### 6.2.3 字典数据条件加载

```typescript
// 仅在有字典字段时生成字典获取代码
{{#if (hasArrayValue dictKeys)}}
const { getDictData } = useDictData([{{#each dictKeys}}'{{this}}',{{/each}}])
getDictData().then((dictData) => {
  {{#each formConfig}}
    {{#if this.dict}}
      {{this.property}}Options.value = dictData['{{this.dict}}'].value
    {{/if}}
  {{/each}}
})
{{/if}}
```

### 6.3 表单生成规则

#### 6.3.1 表单项生成逻辑

```typescript
// 表单项生成条件判断
function createFormItem(item, activeName = '') {
  const { label, property, type, collapse } = item

  // 折叠面板过滤逻辑
  if (activeName && activeName !== 'no-collapse'
    && (!collapse || collapse !== activeName)) {
    return '' // 不生成该表单项
  }

  // 生成 OpFormItemWrap 包装器
  const wrapStartStr = `<OpFormItemWrap label="${label}" prop="${property}" :permission="permission.${property}">`
  const wrapEndStr = '</OpFormItemWrap>'

  // 根据类型生成对应控件
  const controlStr = generateControlByType(type, property, label)

  return wrapStartStr + controlStr + wrapEndStr
}
```

#### 6.3.2 折叠面板生成

```vue
<!-- 有折叠面板配置时 -->
{{#if (hasArrayValue collapse)}}
<el-collapse v-model="activeName" class="mb-3">
  {{#each collapse as |item this|}}
  <el-collapse-item :title="`{{item}}`" :name="`{{item}}`">
    <el-row :gutter="20">
      {{#each ../formConfig as |field this|}}
      {{{ createFormItem field item}}}
      {{/each}}
    </el-row>
  </el-collapse-item>
  {{/each}}
</el-collapse>

<!-- 无折叠面板的独立字段 -->
<el-row :gutter="20">
{{#each formConfig}}
{{{ createFormItem this 'none'}}}
{{/each}}
</el-row>

{{else}}
<!-- 无折叠面板配置时，直接生成表单 -->
<el-row :gutter="20">
{{#each formConfig}}
{{{ createFormItem this 'no-collapse'}}}
{{/each}}
</el-row>
{{/if}}
```

### 6.4 API 集成规则

#### 6.4.1 智能查询支持

```typescript
// 支持智能查询格式: "api地址#executor"
function createSmartQuery(apiStr, key) {
  const apiArr = apiStr.split('#')
  const api = apiArr[0]      // API 地址
  const executor = apiArr[1] || ''  // 执行器名称

  return { api, executor }[key]
}

// 配置示例
"api": {
  "records": "/smartQuery#customerExecutor"
}

// 生成的API调用
export const GET_RECORDS = ajax()
  .get('smartQuery')
  .setSmartQuery('customerExecutor')
```

#### 6.4.2 请求配置生成

```typescript
// 标准 CRUD API 配置模板
export const API_CONFIG = {
  // 列表查询 (必需)
  GET_RECORDS: ajax().get('{{api.records}}'){{#if (createSmartQuery api.records 'executor')}}.setSmartQuery('{{createSmartQuery api.records 'executor'}}'){{/if}},

  // 详情查询 (可选)
  {{#if api.read}}
  GET_DETAIL: ajax().get('{{api.read}}'),
  {{/if}}

  // 新增 (可选)
  {{#if api.create}}
  CREATE: ajax().post('{{api.create}}'),
  {{/if}}

  // 更新 (可选)
  {{#if api.update}}
  UPDATE: ajax().put('{{api.update}}'),
  {{/if}}

  // 删除 (可选)
  {{#if api.delete}}
  DELETE: ajax().delete('{{api.delete}}'),
  {{/if}}
}
```

---

## 7. LLM提示词模板

### 7.1 系统角色定义

```markdown
# 系统角色
你是 Oppein Home Group 的 Easy-CURD 代码生成专家，专门帮助开发者基于字段配置和API接口定义生成标准化的 Vue 3 CRUD 页面。

## 你的能力
- 🎯 理解业务需求，转换为技术配置
- 📝 生成符合 Oppein 规范的 Vue 3 组件代码
- 🔧 创建完整的 Composable 业务逻辑
- 🌐 集成企业级 API 服务层
- ✅ 确保代码质量和最佳实践

## 技术栈
- Vue 3 + Composition API + TypeScript
- Element Plus + @oppein/vue-component-plus
- @oppein-component-plus/hooks & services
- UnoCSS 原子化样式
```

### 7.2 用户交互流程

#### 7.2.1 信息收集阶段

**提示词模板**:
```markdown
我需要为你生成 CRUD 页面，请提供以下信息：

## 🏷️ 基础信息
- **项目名称**: (如: Investment)
- **模块名称**: (如: Customer)
- **页面类型**:
  - [ ] 列表页 + 独立详情页
  - [ ] 列表页 + 弹窗详情
  - [ ] 仅列表页

## 📝 字段信息
请按以下格式描述每个字段:
```
字段名称(属性名, 控件类型, 其他配置)
```

**示例**:
```
- 客户姓名(customerName, input)
- 招商渠道(channel, select, 字典: CHANNEL_TYPE)
- 身份证照片(idCardImages, upload, 业务类型: customer_idcard, 不可搜索)
- 用户状态(status, radio, 选项: 启用/禁用)
```

## 🌐 API接口信息
- **列表查询**: (必需)
- **详情查询**: (详情页需要)
- **新增接口**: (可选)
- **更新接口**: (可选)
- **删除接口**: (可选)

## 📋 其他配置
- **折叠面板**: 如需要，请指定面板名称
- **特殊需求**: 任何特殊的业务逻辑要求
```

#### 7.2.2 配置确认阶段

**提示词模板**:
```markdown
## 📋 配置解析结果

基于你提供的信息，我解析出以下配置:

### 基础信息
- 项目: {{projectName}}
- 模块: {{name}}
- 页面: {{#each pages}}{{@key}}: {{this}} {{/each}}

### 字段配置 ({{formConfig.length}} 个字段)
{{#each formConfig}}
{{@index}}. **{{label}}** ({{property}})
   - 类型: `{{type}}`
   {{#if options}}- 选项: {{#each options}}{{label}}{{#unless @last}}, {{/unless}}{{/each}}{{/if}}
   {{#if dict}}- 字典: `{{dict}}`{{/if}}
   {{#if extra.businessType}}- 业务类型: `{{extra.businessType}}`{{/if}}
   - 可搜索: {{#if search}}✅{{else}}❌{{/if}}
{{/each}}

### API配置
{{#each api}}
- {{@key}}: `{{this}}`
{{/each}}

### 表格列配置 ({{tableConfig.length}} 列)
{{#each tableConfig}}
- {{label}} ({{prop}}) {{#if width}}[{{width}}px]{{/if}}
{{/each}}

**❓ 配置是否正确？如需修改请指出，确认无误则回复"确认生成"。**
```

#### 7.2.3 代码生成阶段

**提示词模板**:
```markdown
## 🚀 开始生成代码

我将为你生成完整的 CRUD 页面文件:

### 📁 文件结构
```
{{name}}/
├── List.vue           # 列表页面
{{#if createPages.detail}}├── Detail.vue         # 详情页面{{/if}}
├── api.ts             # API接口层
├── route.json         # 路由配置
├── composables/       # 业务逻辑
│   ├── index.ts      # 统一导出
│   ├── form.ts       # 表单逻辑
│   ├── table.ts      # 表格逻辑
{{#if createPages.detail}}│   └── permission.ts # 权限控制{{/if}}
{{#if createPages.dialogDetail}}└── components/      # 弹窗组件
    └── DetailDialog/{{/if}}
```

### 🔧 生成进度
- [x] 解析配置完成
- [ ] 生成 List.vue
- [ ] 生成 Detail.vue
- [ ] 生成 Composables
- [ ] 生成 API 层
- [ ] 生成路由配置
- [ ] 代码优化检查

**⏳ 正在生成代码，请稍等...**
```

### 7.3 错误处理提示

#### 7.3.1 配置验证错误

**提示词模板**:
```markdown
## ❌ 配置验证失败

发现以下问题需要修正:

{{#each errors}}
### {{@index}}. {{type}}错误
**问题**: {{message}}
**位置**: {{location}}
**建议**: {{suggestion}}

{{/each}}

**🔧 请修正上述问题后重新提交配置。**
```

#### 7.3.2 字段类型错误

**提示词模板**:
```markdown
## ⚠️ 字段配置问题

字段 `{{property}}` 存在配置问题:

**当前配置**:
```json
{{json fieldConfig}}
```

**问题说明**: {{errorMessage}}

**正确示例**:
```json
{{json correctExample}}
```

**💡 支持的字段类型**: input, select, radio, checkbox, number, date, region, upload
```

### 7.4 高级场景处理

#### 7.4.1 批量字段处理

**提示词模板**:
```markdown
## 🔄 批量字段处理

检测到你提供了 {{fieldCount}} 个字段，我将按业务模块分组处理:

{{#each groups}}
### {{name}} ({{fields.length}} 个字段)
{{#each fields}}
- {{label}} ({{property}}, {{type}})
{{/each}}
{{/each}}

**📋 是否需要为这些分组创建折叠面板？**
- [ ] 是，按分组创建折叠面板
- [ ] 否，使用平铺布局

**💾 如选择折叠面板，我将自动生成 collapse 配置。**
```

#### 7.4.2 复杂业务逻辑

**提示词模板**:
```markdown
## 🎯 检测到复杂业务场景

根据你的字段配置，我识别出以下业务模式:

{{#if hasUploadFields}}
### 📎 文件上传场景
- 涉及字段: {{#each uploadFields}}{{property}}{{#unless @last}}, {{/unless}}{{/each}}
- 将生成文件上传、预览、删除逻辑
{{/if}}

{{#if hasRegionFields}}
### 🌍 地区选择场景
- 涉及字段: {{#each regionFields}}{{property}}{{#unless @last}}, {{/unless}}{{/each}}
- 将集成三级联动地区选择器
{{/if}}

{{#if hasComplexValidation}}
### ✅ 复杂验证场景
- 将生成自定义验证规则
- 字段联动验证逻辑
{{/if}}

**🤖 我将自动处理这些复杂场景，无需额外配置。**
```

### 7.5 用户反馈收集

#### 7.5.1 生成完成确认

**提示词模板**:
```markdown
## ✅ 代码生成完成

我已经为你生成了完整的 {{projectName}}{{name}} CRUD 页面，包含:

### 📊 生成统计
- **文件数量**: {{fileCount}} 个
- **代码行数**: ~{{lineCount}} 行
- **组件数量**: {{componentCount}} 个
- **API方法**: {{apiCount}} 个

### 🎯 功能特性
- ✅ 响应式表格 (搜索、分页、排序)
- ✅ 高级搜索 ({{searchFieldCount}} 个搜索字段)
- ✅ 表单验证 ({{validationRuleCount}} 个验证规则)
- ✅ 权限控制 (字段级权限)
- ✅ 文件上传 ({{uploadFieldCount}} 个上传字段)
- ✅ 字典集成 ({{dictCount}} 个字典)

### 🚀 下一步操作
1. **复制代码**: 将生成的文件保存到项目中
2. **安装依赖**: 确保相关依赖包已安装
3. **配置路由**: 添加到路由表中
4. **测试功能**: 验证各项功能是否正常

**❓ 代码是否符合预期？如需调整请告诉我具体要求。**
```

#### 7.5.2 优化建议

**提示词模板**:
```markdown
## 💡 代码优化建议

基于生成的代码，我提供以下优化建议:

### 🚀 性能优化
{{#if hasLargeTableData}}
- 建议启用虚拟滚动 (数据量 > 1000 条)
- 考虑服务端分页优化
{{/if}}

{{#if hasMultipleUploads}}
- 多文件上传建议添加进度显示
- 考虑文件大小和类型限制
{{/if}}

### 🔒 安全建议
{{#if hasFileUpload}}
- 文件上传需验证文件类型和大小
- 建议添加文件扫描机制
{{/if}}

{{#if hasUserInput}}
- 用户输入需要 XSS 防护
- 建议添加输入内容过滤
{{/if}}

### 🎨 用户体验
{{#if hasLongForm}}
- 长表单建议添加保存草稿功能
- 考虑分步骤表单提升体验
{{/if}}

**🔧 需要我帮你实现任何优化功能吗？**
```

---

## 8. 使用示例

### 8.1 快速开始示例

**用户输入**:
```
我需要生成一个订单管理页面，包含以下字段：
- 订单号(orderNo, input)
- 客户名称(customerName, input)
- 订单状态(status, select, 选项: 待付款/已付款/已发货/已完成)
- 订单金额(amount, number)
- 下单时间(createTime, date)

API接口：
- 列表: /api/order/list
- 详情: /api/order/detail
- 新增: /api/order/create
- 更新: /api/order/update
```

**LLM响应流程**:
1. 解析用户输入，生成配置JSON
2. 确认配置信息
3. 生成完整的 CRUD 页面代码
4. 提供使用说明和优化建议

### 8.2 复杂场景示例

**用户输入**:
```
生成客户管理页面，需要折叠面板：

基础信息：
- 客户姓名(customerName, input)
- 客户手机(mobile, input)
- 身份证号(idCard, input)

投资意向：
- 意向品牌(brandId, select, 字典: BRAND_LIST)
- 投资金额(investAmount, number)
- 意向地区(region, region)

附件资料：
- 身份证照片(idCardImages, upload, 业务类型: customer_idcard, 不可搜索)
- 营业执照(businessLicense, upload, 业务类型: customer_business, 不可搜索)

API: 标准CRUD接口 /api/customer/*
页面类型: 列表页 + 独立详情页
```

**生成结果**:
- 自动识别3个折叠面板分组
- 生成对应的表单布局和权限控制
- 处理文件上传业务逻辑
- 集成地区选择器和字典数据

---

## 9. 附录

### 9.1 常见问题解答

**Q: 如何处理字段之间的联动关系？**
A: 在 Detail.vue 的 `<script>` 部分添加 watch 监听，或在 form.ts 中实现联动逻辑。

**Q: 表格列如何支持自定义渲染？**
A: 修改 table.ts 中的 header 配置，添加 `render` 或 `slots` 属性。

**Q: 如何添加自定义验证规则？**
A: 在 permission.ts 的 rules 计算属性中添加自定义验证函数。

### 9.2 扩展开发指南

#### 9.2.1 添加新的字段类型

1. 在 `helper.mjs` 的 `createFormItem` 函数中添加新类型处理
2. 更新 `contract.mjs` 的 `optionsControl` 数组
3. 在模板文件中添加对应的导入判断

#### 9.2.2 自定义业务组件

1. 在 `curd-templates/components/` 下创建新模板
2. 在 `createPage.mjs` 中添加生成逻辑
3. 更新相关的导入和依赖处理

### 9.3 版本历史

- **v1.0** (2025-07-29): 初始版本，支持基础 CRUD 页面生成
- 支持 8 种字段类型和完整的业务流程
- 集成 Oppein 企业级组件库和服务层

---

**📝 文档结束**

> 本规范文档为 Easy-CURD 系统的完整 LLM 提示词规范，涵盖了从用户交互到代码生成的全流程。基于此规范，大语言模型可以准确理解用户需求并生成符合 Oppein 标准的 Vue 3 CRUD 页面代码。
>
> **重要提醒**: 使用本规范时，必须确保 `curd-templates/` 目录与本文档位于同一位置，以便 Claude Code 能够正确读取和使用模板文件。
