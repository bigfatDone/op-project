# @oppein-component-plus/hooks

## 0.0.17

### Patch Changes

- feat: [easy-curd] 修复有Collapse时，重复生成字段的问题
  feat: [vue-component-plus]增加op-uc-all-selector
  feat: [vue-component-plus]增加op-user-selector
  feat: [vue-component-plus]增加op-shop-selector
  feat: [vue-component-plus]增加op-market-selector
- Updated dependencies
  - @oppein-component-plus/services@0.0.11
  - @oppein-component-plus/utils@0.0.11

## 0.0.16

### Patch Changes

- Updated dependencies
  - @oppein-component-plus/utils@0.0.10
  - @oppein-component-plus/services@0.0.10

## 0.0.15

### Patch Changes

- feat: [vue-component-plus] 简单查询放开到8个限制
  feat: [vue-component-plus] 修复FormItem自动获取的报错
  feat: [vue-component-plus] 兼容commit节点
  feat:[vue-component-plus] 优化uploadLost增加uploadListStr的双向绑定

## 0.0.14

### Patch Changes

- feat: [vue-component-plus] 完成搜索组件对时间类型的支持
  feat: [vue-component-plus] Column支持数据库date类型的展示
  feat: [vue-component-plus] OpAdvanceSearch增加currentActiveCondition变量
  feat: [vue-component-plus] 完成mutipleInput的样式优化
  feat: [vue-component-plus] opAdvanceSearch增加level配置，支持region定制层级
  feat: [hooks] 增加useUcPermission和useUserInfo
  feat: [services] 增加axios-cache
  feat: [hooks] 完成use-uc-permission和use-user-info的优化
  feat:[hooks] 完成op-form-item-wrap的多层级permission封装
  feat:[services] 增加字典值接口缓存
- Updated dependencies
  - @oppein-component-plus/services@0.0.9
  - @oppein-component-plus/utils@0.0.9

## 0.0.13

### Patch Changes

- feat: 增加useFormItemText

## 0.0.12

### Patch Changes

- Updated dependencies
  - @oppein-component-plus/services@0.0.8
  - @oppein-component-plus/utils@0.0.8

## 0.0.11

### Patch Changes

- feat:[utils]增加updateObject方法
  feat: [easy-curd] 限制生成详情页需要api.read, 生成SearchConfig时，radio和checkbox换成select
  feat: [easy-curd] formConfig过滤Name相关的字段
  feat: [easy-curd] tableConfig增加valueProperty字段，用于表示生成的Name枚举翻译所对应的DO字段
- Updated dependencies
  - @oppein-component-plus/utils@0.0.7
  - @oppein-component-plus/services@0.0.7

## 0.0.10

### Patch Changes

- feat:[vue-component-plus] FormItem增加radio和checkbox支持
  feat: [easy-curd] 增加radio和checkbox的生成
  refactor: [vue-component-plus]优化Form表单项组件的生成逻辑
  对Form表单项组件的生成逻辑进行了优化，修复了一些潜在的问题，并提升了代码的可读性和可维护性。
  feat: [easy-curd] 增加radio和checkbox的控件判断
  feat: [vue-component-plus] op-form-item-wrap增加tips配置，支持生成简单的tooltip

## 0.0.9

### Patch Changes

- feat: [vue-component-plus] Upload组件增加默认最大20m
  feat: [hook] 增加useFormValidate方法
  feat: [easy-curd] 封装use-form-validate, 自动采集所有校验失败的字段，并且提供滚动到第一个校验失败字段的功能或者弹窗提醒校验失败的字段
  feat: [easy-curd] 增加collapse配置

## 0.0.8

### Patch Changes

- feat: [hooks] 增加useTableSelection
  feat: [vue-component-plus] OpFormItem的disable响应保留当前字段是n的情况

## 0.0.7

### Patch Changes

- fix: [server]修复server丢失baseURL的问题
  feat: [easy-curd]formConfig修改成searchConfig
  feat: [hooks]use-base-form增加权限合并方法createRules
  feat: [vue-component-plus] 对外暴露selectOptions类型
- Updated dependencies
  - @oppein-component-plus/services@0.0.6
  - @oppein-component-plus/utils@0.0.6

## 0.0.6

### Patch Changes

- Updated dependencies
  - @oppein-component-plus/services@0.0.5
  - @oppein-component-plus/utils@0.0.5

## 0.0.5

### Patch Changes

- feat: changeset初始化版本升级
- Updated dependencies
  - @oppein-component-plus/services@0.0.4
  - @oppein-component-plus/utils@0.0.4
