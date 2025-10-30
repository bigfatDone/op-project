import { request } from '@/services'
import { deepClone, isObject, getOauth2AccessToken } from '@/utils/tools'
import { getCurrentPageParam } from '@/utils/uniapi'
import Storage from '@/utils/storage'

// 根据pages.json自动生成的
import AppPages from '@/libs/pages.js'

const BI_COLLECTOR = 'bi-collector';

const BIOption = {
  actionCode: '', // 行为code
  behaviorId: '', // 行为操作ID
  actionTime: (new Date()).valueOf(), // 行为操作时间
  actionInfo: {
    mallKey: ''
  }, // 行为备注信息 文章相关
  apiInfo: {}, // API 信息
  appid: '', // 应用ID
  page: '', // 访问页面
  pagePre: '', // 访问上一个页面
  pageTitle: '', // 访问页面标题
  platform: '', // 平台ID  app-plus、h5、mp-weixin、mp-toutiao、mp-alipay、mp-baidu、mp-qq
  scene: '', // 二维码参数
  mtdsId: '', // B端用户id
  mtdsUserId: '', // B端用户id
  mainUserId: '', // 主用户id
  appCode: '', // 应用码
  subAppCode: '', // 子应用码
  opCollectId: '', // 埋点id
  openid: '',
  unionid: '',
};
class BICollector {

  constructor(projectConfig) {
    this.isH5 = projectConfig.platform === 'web';
    this.BIOption = BIOption;
    this.setDefault(projectConfig);
  }

  setDefault(projectConfig = {}) {
    this.BIOption = Object.assign(this.BIOption, projectConfig);
  }

  /**
   * @description 初始化用户信息
   * @param userInfo <Object> 当前用户信息
   * @return void
   * */
  setUserInfo(userInfo) {
    this.BIOption.mtdsId = (userInfo && userInfo.id) || '';
    this.BIOption.mtdsUserId = (userInfo && userInfo.id) || '';
    this.BIOption.mainUserId = (userInfo && userInfo.mainUserId) || '';
    this.BIOption.userInfo = userInfo || null
    return this
  }

  // 设置session信息
  setSessionInfo(sessionInfo) {
    this.BIOption.openid = sessionInfo?.openid || '';
    this.BIOption.unionid = sessionInfo?.unionid || '';
    this.BIOption.token = getOauth2AccessToken()
    return this
  }

  setActionCode(actionCode) {
    this.BIOption.actionCode = actionCode || '';
    return this
  }

  setCollectId(opCollectId) {
    this.BIOption.opCollectId = opCollectId || '';
    return this
  }

  setMtdsUserId({ mtdsUserId }) {
    this.BIOption.mtdsUserId = mtdsUserId || '';
    return this
  }

  setPageInfo(pageInfo) {
    const reversePages = pageInfo || getCurrentPages().reverse().map(item => item.route); // 页面栈，倒序
    if (!reversePages) return;
    this.BIOption.page = reversePages[0]
    this.BIOption.pagePre = reversePages[1]
    const AppPagesList = Object.keys(AppPages).map(item => AppPages[item])
    const curPageInfo = AppPagesList.filter(item => item.path === `/${reversePages[0]}`)
    if (curPageInfo.length) {
      this.BIOption.pageTitle = curPageInfo[0].title
    } else {
      this.BIOption.pageTitle = ''
    }
    return this
  }

  setActionInfo(actionInfo = {}) {
    this.BIOption.actionInfo = Object.assign(this.BIOption.actionInfo, actionInfo)
    return this
  }

  setSourceInfo(sourceInfo) {
    if (!sourceInfo) return;
    this.BIOption.sourceAppCode = sourceInfo.appCode;
    this.BIOption.sourceSubAppCode = sourceInfo.subAppCode;
    return this
  }

  setCityGeo(cityGeo) {
    if (!cityGeo) return;
    this.BIOption.apiInfo = {
      addr: cityGeo.addr,
      addrCode: cityGeo.addrCode
    }
  }

  setModule(moduleInfo = { moduleName: '', moduleId: '' }) {
    this.BIOption.moduleTitle = moduleInfo.moduleName
    this.BIOption.moduleId = moduleInfo.moduleId
  }

  /**
   * 保存BI统计参数
   * @param obj
   * @return void
   * */
  catchBICollectorParam(obj = {}) {
    let BICollectorParam = this.getBICollectorParam() || {};
    Storage.setItem(BI_COLLECTOR, Object.assign(BICollectorParam, obj));
  }
  /**
   * 清空BI统计参数
   * @return void
   * */
  clearBICollectorParam() {
    Storage.removeItem(BI_COLLECTOR);
  }
  /**
   * 获取BI统计参数
   * @return Object
   * */
  getBICollectorParam() {
    return Storage.getItem(BI_COLLECTOR);
  }

  /**
   * @description 生成唯一log标识
   * */
  guid() {
    const S4 = () => {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    };
    return (S4() + S4() + S4() + S4() + S4() + S4() + S4() + S4() + "-");
  }

  /**
   * 获取唯一log标识
   * */
  getGuid() {
    let biGuid = Storage.getItem('BI_GUID')
    if (!biGuid) {
      biGuid = this.setGuid()
    }
    return biGuid;
  }

  /**
   * 保存唯一log标识
   * */
  setGuid() {
    let guid = this.guid();
    Storage.setItem('BI_GUID', guid);
    return guid
  }

  /**
   * 提交统计上报
   * @param data
   * @return void
   * */
  submit(data) {
    let collectorData = deepClone(data)
    collectorData.actionInfo = isObject(collectorData?.actionInfo) ? collectorData.actionInfo : {}

    const appPagesPathList = Object.keys(AppPages).reduce((prev, next) => {
      const data = AppPages[next]
      if (!prev[data.path]) {
        prev[data.path] = { ...data }
      }
      return prev
    }, {})

    // 页面栈，倒序
    const reversePages = getCurrentPages()
      .reverse()
      .map((item) => item.route)

    if(reversePages && reversePages.length){
      // 设置当前页面的路径信息
      collectorData.page = reversePages[0]
      collectorData.actionInfo.page = reversePages[0]
      collectorData.pagePre = reversePages[1]

      const routePath = `/${reversePages[0]}`
      const routeTitle = appPagesPathList[routePath] ? appPagesPathList[routePath].title : routePath

      // 设置相关标题
      collectorData.pageTitle = routeTitle
      collectorData.actionInfo.title = routeTitle
    }
    collectorData.actionInfo.pageQuery = getCurrentPageParam()

    if(!collectorData.opCollectId){
      collectorData.opCollectId = collectorData.page
      collectorData.opCollectId = collectorData.opCollectId
    } else {
      collectorData.actionInfo.opCollectId = collectorData.opCollectId
    }

    // 提交时设置时间
    collectorData.actionTime = (new Date()).valueOf()

    // 唯一标识增加时间戳，降低重复率
    if (collectorData.behaviorId) {
      collectorData.behaviorId = this.getGuid() + (collectorData.behaviorId || `${new Date().getTime()}`);
    }

    collectorData.actionInfo.openid = this.BIOption.openid
    collectorData.actionInfo.unionid = this.BIOption.unionid

    // 合并公共信息
    collectorData = Object.assign(this.BIOption, collectorData);
    request('common/biCollector', collectorData, {
      loading: false,
      hasToast: false
    })
  }
}

export default BICollector;
