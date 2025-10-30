import {ACTION_CODE} from './constant'
import {useUserStore} from "../../stores/user";
import EventTracking from "./event-tracking";

const MPEventTracking = {}

MPEventTracking.install = (_Vue) => {
  // 初始化埋点
  const _eventTracking = new EventTracking({
    appCode: import.meta.env.VITE_APP_CODE,
    subAppCode: import.meta.env.VITE_SUB_APP_CODE,
    actionCode: ACTION_CODE.BI_PAGE_VIEW
    // appid: uni.getAppBaseInfo()?.host?.appId || import.meta.env.VITE_WX_MP_APP_ID
  })

  window && window.addEventListener('touchstart', function (target) {
    // 行块
    const blockItem = (className, isExact=true) => target.path && Array.isArray(target.path) && target.path.find(_ => {
      if (isExact && _) {
        return _.className === className
      } else {
        return _.className && _.className.includes(className)
      }
    })

    const option = {
      actionCode: ACTION_CODE.BI_CLICK
    }
    if (blockItem('wd-cell')) {
      const cell = blockItem('wd-cell')
      const innerTextList = cell.innerText.split('\n');
      option.opCollectId = 'CELL_NAVIGATE'
      option.moduleTitle = innerTextList[0]
    }
    if (blockItem('list-item page-card', false)) {
      const cell = blockItem('list-item page-card', false)
      const innerTextList = cell.innerText.split('\n');
      option.opCollectId = 'LIST_CARD'
      option.moduleTitle = innerTextList[7] // 首付订单+合同号
    }
    if (blockItem('list-item')) {
      const cell = blockItem('list-item')
      const innerTextList = cell.innerText.split('\n');
      option.opCollectId = 'LIST_CARD'
      option.moduleTitle = innerTextList[8] // 售服订单
    }
    if (blockItem('u-tabs__wrapper__nav__item', false)) {
      const cell = blockItem('u-tabs__wrapper__nav__item', false)
      const innerTextList = cell.innerText.split('\n');
      option.opCollectId = 'TAB'
      option.moduleTitle = innerTextList[0] // 首付订单+合同号
    }
    if (blockItem('wd-button wd-reset-button', false)) {
      const cell = blockItem('wd-button wd-reset-button', false)
      const innerTextList = cell.innerText.split('\n');
      option.opCollectId = 'BUTTON'
      option.moduleTitle = innerTextList[0] // 首付订单+合同号
    }

    if (Object.keys(option).length >= 3) {
      // console.log(JSON.stringify(option, null, 8))
      _eventTracking.submit(option);
    }
  })
  // 挂在到全局变量
  // APP 应用跳转参数
  // 全局APP、Page mixin操作
  _Vue.mixin({
    data() {
      return {
        autoSubmitBICollection: true
      }
    },
    async onShow(params) {
      let option = { actionCode: ACTION_CODE.BI_PAGE_VIEW, actionInfo: {  }}
      option = Object.assign(_eventTracking.option, option)
      if (params) {
        // 外部打开小程序的信息初始化
      }
      // 用户信息
      const userStore = useUserStore()
      let userInfo = {};
      if (userStore && userStore.userInfo) {
        // TODO 不再上送用户信息
        userInfo = userStore.userInfo
        // userInfo && userInfo.hasOwnProperty('jwt') && delete userInfo.jwt
        // option.actionInfo = Object.assign(option.actionInfo, {userInfo})
        option.customerId = userInfo.customerId
      }

      await _eventTracking.submit(option)
    }
  })
}

export default MPEventTracking
