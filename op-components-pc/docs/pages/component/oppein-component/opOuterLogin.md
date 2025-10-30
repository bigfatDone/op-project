---
title: 外部用户登录组件
autoSort: 90
autoGroup-1: UC业务组件
---

### OpOuterLogin 外部用户登录组件

#### 基础使用

this.$outerLogin会自行判断是否有缓存外部token，如果有缓存外部token，则直接返回token；如没有则弹窗进行手机验证码登录

外部token目前缓存6小时，6小时后会自动销毁

调用方法登录成功后会返回以下数据结构, 拿到token后根据业务再运行其他业务逻辑

```javascript
this.$outerLogin().then(res => {
  console.log(res)
})


{
  status: true,
  token: 'xxxxxxxxxxxxxx'
}
```

::: demo

```vue
<template>
  <div>
    <div>token: {{currentToken}}</div>
    <el-button @click="handleLogin">登录</el-button>
    <el-button @click="handleGetToken">获取token</el-button>
    <el-button @click="handleRemoveToken">清除token</el-button>
  </div>
</template>
<script>
import HookFunction from "../../../../packages/oppein-component/lib/es/hook-function/index.js"
import { defineComponent, ref, computed } from "vue-demi"
import { OuterLoginFunc } from "../../../../packages/oppein-component/lib/es/op-outer-login"
const { useExternalUser, removeOuterToken, hasOuterToken, getOuterToken } = HookFunction
export default defineComponent({
  setup() {
    const { isSend, count, sendCode, login, checkStatus } = useExternalUser() 
    const currentToken = ref('')
    function handleGetToken() {
      const token = getOuterToken()
      currentToken.value = token
    }
    function handleLogin() {
      OuterLoginFunc().then(res => {
        console.log(res)
      })
    }
    function handleRemoveToken() {
      currentToken.value = ''
      removeOuterToken()
    }
    return {
      handleGetToken,
      handleLogin,
      hasOuterToken,
      currentToken,
      handleRemoveToken
    }
  }
})
</script>
```

:::

### 全局方法

Vue.prototype 添加了全局方法$outerLogin。因此在 vue instance 中可以采用本页面中的方式调用 MapSelect

### 单独引用

```javascript
import { OuterLoginFunc } from "@oppein/oppein-component/lib/es/op-map-select"
```

此时调用方法为 OuterLoginFunc(options).then()
