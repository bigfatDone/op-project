---
title: useExternalUser
autoSort: 90
autoGroup-2: hooks
---

### useExternalUser

外部账号登录和校验合法方法

::: tip
在项目中通过以下方式引入

```javascript
import { HookFunction } from "@oppein/oppein-component" 
const { useExternalUser, removeOuterToken, hasOuterToken, getOuterToken } = HookFunction
```

:::

#### demo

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

#### 用法

### useExternalUser

#### 入参
| 参数 | 说明 | 类型 | 默认值 |
| :--- | :---: | :------: | :------: |
| userKey | 缓存用户信息的sessionStorage key | String | 'currentUser' |

#### 返回
| 返回变量 | 说明 | 类型 |
| :--- | :---: | :------: |
| isSend | 是否发送验证码 | Boolean |
| count | 验证码倒计时 | Number |
| sendCode | 发送验证码 | Function |
| login | 登录逻辑 | Function |
| checkStatus | 校验当前用户是否合法 | Function |

### removeOuterToken
清空外部用户token

### getOuterToken 
获取外部用户token，存在6小时缓存，超过缓存时间自动销毁

### hasOuterToken
判断当前环境是否有外部token