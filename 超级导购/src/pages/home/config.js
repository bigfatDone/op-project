import { handlePathV2 } from '@/utils/tools'

// 首页CMS内容管理
export const homeCmsManage = {
  // 头部轮播素材
  carousel: {
    websiteIds: {
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      UAT: '1583013129226559490', // 切换到MCS'， 旧的ID'1583013129226559490',
      // PRO: '1583414236272156673',
      PRO: '1595022742305705986' //切换到MCS， 旧的ID'1595022742305705986' // TODO 演示用临时的
      // UAT: '1111692490329526275', // 切换到MCS'， 旧的ID'1583013129226559490',
      // PRO: '1583414236272156673',
      // PRO: '1112081497887059978' //切换到MCS， 旧的ID'1595022742305705986' // TODO 演示用临时的
    }
  },
  // 案例模块广告轮播
  advertisingBanner: {
    websiteIds: {
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      UAT: '1593424311259299842',
      PRO: '1595024157560483841'
    }
  },
  // 产品专区图片
  productArea: {
    websiteIds: {
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      UAT: '1649284748932284417',
      PRO: '1646702503868182530'
    }
  },
  popUp: {
    websiteIds: {
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      UAT: '1668072435164585986',
      PRO: '1674361172846571522'
    }
  }
}
const imageOssPath = 'MTDS/sale-tool-frontend/images/scenarioization/home2-'
const getImgPath = (imgName) => handlePathV2({ path: imageOssPath + imgName, ossIsPro: true, process: 343 })

export const scenarioization = [
  { name: '品牌实力', routeName: 'brand-strength', image: getImgPath('pinpaishili.jpg') },
  { name: '全国案例', routeName: 'quanguoanli', image: getImgPath('quanguoanli.jpg') },
  { name: '推荐案例', routeName: 'tuijiananli', image: getImgPath('tuijiananli.jpg') },
  { name: '配套产品', routeName: 'scenarioization-product', image: getImgPath('peitaochanpin.jpg') },
  { name: '集团产品库', routeName: 'group-product-index', image: getImgPath('jituanchanpinku.jpg') },
  { name: '热销套餐', routeName: 'hot-package', image: getImgPath('rexiaotaocan.jpg') },
  { name: '优惠宝', routeName: 'activity-list', image: getImgPath('youhuibao.jpg') },
  { name: '学习赋能', routeName: 'study', image: getImgPath('xuexifuneng.jpg') }
]
