import store from '@/store/index'
export default async (to, from, next) => {
  let target
  try {
    if (!store.state.userInfo.currentUser || store.state.userInfo.routes.length === 0) {
      const userInfo = await store.dispatch('userInfo/loadCurrentUser')
      // 初始化埋点
      window.opCollect.setMtdsId(userInfo.globalId)
      window.opCollect.init({
        appCode: process.env.VUE_APP_APP_CODE,
        subAppCode: process.env.VUE_APP_SUB_APP_CODE,
        eventType: ['touchend'],
      })
    }
  } catch (error) {
    console.log(error)
  }

  next(target)
}
