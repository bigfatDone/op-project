import env from '@/utils/env'
import { isObject, isArray, deepClone } from '@/utils/tools'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-price-package`

// 欧铂丽市场价计算固定id
export const ouboliMarketPriceId = '870641105237606400'

// 标题背景图
export const imageConfig = {
  pricePackageTitleGg: `${imageOssPath}/price-package-title-bg.png?x-oss-process=image/resize,w_520`,
  advantage1: `${imageOssPath}/advantage/advantage1.jpg?x-oss-process=image/resize,w_1024`,
  advantage2: `${imageOssPath}/advantage/advantage2.jpg?x-oss-process=image/resize,w_1024`,
  yizhanshifuwu: `${imageOssPath}/yizhanshifuwu.png?x-oss-process=image/resize,w_1024`,
  baibianyouchu: `${imageOssPath}/baibianyouchu.png?x-oss-process=image/resize,w_1024`,
  ouboliquanan: `${imageOssPath}/ouboliquanan.png?x-oss-process=image/resize,w_1024`,
  budgetQuotation: `${imageOssPath}/ouboli/budgetQuotation.jpg?x-oss-process=image/resize,w_1024`,
  packageComparisonIcon1: `${imageOssPath}/ouboli/package-comparison-icon1.png?x-oss-process=image/resize,w_1024`,
  packageComparisonIcon2: `${imageOssPath}/ouboli/package-comparison-icon2.png?x-oss-process=image/resize,w_1024`
}

// 橱柜套餐规则
export const packageRules = {
  // 门板花色
  menbanhuase: {
    // 基础配置-门板花色
    '7233878387998066494': { rule: 'single' },
    '7233878387998066495': { rule: 'multiple' },
    '7233878387998066496': { rule: 'multiple' },
    '7233878387998066497': { rule: 'multiple' },
    '7233878387998066498': { rule: 'multiple' },
    // 品质升级-门板花色
    '7233878387998066570': { rule: 'single' },
    // 尊享版
    '7233878387998066587': { rule: 'single' },
    '7233878387998066591': { rule: 'multiple' },
    '7233878387998066592': { rule: 'multiple' },
    '7233878387998066593': { rule: 'multiple' },
    '7233878387998066594': { rule: 'multiple' },
    // 豪华版
    '7233878387998066588': { rule: 'single' },
    '7233878387998066595': { rule: 'multiple' },
    '7233878387998066596': { rule: 'multiple' },
    '7233878387998066597': { rule: 'multiple' },
    '7233878387998066598': { rule: 'multiple' },
    // 奢华版
    '7233878387998066589': { rule: 'single' },
    '7233878387998066599': { rule: 'multiple' },
    '7233878387998066600': { rule: 'multiple' }
  },
  // 台面花色
  taimianhuase: {
    // 基础配置-台面花色
    '7233878387998066494': { rule: 'single' },
    '7233878387998066499': { rule: 'multiple' },
    // 品质升级-台面花色
    '7233878387998066571': { rule: 'single' },
    // 尊享版
    '7233878387998066615': { rule: 'single' },
    '7233878387998066616': { rule: 'multiple' },
    '7233878387998066617': { rule: 'multiple' },
    '7233878387998066618': { rule: 'multiple' },
    '7233878387998066619': { rule: 'multiple' }
  },
  // 厨电百货
  kitchenElectric: {
    // 厨电百货
    '7233878387998066529': { rule: 'multiple' },
    // 欧派烟灶三选一
    '7233878387998066530': { rule: 'multiple' },
    '7233878387998066531': { rule: 'single' },
    '7233878387998066532': { rule: 'single' },
    '7233878387998066533': { rule: 'single' },
    '7233878387998066537': { rule: 'single' },
    '7233878387998066538': { rule: 'single' },
    '7233878387998066539': { rule: 'single' },
    // 欧派水槽龙头二选一
    '7233878387998066546': { rule: 'multiple' },
    '7233878387998066547': { rule: 'single' },
    '7233878387998066548': { rule: 'single' },
    '7233878387998066560': { rule: 'single' },
    '7233878387998066561': { rule: 'single' },
    // 欧派拉篮三选一
    '7233878387998066556': { rule: 'multiple' },
    '7233878387998066557': { rule: 'single' },
    '7233878387998066558': { rule: 'single' },
    '7233878387998066559': { rule: 'single' },
    '7233878387998066566': { rule: 'single' },
    '7233878387998066567': { rule: 'single' },
    '7233878387998066568': { rule: 'single' },
    // 水槽升级
    '7233878387998066730': { rule: 'multiple' },
    '7233878387998066731': { rule: 'single' },
    '7233878387998066732': { rule: 'single' },
    // 拉篮升级
    '7233878387998066739': { rule: 'multiple' },
    '7233878387998066741': { rule: 'single' },
    '7233878387998066742': { rule: 'single' },
    '7233878387998066743': { rule: 'single' },
    '7233878387998066744': { rule: 'single' },
    '7233878387998066745': { rule: 'single' },
    '7233878387998066746': { rule: 'single' },
    // 烟灶升级
    '7233878387998066753': { rule: 'multiple' },
    '7233878387998066754': { rule: 'single' },
    '7233878387998066755': { rule: 'single' },
    '7233878387998066756': { rule: 'single' },
    '7233878387998066757': { rule: 'single' },
    '7233878387998066758': { rule: 'single' },
    '7233878387998066759': { rule: 'single' },
    '7233878387998066760': { rule: 'single' },
    '7233878387998066761': { rule: 'single' }
  },
  // 产品增配
  chanpinzengpei: {
    // 洗碗机
    '7233878387998066859': { rule: 'multiple' },
    '7233878387998066872': { rule: 'single' },
    '7233878387998066873': { rule: 'single' },
    '7233878387998066874': { rule: 'single' },
    // 蒸烤炸一体机
    '7233878387998066860': { rule: 'multiple' },
    '7233878387998066875': { rule: 'single' },
    '7233878387998066876': { rule: 'single' },
    '7233878387998066877': { rule: 'single' },
    // 热水器
    '7233878387998066861': { rule: 'multiple' },
    '7233878387998066878': { rule: 'single' },
    '7233878387998066879': { rule: 'single' },
    // 冰箱
    '7233878387998066862': { rule: 'multiple' },
    '7233878387998066880': { rule: 'single' },
    '7233878387998066881': { rule: 'single' },
    // 洗烘一体机
    '7233878387998066863': { rule: 'multiple' },
    '7233878387998066882': { rule: 'single' },
    '7233878387998066883': { rule: 'single' },
    // 纯水机
    '7233878387998066864': { rule: 'multiple' },
    '7233878387998066886': { rule: 'single' },
    '7233878387998066887': { rule: 'single' },
    // 垃圾处理器
    '7233878387998066865': { rule: 'multiple' },
    '7233878387998066888': { rule: 'single' }
  },
  // 西厨空间-门板花色
  xichu_menbanhuase: {
    '7233878387998066922': { rule: 'single' },
    '7233878387998066923': { rule: 'single' },
    '7233878387998066924': { rule: 'single' }
  },
  // 餐桌椅
  canzhuoyi: {
    '7233878387998066984': { rule: 'single' },
    '7233878387998066985': { rule: 'single' }
  },
  // 卫浴空间-浴室柜
  weiyu_yushigui: {
    // 暮云
    '7233878387998067009': { rule: 'single' },
    '7233878387998067010': { rule: 'single' },
    // 森之物语
    '7233878387998067076': { rule: 'single' },
    '7233878387998067077': { rule: 'single' },
    // 夏影
    '7233878387998067383': { rule: 'single' },
    '7233878387998067384': { rule: 'single' }
  },
  // 卫浴空间-套包
  weiyu_taobao: {
    // 暮云
    '7233878387998067011': { rule: 'single' },
    '7233878387998067012': { rule: 'single' },
    // 森之物语
    '7233878387998067078': { rule: 'single' },
    '7233878387998067079': { rule: 'single' },
    // 夏影
    '7233878387998067385': { rule: 'single' },
    '7233878387998067386': { rule: 'single' }
  }
}

// 橱柜套餐唯一类型配置
export const uniqueTypeConfig = {
  menbanhuase: '门板花色',
  taimianhuase: '台面花色',
  kitchenElectric: '电器百货',
  chanpinzengpei: '产品增配',
  gift: '满额好礼送',
  '7233878387998066530,7233878387998066753': '烟灶',
  '7233878387998066546,7233878387998066730': '水槽龙头',
  '7233878387998066556,7233878387998066739': '拉篮'
}

// 唯一类型必填
export const uniqueTypeRequired = [
  'menbanhuase',
  'taimianhuase',
  'kitchenElectric',
  '7233878387998066530,7233878387998066753', // 烟灶
  '7233878387998066546,7233878387998066730', // 水槽龙头
  '7233878387998066556,7233878387998066739' // 拉篮
]

// // 后端返回带\n的内容描述 拆成数组
export const getDescriptionList = (text = '') => {
  const list = text.split('\n') || []
  return list.filter((item) => item.trim())
}

// 根据规则 处理数据
export const handleRuleData = (selectedData, data) => {
  // 组装最小和颗粒度数据
  const detailData = {
    businessId: data?.businessId, // 业务ID
    businessType: data?.businessType, // 业务类型
    columnId: data?.columnId // 商品所属套餐栏目分类id
  }
  // 套餐内的空间套餐相关逻辑 在模块内处理这里只判断是否存在
  const _packagesPlanInfo = data?.packagesPlanInfo
  _packagesPlanInfo && (detailData.packagesPlanInfo = _packagesPlanInfo)

  const uniqueType = data?.uniqueType || ''
  const _selectedCurrentData = selectedData || {}
  const uniqueTypeRule = packageRules[uniqueType] || {}
  const ruleQueue = (ids = [], data) => {
    const _data = deepClone(data)
    const _ids = deepClone(ids || [])
    const currentId = _ids.splice(0, 1)[0]
    const currentIdRule = (uniqueTypeRule[currentId] || {})?.rule || ''
    let currentData = _data[currentId] || {}
    if (ids.length === 1) {
      currentData = _data[currentId] || []
    }
    if (isArray(currentData)) {
      if (currentIdRule === 'single') {
        data = {}
        currentData = []
      }
      currentData.push(detailData)
    } else if (isObject(currentData)) {
      if (currentIdRule === 'single') {
        data = {}
      }
      if (_ids.length) {
        currentData = ruleQueue(_ids, currentData)
      }
    }
    data[currentId] = currentData
    return data
  }
  return ruleQueue(data?.ids || [], _selectedCurrentData)
}

// 从指定对象中移除数据
export const removeData = (selectedData, item) => {
  const uniqueType = item?.uniqueType || ''
  if (!uniqueType) {
    return
  }
  const _ids = item?.ids || []

  const removeQueue = (ids = [], data = {}) => {
    const _data = deepClone(data)
    const _ids = deepClone(ids || [])
    const currentId = _ids.splice(0, 1)[0]
    let currentData = _data[currentId] || {}
    if (isArray(currentData)) {
      const removeIndex = currentData.reduce((prev, next, index) => {
        if (next.businessId === data.businessId) {
          prev = index
        }
        return prev
      }, -1)
      currentData.splice(removeIndex, 1)
    } else if (isObject(currentData)) {
      if (_ids.length) {
        currentData = removeQueue(_ids, currentData)
      }
    }
    data[currentId] = currentData
    return data
  }
  selectedData[uniqueType] = removeQueue(_ids, selectedData[uniqueType])
  return deepClone(selectedData)
}
