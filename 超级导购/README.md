# 导购工具小程序

导购工具小程序，简化易用版的MTDS系统小程序

## 开发工具

使用 __VSCode[(官网)](https://code.visualstudio.com)__ 开发

## 准备开发

### 开发环境

#### NodeJs [(官网)](https://nodejs.org)
>
> __NodeJs__ 是 __JavaScript__ 的运行环境，即可以服务于前端，也可以服务于后端，__使用版本__ __v12.22.12__

### 依赖安装

```sh
yarn install
```

### 开发编译及打包编译

#### 小程序

```sh
# 本地开发
# uat
yarn dev-mp:uat
# 生产
yarn dev-mp:pro

# 打包
# uat
yarn build-mp:uat
# 生产
yarn build-mp:pro
```

#### H5

```sh
# 本地开发
# uat
yarn dev:uat
# 生产
yarn dev:pro

# 打包
# uat
yarn build:uat
# 生产
yarn build
```

## 相关引用及参考

- [代码仓库](https://gitlab.oppein.com/Front-End-Team-MIMD/sale-tool-frontend)
- [文档路径](http://projectorderuat.oppein.com/pages/salesTool/)
- [原型地址](https://lanhuapp.com/url/Qc3gb) 密码: J2HT 产品: 冯斌
- [vuecli配置相关](https://cli.vuejs.org/config/).
- [uni-app](https://uniapp.dcloud.io/)
- [uview-1.x](https://v1.uviewui.com/components/intro.html)
- [Markdown基本语法](https://www.jianshu.com/p/191d1e21f7ed/)
- [iconfont.cn](https://www.iconfont.cn/) - 帮助 - 代码应用
- [CSS如何使用BEM命名规范](https://www.yisu.com/zixun/400045.html)
- [Web标准颜色 System.Drawing.Color](http://www.fynas.com/system-drawing-color)

## 代码相关

### 目录结构

```text
.
├── .browserslistrc
├── .editorconfig
├── .env.pro
├── .env.sit
├── .env.uat
├── .env.ver
├── .eslintrc.js
├── .gitignore
├── .npmrc
├── .prettierignore
├── .prettierrc.js
├── .yarnrc
├── README.md
├── babel.config.js
├── package-lock.json
├── package.json
├── plugin
│   └── op-pages-plugin.js
├── postcss.config.js
├── public
│   └── index.html
├── src
│   ├── App.vue
│   ├── assets
│   │   ├── css
│   │   │   ├── iconfont.css
│   │   │   └── index.css
│   │   └── scss
│   │       ├── base.scss
│   │       ├── flex.scss
│   │       └── index.scss
│   ├── libs
│   │   ├── index.js
│   │   ├── pages.js
│   │   ├── uview-ui
│   │   │   └── index.js
│   │   └── vue-prototype
│   │       └── index.js
│   ├── main.js
│   ├── manifest.json
│   ├── pages
│   ├── pages.json
│   ├── services
│   │   ├── ajax.js
│   │   ├── apis
│   │   │   ├── common.js
│   │   │   ├── index.js
│   │   │   └── user.js
│   │   ├── convertors
│   │   │   ├── ajax-config.js
│   │   │   └── content-type.js
│   │   ├── http.js
│   │   └── index.js
│   ├── static
│   │   └── image
│   ├── store
│   │   └── user
│   │       └── index.js
│   ├── uni.scss
│   └── utils
│       ├── _var.js
│       ├── dialog.js
│       ├── loading.js
│       ├── storage.js
│       ├── tools.js
│       └── uniapi.js
├── tsconfig.json
├── vue.config.js
└── yarn.lock
```

### 功能实践使用

#### 埋点相关

> 埋点已集成在Vue实例 Vue.prototype.$bi_collector

##### 埋点配置

1. 登录[彪码系统](https://puma.oppein.com/)
2. 找到`首页/应用/埋点数据管理/项目列表`
3. 搜索框输入`超级导购工具`点击搜索
4. 点击管理项目

##### 点击事件埋点处理

```js
import { routeCollector, btnCollector } from '@/utils/tools'

await btnCollector('sale-tool-home-design')
```

##### api埋点处理

```js
// 非vue实例中使用
import { EventBus } from '@/utils/eventBus'
EventBus.$bi_collector.submit({
  actionCode: '1004',
  behaviorId: `${new Date().getTime()}`,
  opCollectId: 'AUTH_USERINFO',
  actionInfo: {
    opCollectId: 'AUTH_USERINFO',
  }
});

// vue实例中使用
this.$bi_collector.submit({
  actionCode: '1004',
  behaviorId: `${new Date().getTime()}`,
  opCollectId: 'AUTH_USERINFO',
  actionInfo: {
    opCollectId: 'AUTH_USERINFO',
  }
});
```

#### 字典相关

> 此项目字典采用的按需加载方式
> 已加载的字典以MAP对象存储在storage中

```js
// 默认加载字典 ['ROOT_brand', 'ROOT_category']
import { mapActions } from 'vuex'
export default {
  methods: {
    ...mapActions(['selectDictMapByCon', 'getDictSimple'])
  },
  async onLoad() {
    // 批量获取字典
    const resData = await this.selectDictMapByCon({
      dictTypeList: ['ROOT_brand', 'ROOT_category'],
      restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
    })
    // resData返回map对象: {'ROOT_brand': [...], 'ROOT_category': [...]}

    // 字典获取简单用法
    const resData = await this.getDictSimple({
      type: 'ROOT_brand',
      restart: true
    })
    // resData直接返回 ROOT_brand 数据: [...]
  }
}
```

```js
// 单个值直接获取字典名称方法：
// ps：需要先初始化字典。
export default {
  // ...
  computed: {
    // 先加载获取名称的方法
    ...mapGetters(['getDictCodeName']),
    // 再调用。
    sourceChannel() {
      return this.getDictCodeName('ROOT_MTDS_source_channel', `ROOT_MTDS_source_channel_101`)
    }
  },
}
```

#### 跳转页面

源码路径：
> src/utils/uniapi.js

##### 页面使用

我们在VUE原型上挂载了`$jumpTo`方法可以直接使用，如：

```js
this.$jumpTo('material-home')
```

##### 相关方法

```js
// 引入路径
import { jumpTo } from '@/utils/uniapi.js'

/**
 * 切换到登录页
 * @param {Boolean} isReplace 是否强制登录
 */
toLoginPage(isReplace)

/**
 * 通过名称得到页面地址
 * @param {String} name 页面名称
 */
findPagePath(name)

/**
 * 路由跳转
 * name：建议传入名称
 * @param {String} name 路由地址或路由名称
 * @param {Object} params 跳转参数
 * 详情：https://uniapp.dcloud.io/api/router.html#navigateto
 */
jumpTo(options = {})

/**
 * 切换首页tab
 * @param {String} name 跳转路由名称
 * @param {Object} params 跳转参数
 */
switchTab(name, params = {})

/**
 * 页面返回
 * @param  {Number}    delta      回退步数
 * @param  {Function}  onComplete 返回后调用方法
 */
navigateBack(delta = 1, onComplete)

/**
 * 重定向
 * @param {String} url 地址或名称
 * @param {Object} params 参数
 */
redirect(url, params = {})

/**
 * 重定向
 * uni.redirectTo({ url: name + code });
 */
redirectTo(name, code = '')

// 刷新当前页面
refresh()
```

#### 公共样式和样式规范

##### iconfont

参考： [iconfont.cn](https://www.iconfont.cn/) - 帮助 - 代码应用
项目名称： sale-tool-frontend  projectId=3515727
每次更新后传到OSS上，OSS地址：`MTDS/sale-tool-frontend/iconfont/`，只需要上传到生产环境。
图标库管理员： 袁杰涛

##### 公共变量

公共变量可以根据意思多运用一下，对我们把握整机设计思路有很多好处。

> 源码路径 `src/uni.scss`

##### 公共样式（原子样式）

原子样式会引入每一个页面和组件，增加一行会使得打包出来的样式体积增加几十行的量，所以我们需要尽量提供较少并且使用率更多的样式；以下为我们提供的样式：

> 尽量使用缩写，包太大，砍掉了全称模式生成的css

根据数字生成的样式|描述|循环生成规律|常用例子|例子翻译值
---|---|---|---|---
`.op-font-#{$i}`|字体大小|从20rpx到40rpx的被4整除的|`op-font-28`|`font-size:28rpx`
`.op-m-#{$i}`|外边距|从0到80rpx中被10整除的|`op-m-20`|`margin: 20rpx`
`.op-m-x-#{$i}`|左右外边距|从0到80rpx中被10整除的|`op-m-x-20`|`margin: 0 20rpx`
`.op-m-y-#{$i}`|上下外边距|从0到80rpx中被10整除的|`op-m-y-20`|`margin: 20rpx 0`
`.op-m-l-#{$i}`|左外边距|从0到80rpx中被10整除的|`op-m-l-20`|`margin-left: 20rpx`
`.op-m-r-#{$i}`|右外边距|从0到80rpx中被10整除的|`op-m-r-20`|`margin-right: 20rpx`
`.op-m-t-#{$i}`|上外边距|从0到80rpx中被10整除的|`op-m-t-20`|`margin-top: 20rpx`
`.op-m-b-#{$i}`|下外边距|从0到80rpx中被10整除的|`op-m-b-20`|`margin-bottom: 20rpx`
`.op-p-#{$i}`|内边距|从0到80rpx中被10整除的|`op-p-20`|`padding: 20rpx`
`.op-p-x-#{$i}`|左右内边距|从0到80rpx中被10整除的|`op-p-x-20`|`padding: 0 20rpx`
`.op-p-y-#{$i}`|上下内边距|从0到80rpx中被10整除的|`op-p-y-20`|`padding: 20rpx 0`
`.op-p-l-#{$i}`|左内边距|从0到80rpx中被10整除的|`op-p-l-20`|`padding-left: 20rpx`
`.op-p-r-#{$i}`|右内边距|从0到80rpx中被10整除的|`op-p-r-20`|`padding-right: 20rpx`
`.op-p-t-#{$i}`|上内边距|从0到80rpx中被10整除的|`op-p-t-20`|`padding-top: 20rpx`
`.op-p-b-#{$i}`|下内边距|从0到80rpx中被10整除的|`op-p-b-20`|`padding-bottom: 20rpx`
`.op-color-#{$i}`|字体颜色灰色|000-fff|`op-color-111`|`color: #111111`
`.op-bg-#{$i}`|背景颜色灰色|000-fff|`op-bg-111`|`background: #111111`

我们在变量上定义了`base` `sm` `lg`这3种size的定义，并且根据这些定义生成了以下样式：

根据尺寸生成的样式|描述|常用例子|例子翻译值
---|---|---|---
`.op-font-#{$size}`|字体大小|`op-font-base`|`font-size:28rpx`
`.op-m-#{$size}`|外边距|`op-m-base`|`margin: 16rpx 20rpx`
`.op-m-x-#{$size}`|左右外边距|`op-m-x-base`|`margin: 0 20rpx`
`.op-m-y-#{$size}`|上下外边距|`op-m-y-base`|`margin: 16rpx 0`
`.op-m-l-#{$size}`|左外边距|`op-m-l-base`|`margin-left: 20rpx`
`.op-m-r-#{$size}`|右外边距|`op-m-r-base`|`margin-right: 20rpx`
`.op-m-t-#{$size}`|上外边距|`op-m-t-base`|`margin-top: 16rpx`
`.op-m-b-#{$size}`|下外边距|`op-m-b-base`|`margin-bottom: 16rpx`
`.op-p-#{$size}`|内边距|`op-p-base`|`padding: 16rpx 20rpx`
`.op-p-x-#{$size}`|左右内边距|`op-p-x-base`|`padding: 0 20rpx`
`.op-p-y-#{$size}`|上下内边距|`op-p-y-base`|`padding: 16rpx 0`
`.op-p-l-#{$size}`|左内边距|`op-p-l-base`|`padding-left: 20rpx`
`.op-p-r-#{$size}`|右内边距|`op-p-r-base`|`padding-right: 20rpx`
`.op-p-t-#{$size}`|上内边距|`op-p-t-base`|`padding-top: 16rpx`
`.op-p-b-#{$size}`|下内边距|`op-p-b-base`|`padding-bottom: 16rpx`

##### BEM命名规范（组件样式）

BEM（块，元素，修饰符）是基于组件的Web开发的一种前端命名方法论，主要针对CSS。其背后的想法是将用户界面分为独立的块。即使使用复杂的UI，这也使界面开发变得容易和快速，并且允许重用现有代码而无需复制和粘贴。

###### 优势

- 避免样式冲突
- 减小名称长度
- 提高可阅读性
- 增加样式重用

###### 怎么使用BEM

详见： [CSS如何使用BEM命名规范](https://www.yisu.com/zixun/400045.html)

双下划线风格 `block-name__elem-name--mod-name--mod-val`

- 名称以小写拉丁字母书写。
- BEM实体名称中的单词由连字符（-）分隔。
- 元素名称与块名称之间用双下划线（__）分隔。
- 布尔修饰符用双连字符（--）与块或元素的名称分隔。
- 修饰符的值与其名称之间用双连字符（--）分隔。
- （重要提示：注释（--）中的双连字符可能会在HTML文档验证期间导致错误。）

###### 什么时候应该用 BEM 格式

- 使用 BEM 的诀窍是，你要知道什么时候哪些东西是应该写成 BEM 格式的。
- 并不是每个地方都应该使用 BEM 命名方式。当需要明确关联性的模块关系时，应当使用 BEM 格式。
- 比如只是一条公共的单独的样式，就没有使用 BEM 格式的意义：

```css
.hide {
  display: none !important;
}
```

#### api请求

源码路径：
> src/services

配置接口：
在文件夹src/services/apis下选择或创建对应的接口模块js，会自动引入到系统中，配置接口需要按照以下格式，配置名称、方法、路径，如果有特殊header，也需要在apis中提前配置。

```js
// src/services/apis/common.js

// 单独接口配置
export const getVerifyCode = ajax()
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .get('/oauth/verifyCode')
export const queryAccountPosition = ajax().get('/ucenterapi/internalMtdsWeb/user/queryAccountPosition')
// 代码块配置
export const login = {
  getVerifyCode2: ajax().get('/oauth/verifyCode')
}
```

配置后，我们可以按照以下方式找到对应的方法：

```js
// const apiPath = `${文件名}/${导出配置名及层级用/分隔}` 如：
// 单独接口配置
request('common/getVerifyCode')
// 代码块配置
request('common/login/getVerifyCode2')
```

Vue原型挂载的`$http`方法和`request`方法是同一个方法，他们的参数如下：

参数|名称|类型
---|---|---
api|路径|String
params|入参|Object
options|配置|Object

`options`键值|名称|类型|说明|默认值
---|---|---|---|---
hasToast|是否需要弹出提示|Boolean|是否需要弹出错误提示|true
loading|是否需要加载动画|Boolean String|入参字符串时为loading文字提示|false

页面使用：我们在VUE原型上挂载了$http方法，按照以下例子使用：

```js
// src/pages/login/index.vue
export default {
  methods: {
    // 获取验证码
    async getCode() {
      const { mobile } = this.loginParams
      if (!isMobile(mobile)) {
        Toast('请填写正确的手机号')
        return
      }
      if (!this.$refs.cmsCodeRef.canGetCode) {
        Toast('倒计时结束后再发送')
      }
      try {
        this.$showLoading('正在获取验证码')
        const { status, code } = await this.$http('common/getVerifyCode', { mobile })
        if (!status) {
          if (code === '120003') {
            this.$refs.cmsCodeRef.start()
          }
          return
        }
        Toast('验证码已发送')
        this.$hideLoading()
        this.$refs.cmsCodeRef.start()
      } catch (error) {
        console.error('getVerifyCode error', error)
        this.$hideLoading()
      }
    },
  },
}
```

其他模块使用：需要根据页面需求先引入对应方法，按照以下例子使用：

```js
import { request } from '@/services'
// ...
const { status, data, message } = await request('case/getCasePage', params, {
  loading: '请求数据中'
})
// ...
```

#### 弹出层

源码路径：
> src/utils/dialog.js

页面使用：需要根据页面需求先引入对应方法如：

```js
import { Toast, Confirm } from '@/utils/dialog'
```

##### Toast（提示条）

```js
/**
 * 用法1：
 * @param {String} msg      显示信息
 */
Toast(msg)

/**
 * 用法2：
 * @param {String} msg      显示信息
 * @param {Number} duration 停留时间;可选;默认2000毫秒
 */
Toast(msg, time)

/**
 * 用法3：
 * @param {String} msg      显示信息
 * @param {Function} next   消失后回调函数;可选;默认2000毫秒后执行
 */
Toast(msg, next)

/**
 * 用法4：
 * @param {String} msg      显示信息
 * @param {Number} duration 停留时间;可选;默认2000毫秒
 * @param {Function} next   消失后回调函数;可选
 */
Toast(msg, time, next)
```

##### Modal（模态弹窗）

```js
/**
 * 模态弹窗 options
 * @param {Object} options 包含以下属性
 */
Modal(options)
```

| 键值          |   类型   | 说明             | 是否必填 | 默认值             |
|------------|:------:|---------------|:-----:|-----------------|
| title        |  String  | 标题            |         |                   |
| content      |  String  | 内容            |   必填   |                  |
| showCancel   | Boolean  | 是否显示取消按钮  |          | true             |
| cancelText   |  String  | 取消按钮位置文案  |          | 取消              |
| cancelColor  |  String  | 取消按钮颜色     |          | #000000 *(黑色)*  |
| confirmText  |  String  | 确定按钮位置文案  |          | 确定              |
| confirmColor |  String  | 确定按钮颜色     |          | #FF8B15 *(欧派橙)* |
| confirm      | Function | 确认回调函数     |         |                    |
| cancel       | Function | 取消回调函数     |         |                    |
| complete     | Function | 完成回调函数     |         |                    |

##### Alert（确定提醒模态弹窗）

```js
/**
 * 用法1：
 * @param {String} content      显示信息
 */
Alert(content)

/**
 * 用法2：
 * @param {String} content      显示信息
 * @param {String} confirmText  按钮文案;可选;默认值确定
 */
Alert(content, confirmText)

/**
 * 用法3：
 * @param {String} content      显示信息
 * @param {Function} callback   确定后执行方法;可选
 */
Alert(content, callback)

/**
 * 用法4：
 * @param {String} content      显示信息
 * @param {Function} callback   确定后执行方法;可选
 * @param {String} confirmText  按钮文案;可选;默认值确定
 */
Alert(content, callback, confirmText)
```

##### Confirm（Modal的简化版）

```js
/**
 * 模态弹窗 options
 * @param {Object} options 包含以下属性
 */
Confirm(options)
```

| 键值        |   类型   | 说明             | 是否必填 | 默认值 |
|------------|:------:|---------------|:-----:|----------|
| content     |  String  | 内容            |   必填  |       |
| confirm     | Function | 确认回调函数     |         |       |
| cancel      | Function | 取消回调函数     |         |       |
| complete    | Function | 完成回调函数     |         |       |
| cancelText  |  String  | 取消按钮位置文案 |          | 取消   |
| confirmText |  String  | 确定按钮位置文案 |          | 确定   |

#### storage处理

```js
import storage from '@/utils/storage.js'

/**
 * 将值存入缓存
 * @param {String} key 名称
 * @param {Object | String} value 值
 */
storage.setItem(key, value)

/**
 * 从缓存中获取所指定的值
 * @param {String} key 名称
 * @param {Boolean} serialize 是否对取得结果进行序列化，默认是
 * @param {Boolean} removeAfterGeted 取得后是否立即移除，默认否
 * @return {Object | String} value 值
 */
storage.getItem(key, serialize = true, removeAfterGeted = false)

/**
 * 从缓存中移除某个指定的值
 * localStorage, sessionStorage
 * @param {String} key 名称
 */
storage.removeItem(key)

/**
 * 清理本地数据缓存
 */
storage.clear()
```

#### uniapi二次封装方法

##### app状态相关

```js
// 设置导航颜色
setBarColor()
setWhileColor() // 反色

/**
 * 动态设置标题
 * @param {String} title 标题
 */
setPageTitle(title)

/**
 * 动态头部颜色
 * @param {String} backgroundColor 头部背景颜色
 * @param {String} fontColor 头部字体颜色 只支持 #ffffff #000000
 * @return {Promise}
 */
setPageColor(backgroundColor, fontColor = '#ffffff')

/**
 * 开启小程序页面返回询问对话框
 * https://www.bookstack.cn/read/miniprogram-guide-20210305/608d5ffc975df378.md
 */
enableAlertBeforeUnload(options = {})

/**
 * 关闭小程序页面返回询问对话框
 * https://www.bookstack.cn/read/miniprogram-guide-20210305/efe6ac37206db3ad.md
 */
disableAlertBeforeUnload(options = {})
```

##### 系统信息、授权相关等

```js
/**
 * 获取系统信息
 * @returns 系统信息
 * https://developers.weixin.qq.com/miniprogram/dev/api/base/system/wx.getSystemInfoSync.html
 */
getSystemInfoSync()

/**
 * 获取网络状态
 * @return {Promise}
 */
const { networkType } = await getNetworkType()

/**
 * 获取电池信息
 * @returns 电池信息
 */
getBatteryInfoSync()

/**
 * 获取用户授权或拒绝授权的列表
 * 例： https://www.jianshu.com/p/6ab5b43737de
 * @param {Boolean} withSubscriptions 是否包含订阅
 * @return {Promise}
 */
getSetting(withSubscriptions)

/**
 * 检查用户操作权限
 * @param {Object} scope 作用域
 * @param {String} authorContent 授权说明;可选;默认'需要您授权获取'
 * @return {Promise} 1:已授权;-1:已拒绝授权;0=授权失败
 */
checkAuthor(scope, authorContent)
```

`checkAuthor`检查用户操作权限`scope`值：

| scope                        | 对应接口                                             | 描述         |
| ---------------------------- | ---------------------------------------------------- | ------------ |
| scope.userInfo               | wx.getUserInfo                                       | 用户信息     |
| scope.userLocation           | wx.getLocation, wx.chooseLocation                    | 地理位置     |
| scope.userLocationBackground | wx.startLocationUpdateBackground                     | 后台定位     |
| scope.address                | wx.chooseAddress                                     | 通讯地址     |
| scope.invoiceTitle           | wx.chooseInvoiceTitle                                | 发票抬头     |
| scope.invoice                | wx.chooseInvoice                                     | 获取发票     |
| scope.werun                  | wx.getWeRunData                                      | 微信运动步数 |
| scope.record                 | wx.startRecord                                       | 录音功能     |
| scope.writePhotosAlbum       | wx.saveImageToPhotosAlbum, wx.saveVideoToPhotosAlbum | 保存到相册   |
| scope.camera                 | camera组件                                           | 摄像头       |

参考：[小程序配置requiredPrivateInfos](https://blog.csdn.net/qq_40047019/article/details/125997964)

##### 定位及位置相关

```js

/**
 * 打开地图选择位置
 * @param {Object} config 地图配置对象
 * config.latitude 纬度
 * config.longitude 经度
 * config.scale 缩放比例
 * config.name 位置名
 * config.address 地址的详细说明
 * @return {Promise}
 */
openLocation(config)

/**
 * 对外获取方法
 * @param {String} authorContent 获取定位授权文字;可选
 * @return {Promise}
 */
getLocation(authorContent = '获取当前位置，需要您授权')
```

##### 仿原生方法

```js
// 复制文本到剪贴板
copyText(text)

/**
 * 选择文件 对外获取方法
 * @param  {String}    sourceType 可选值：['album', 'camera', 'video']
 * @param  {Number}    count      选择数量
 * @param  {String}    authorContent 授权文字
 * @return {Array}   返回已选文件列表
 */
chooseFile(sourceType = 'album', count = 1, authorContent = '授权相册与摄像头')

/**
 * 打电话
 * @param  {Array} phoneList 电话数组
 */
makePhoneCall(phoneList)

/**
 * 小程序版的下一刻。约等于 this.$nextTick
 */
nextTick(callback)

/**
 * 发出通知
 * = uni.$emit(name, data)
 * @param {String} name 发出函数名称
 * @param {Object} data 对象
 */
xEmit(name, data = {})

/**
 * 接收通知
 * xReceive('myNotice').then(xxx)
 * @param {String} name 接收函数名称
 * @return {Promise}
 */
xReceive(name)
```

#### 工具方法

##### 公共工具

```js
import { getOauth2AccessToken, asyncdDelay, formatTel, randomLen } from '@/utils/tools.js'

// 获取token
const token = getOauth2AccessToken()

/**
 * 同步延时(sleep)
 * @param {Number} ms 延时时间(毫秒)
 */
asyncdDelay(ms)
// eg:
asyncdDelay(1000).then(somefunction)

/**
 * 格式化手机号码...
 * @param {String} tel 手机号
 * @param {Boolean} encrypt 是否加密
 */
formatTel(tel, encrypt)
// eg:
console.log(formatTel('15912345678', true)) // => '159****5678'
console.log(formatTel('15912345678')) // => '159 1234 5678'

/**
 * 随机生成指定位数随机数据
 * @param {Number} len 位数 默认8位
 */
randomLen(len)
// eg:
console.log(randomLen(2)) // => '91'  (随机两位数 字符串)
```

##### 创建小程序二维码参数

```js
{
  encrypt: true, // 类型：Boolean  必有字段  备注：是否对参数进行加密处理，不处理则生成的scene和原始一致
  appid: _appId, // 类型：String  必有字段  备注：微信小程序应用appid
  page: sharePage, // 类型：String  可有字段  备注：小程序已发布页面，如果未填则跳转主界面,如pages/index
  originalScene, // 类型：String  必有字段  备注：原始参数
  envVersion, // 开发版、体验版、正式版
  width: 500, // 类型：Number  必有字段  备注：二维码宽度
  autoColor: true, // 类型：Boolean  可有字段  备注：默认false 自动配置线条颜色，如果颜色依然是黑色，则说明不建议配置主色调
  isHyaline: true, // 类型：Boolean  可有字段  备注：默认false，是否需要透明底色， 为true时，生成透明底色的小程序码
  lineColorR: '67', // 类型：Number  可有字段  备注：auth_color 为 false 时生效，默认0, 二维码颜色RGB值R值
  lineColorG: '120', // 类型：Number  可有字段  备注：auth_color 为 false 时生效，默认0，二维码颜色RGB值R值
  lineColorB: '255' // 类型：Number  可有字段  备注：auth_color 为 false 时生效，默认0，二维码颜色RGB值R值
}
```

##### 地址参数相互转换处理

```js
import { objectToQuery, queryToObject } from '@/utils/tools.js'

// 对象转query参数
objectToQuery(params)
// eg:
console.log(objectToQuery({hello: 'world', name: 'idontknow'})) // => 'hello=world&name=idontknow'

// query参数转对象
queryToObject(query)
// eg:
console.log(queryToObject('hello=world&name=idontknow')) // => {hello: 'world', name: 'idontknow'}
```

##### 数据格式相关

```js
import { objectToStyle, merge } from '@/utils/tools.js'

// object 转换为 style
objectToStyle(styleObject)
// eg:
console.log(objectToStyle({ width: '100%', height: '40rpx' })) // => 'width:100%;height:40rpx'

/**
 * 合并对象
 * @param  {Object|Array} target 合并后的目标对象
 * @param  {Object|Array} source 需要合并的对象
 * @param  {Boolean}      deep   深拷贝
 * @return {Object|Array}        合并对象
 */
merge(target, source, deep = false)
// eg:
console.log(merge({a:1}, {b:2})) // => {a:1,b:2}
```

##### 检测类型相关

```js
import { type, isUndefined, isNull, isString, isNumber, isFunction, isEmptyArr, isArray, isObject, isInteg } from '@/utils/tools.js'

// 获取传入参数的toString方法对应的原型类型，据此判断具体类型
type(param)

isUndefined(param)
isNull(param)
isString(param)
isNumber(param)
isFunction(param)
isEmptyArr(param) // 空数组
isArray(param)
isObject(param)
isInteger(num) // 整数
```

##### 表单验证方法集合

```js
import { isMobile, isTel, isEmail, isInteger, isNumber, isRatio, isName, validate } from '@/utils/validate.js'

isMobile(mobile) // 手机号码验证
isTel(tel) // 座机或手机
isEmail(mail) // 邮箱
isInteger(num) // 正整数
isNumber(num) // 数值
isRatio(str) // 比例, 顶多配置3个
isName(name) // 只能英文或数字组成，并且英文开头，至少3位组成，最多20位
validate(data, formRules) // 表单验证
```

#### 业务方法

##### 获取用户信息

#### 现有组件

##### 基础组件

###### op-search 搜索框组件

`op-search`组件已全局引入，参数如下：

键值|类型|说明|默认值|是否必填
---|---|---|---|---
value|String|初始搜索框默认值||
placeholder|String|未输入时占位文字||
padding|String|输入框的外边距|10rpx|
backgroundColor|String|输入框外部颜色|transparent *(透明)*|
bgColor|String|输入框内部颜色|#f2f2f2|
showAction|Boolean|是否开启右边控件|true|
animation|Boolean|右边控件是否获取焦点时才显示|true|
actionStyle|Object|右边控件的样式|{}|

事件如下：

事件名称|说明|函数入参
---|---|---
onSearch|搜索时触发事件|searchText(搜索文本)
onFocus|获取焦点时触发事件|searchText(搜索文本)
onBlur|失去焦点时触发事件|searchText(搜索文本)

插槽如下：

键值|名称
--|--
right|输入框右方区域，可添加按钮等

示例：

```html
<template>
  <view class="op-home-container">
    <!-- 头部... -->
    <!-- 搜索栏 -->
    <op-search @onSearch="handleSearch" placeholder="搜索客户姓名、电话、地址">
      <template #right>
        <u-button @click="openSearchConditionPanel">筛选</u-button>
      </template>
    </op-search>
    <!-- 其他内容... -->
  </view>
</template>
<script>
export default {
  methods: {
    // ...
    handleSearch(txt) {
      this.params.keyword = txt
      this.getList() // 获取列表等操作
    }
  }
}
</script>
```

###### op-image 图片展示组件 本组件基于[uview](u-image)二次开发

> 参考：[u-image](https://www.uviewui.com/components/image.html)

参数|类型|说明|默认值
---|---|---|---
isPreview|Boolean|是否需要点击预览图片
isOssUrl|Boolean|是否为阿里云链接
process|String|图片展示分辨率 由于营销信息中心附件都存|516
src|String|(必填)图片路径
mode|String|裁剪模式|aspectFill
width|String, Number|宽度，单位任意|'300'
height|String, Number|高度，单位任意|'225'
shape|String|图片形状，circle-圆形，square-方形|'square'
radius|String, Number|圆角，单位任意|0
lazyLoad|Boolean|是否懒加载|true
showMenuByLongpress|Boolean|开启长按图片显示识别微信小程序码菜
loadingIcon|String|加载中的图标，或者小图片|'photo'
errorIcon|String|加载失败的图标，或者小图片|'error-circle'
showLoading|Boolean|是否显示加载中的图标或者自定义的slot|true
showError|Boolean|是否显示加载错误的图标或者自定义的slot|true
fade|Boolean|是否需要淡入效果|true
webp|Boolean|只支持网络资源，只对微信小程序有效|false
duration|String, Number|过渡时间，单位ms|500
bgColor|String|背景颜色，用于深色页面加载图片时，为了和背景色融合|'#f3f4f6'

###### op-scroll-view 滚动区域，自动计算滚动高度

###### op-scroll-list 滚动列表，自动计算高度同时自动处理上拉加载，下拉刷新

###### op-scroll-page 滚动页面，普通单个页面滚动，头部底部放入slot中

##### 业务组件

###### float-icons 内容页公共右下角浮标，快速设计和快速报价公共入口

`float-icons`组件已全局引入，直接在页面组件末尾(或其他位置)引用即可。

```html
<template>
  <div>
    <!-- 其他内容... -->
    <op-b-float-icons/>
  </div>
</template>
```
