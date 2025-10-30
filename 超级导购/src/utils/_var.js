import env from '@/utils/env'
// 定义的全局变量
// -------------------------------
// 缓存相关
// -------------------------------
// 用户信息
export const USERINFO = 'USERINFO'
// Token
export const ACCESS_TOKEN = 'ACCESS_TOKEN'
// C端客户Token 小程序端不需要 嵌入其他平台的C端token才需要
export const CUSTOMER_TOKEN = 'CUSTOMER_TOKEN'

// 客户喜欢（购物车）列表缓存
export const CUSTOMER_FAVORITE = `CUSTOMER_FAVORITE_${env.nodeEnvType}`
// 本地案例新建引入集团案例、灵感图库缓存
export const BEHAVIOR_REQUIRE_CASE_DETAIL = `BEHAVIOR_REQUIRE_CASE_DETAIL_${env.nodeEnvType}`

// -------------------------------
// 常用变量
// -------------------------------

// 未登录返回码
export const NOT_LOGIN_CODE = [
  '110001', // 未经过身份认证
  '110002', // 非法凭证
  '110004', // 非法令牌
  '110005', // 令牌过期
  '110011', // 用户离职(不存在账号被失效情况，主账号失效会自动把主账号切换到仍然生效的账号上，如果全部账号失效了，会删除主用户，手机号变成未注册状态)
  // '110012', // 该账号被禁用（code错）
  '110013', // 该账号被踢出
  '110014', // 手机号未注册(未找到主账号)
  '110019', // 账号被禁用
  '110034', // 未激活 未启用
  '110028', // 系统升级中
  '510302' // 小程序未关联主账户信息
]

// 小程序appid
export const WX_APPID = 'wx71cfac05a7971cb5'

// 公众号appid
export const H5_APPID = {
  UAT: 'wxea839011f5c8c680', // 欧派大家居
  VER: 'wwdd50505b5e3225e9',
  PRO: 'wx7b08867e6cd4052a' // 欧派促销
}
// 公众号appCode
export const H5_APP_CODE = {
  UAT: 'CJLB', // 欧派大家居
  VER: 'CJLB',
  PRO: 'CYHB' // 欧派促销
}
// 公众号subAppCode
export const H5_SUB_APP_CODE = {
  UAT: 'CJLBSN002', // 欧派大家居
  VER: 'CJLBSN002',
  PRO: 'CYHBSN002' // 欧派促销
}

// 常用字典数据
export const DICT_TYPE_LIST = ['ROOT_brand', 'ROOT_category']

// 默认头像
export const DEFAULT_HEAD = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/defaultHead.png`

// 默认公司logo
export const COMPANY_LOGO = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/company_logo.png`

// 积分图标
export const INTEGRAL_ICON = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/integralIcon.png`

// 默认图片 无图时占位
export const DEFAULT_NO_DATA_IMAGE = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/no-picture.png`

// 默认二维码图片
export const DEFAULT_QRCODE = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/defaultQrcode.png`

// 分享二维码默认图片
export const SHARE_NO_DATA_IMG = 'miniprogram/microPortal/mtds/share/noDataShareImg.png'

// 分享海报扫码提示图片
export const POSTER_SCAN = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/posterScan.png`

// 控列表显示图片
export const EMPTY_LIST_IMG = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/empty-list.png`

// 阿里云图片大小适配
export const IMG_SIZE = {
  globalResize: '?x-oss-process=image/quality,Q_60/format,jpg'
}

// 图片常用后缀
export const IMAGE_SUFFIX = ['PNG', 'JPG', 'JPEG', 'BMP', 'GIF', 'WEBP', 'SVG', 'TIFF', 'JFIF', 'RAW', 'TIF', 'ICO', 'AI', 'PSD']
// 视频常用后缀
export const VIDEO_SUFFIX = ['MP4', 'MOV', 'AVI', 'TS', 'RMVB', 'RM', 'FLV', '3GP', 'OGV']
// 音频常用后缀
export const AUDIO_SUFFIX = ['MP3', 'WAV', 'AMR', 'WMA', 'MPGA', 'MP2', 'MP2A', 'M2A', 'M3A', 'M4A']
// 文档常用后缀
export const DOCUMENT_SUFFIX = ['XLS', 'XLSX', 'DOCX', 'DOC', 'PPTX', 'PPT', 'PDF', 'TXT', 'MD', 'ZIP']
// 默认上传文件的大小限制500MB
export const MAX_FILE_SIZE = 500 * 1024 * 1024

// 高德地图keys
export const AMAP_KEYS = ['3c795988673006361073d4899d373583']

// 名片渠道
export const MTDS_CARD_SOURCE_CHANNEL = '140309600'

// 会员中心
export const OP_UC_MP_NAME = '会员中心小程序'
export const OP_UC_MP_APPID = 'wx3713b1d8b100b0be'
export const OP_UC_MP_HOME_PAGE = 'pages/discover/Find'
export const CUSTOMER_SOURCE_CHANNEL = '140309603'

// 欧铂丽门户
export const OP_OBOLI_MP_NAME = '欧铂丽门户小程序'
export const OP_OBOLI_MP_APPID = 'wx118c1bf27c2d2d12'
export const OP_OBOLI_MP_HOME_PAGE = 'pages/ouboli/home/Index'
export const OBOLI_SOURCE_CHANNEL = '119345603'

// 欧铂尼甄选
export const OP_OBONI_MP_NAME = '欧铂尼甄选小程序'
export const OP_OBONI_MP_APPID = 'wx04901a6596008288'
export const OP_OBONI_MP_HOME_PAGE = 'pages/main/home/index'
export const OBONI_SOURCE_CHANNEL = '143345550'

// IM小程序
export const OP_DESIGNHOME_MP_NAME = '欧派匠心设计之家小程序'
export const OP_DESIGNHOME_MP_APPID = 'wxac93591b3bc78073'
export const OP_DESIGNHOME_MP_HOME_PAGE = 'pages/index/index'

// IM小程序
export const OP_BROKER_MP_NAME = '超级中介小程序'
export const OP_BROKER_MP_APPID = 'wx3e438cf30a939297'

// 业务域名白名单
export const DOMAIN_URL_WHITE = ['weixin.qq.com', 'localhost:']

// 免登录白名单
export const NO_LOGIN_NEEDED_PAGES = [
  'pages-my/my-account/approved',
  'pages-my/my-account/activation',
  'pages-my/my-account/activationMobile',
  'pages-my/my-account/apply'
]

// 角色模板
export const ROLE_TEMPLATE_LIST = [
  { name: '销售', code: 'xiaoshou', icon: 'icon-daogou' },
  { name: '店长', code: 'dianzhang', icon: 'icon-dianchang' },
  { name: '定制设计师', code: 'sheji', icon: 'icon-sheji' },
  { name: '电商', code: 'dianshang', icon: 'icon-dianshang' },
  { name: '安装售后', code: 'anzhuangshouhou', icon: 'icon-anzhuangshouhou' },
  { name: '家装设计师', code: 'jiazhuangsheji', icon: 'icon-jiazhuangshejishi' },
  { name: '外部装企设计师', code: 'zhuangqisheji', icon: 'icon-waibuzhuangqishejishi' },
  { name: '全部', code: 'quanbu', icon: 'icon-quanbu' }
]
