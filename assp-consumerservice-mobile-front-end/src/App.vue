<script>
import {useAuthorization} from "./hooks/authorization";
import {setHideNavigationBar} from "./utils/uni";
export default {
  onLaunch: function ({query}) {
    console.log('App Launch', query)
    // 加载微信JS SDK
    this.loadWeiXinJSSDK()
  },
  onShow: async function ({query}) {
    console.log('App Show', query);
    // u-sticky
    useAuthorization(query) // 设置token出初始化用户信息
    setHideNavigationBar() // 设置navigation bar显隐
    uni.addInterceptor('navigateTo', {
      success: (_) => {
        setHideNavigationBar()
      }
    })
    // 解决二维码存在空格符、换行符的问题
    const unnecessary = "%0A#/"
    const _path = "jump"
    const href = window.location.href
    if(href.indexOf(unnecessary) !== -1 && href.indexOf(_path) !== -1) {
      let url = window.location.href.replace(unnecessary, "")
      // alert(decodeURIComponent(url))
      window.location.replace(decodeURIComponent(url))
    }
  },
  onHide: function () {
    console.log('App Hide')
  },
  methods: {
    // 加载微信js SDK
    loadWeiXinJSSDK() {
      if (!document || !document.getElementsByTagName || !document.createElement || !document.body) return
      const script = document.getElementsByTagName('script')
      const url = 'https://res.wx.qq.com/open/js/jweixin-1.3.2.js'
      const hasJSWeiXin = Array.from(script).find(_script => _script.src.includes(url))
      if (!hasJSWeiXin) {
        const script = document.createElement('script')
        script.src = url
        document.body.appendChild(script)
      }
    }
  }

}
</script>

<style>
/*每个页面公共css */
/*解决u view zIndex层级过高，挡住自带toast的问题*/
.uni-sample-toast, uni-toast {
  z-index: 999999;
}
/* u-model样式不协调*/
.u-modal__title{
  padding-top: 16px !important;
}
.u-modal__content{
  min-height: 45px;
}
</style>
