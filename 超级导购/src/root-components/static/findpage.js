/*
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2023-12-08 13:28:30
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-07-14 09:58:13
 * @FilePath: \sale-tool-frontend\src\root-components\static\findpage.js
 */
export const findpageSharePathConfig = {
  findpage: {
    path: 'pages/discover/Find',
    pathOboli: 'pages/ouboli/caseInfoPlugin/FindPage',
    pathOboni: 'pages/main/find/index'
  },
  // 精品案例
  'group-case': {
    path: 'pages/discover/pages-case/group-case/index',
    pathOboli: 'pages/ouboli/caseInfoPlugin/pages-case/group-case/index',
    pathOboni: 'pages-discover/pages-case/group-case/index'
  },
  // 本地案例
  'local-case': {
    path: 'pages/discover/pages-case/local-case/index',
    pathOboli: 'pages/ouboli/caseInfoPlugin/pages-case/local-case/index',
    pathOboni: 'pages-discover/pages-case/local-case/index'
  },
  // 集团案例
  'template-case': {
    path: 'pages/discover/pages-case/template-case/index',
    pathOboli: 'pages/ouboli/caseInfoPlugin/pages-case/template-case/index',
    pathOboni: 'pages-discover/pages-case/template-case/index'
  },
  // 配套产品
  'good-things-list': {
    path: 'pages/goodsThing/index',
    pathOboli: 'pages/ouboli/case/good-things',
    pathOboni: 'pages/product/product/home/home'
  },
  // 配套产品二级列表
  'good-things-two-list': {
    path: 'pages/saleTool/pages-case/good-things/list',
    pathOboli: 'pages/ouboli/caseInfoPlugin/good-things/list',
    pathOboni: 'pages/product/product/list/list'
  },
  // 品牌文化
  'brand-culture': {
    path: 'pages/saleTool/pages-business/brand-strength/index',
    pathOboli: 'pages/saleTool/pages-business/brand-strength/index'
  },
  // 装修实拍
  'decoration-shooting': {
    path: 'pages/discover/pages-material-depot/decoration-shooting/index',
    pathOboli: 'pages/ouboli/caseInfoPlugin/pages-material-depot/decoration-shooting/index',
    pathOboni: 'pages-discover/pages-material-depot/decoration-shooting/index'
  },
  // 装修小技巧
  'video-subject': {
    path: 'pages/discover/pages-video/subject/index',
    pathOboli: 'pages/ouboli/caseInfoPlugin/pages-video/subject/index',
    pathOboni: 'pages-discover/pages-video/subject/index'
  },
  // 装修话题
  'material-home': {
    path: 'pages/discover/pages-material-depot/topic/index',
    pathOboli: 'pages/ouboli/caseInfoPlugin/pages-material-depot/topic/index',
    pathOboni: 'pages-discover/pages-material-depot/topic/index'
  }
}

// 图片配置
import env from '@/utils/env'

const formatPath = (name) => {
  return `${env.ossUrl}/MTDS/sale-tool-frontend/images/findpage/${name}?x-oss-process=image/resize,w_700`
}
export const imageConfig = {
  chakanmingpian: formatPath('chakanmingpian.png'),
  jinruhuodong: formatPath('jinruhuodong.png'),
  mingpianbeijing: formatPath('mingpianbeijing.png'),
  huodongbeijing: formatPath('huodongbeijing.png'),
  zuoshangjiao: formatPath('zuoshangjiao.png'),
  biaotiyou: formatPath('biaotiyou.png'),
  biaotizuo: formatPath('biaotizuo.png'),
  pinzhibaozhang: formatPath('pinzhibaozhang.png'),
  jinquankangjun: formatPath('jinquankangjun.png'),
  zoujingai: formatPath('zoujingai.png'),
  pinpaijieshao: formatPath('pinpaijieshao.png'),
  xuanfufenxiang: formatPath('xuanfufenxiang.png'),
  floatShare: formatPath('floatShare.png'),
  xianshijiage: formatPath('xianshijiage.png'),
  yincangjiage: formatPath('yincangjiage.png')
}
