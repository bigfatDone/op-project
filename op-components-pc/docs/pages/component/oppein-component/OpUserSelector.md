---
title: OA人员选择组件
autoSort: 91
autoGroup-2: UC业务组件
---

### OpUserSelector OA人员选择组件

> 组件支持移动版本样式，内部根据`document.body.width`判断，非计算属性响应式，需刷新，如改变窗口。

:::warning
此组件支持`config` 属性配置，支持使用修饰符`v-model` 对象数据，需要结合`el-form` 组件来使用，必须启用`v-form`指令，
作用为了暂存绑定对象数据，否则复发正常使用。
:::

#### 多人选择用法

:::demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="人员：" label-width="120px">
      <op-user-selector
        v-model="user.name"
        :append-to-body="true"
        checked-status-key="id"
        :config="{ id: 'user.id', account: 'user.account', orgNo: 'user.orgNo', orgType: 'user.orgType' }"
        @onConfirm="onConfirm"
      />
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  data() {
    return {
      user: {
        name: '',
        id: '',
        account: '',
        orgNo: '',
        orgType: '',
        list: []
      },
    };
  },
  methods: {
    onConfirm(users) {
      console.log(users)
    }
  }
};
</script>
```

:::

#### 单人选择用法

**single 默认是：false，支持多人选操作**

:::demo

```vue
<template>
  <el-form v-form>
    <el-form-item label="人员：" label-width="120px">
      <op-user-selector
        v-model="user.name"
        :append-to-body="true"
        checked-status-key="id"
        single
        :config="{ id: 'user.id', account: 'user.account', orgNo: 'user.orgNo', orgType: 'user.orgType' }"
        @onConfirm="onConfirm"
      />
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  data() {
    return {
      user: {
        name: '',
        id: '',
        account: '',
        orgNo: '',
        orgType: '',
        list: []
      },
    };
  },
  methods: {
    onConfirm(users) {
      console.log(users)
    }
  }
};
</script>
```

:::

### Attributes

| name   | 说明                             | 类型              | 可选 | 默认值 |
|--------|--------------------------------|-----------------|---|---|
| value/v-model | 输入框绑定                          | srting / number | — | |
| append-to-body | 对应el-dialog组件的append-to-body属性 | boolean         | — | |
| leave | 当搜索不出数据时，是否提示可以查询离职人员 | boolean     | false/true | false |
| config | 绑定对象自定义属性名称，使用参考示例代码           | object          | — | |
| checked-status-key | 记住分页选中标识，一般为列表关键id             | string          | — ||

### Events

| name | 说明                                                               | 回调参数 |
|------|------------------------------------------------------------------|------|
| onConfirm | 弹窗确认关闭按钮点击时回调，如需要返回全量选中数据则监听次回调，如仅需要简约信息，结合v-model和config双向绑定即可。 | 仅有一个参数，选择的用户列表 |
