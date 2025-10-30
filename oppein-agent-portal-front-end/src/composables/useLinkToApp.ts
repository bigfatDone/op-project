import { computed, ref } from 'vue'
import { getToken } from '@/utils/browser'
import { useUserStore } from '@/store/modules/user'
import { SUB_APP_CODE } from '@/constant/system'

const URL_MAP = {
  study: import.meta.env.VITE_STUDY_URL as string,
  massp: import.meta.env.VITE_ASSP_URL as string,
  ai: import.meta.env.VITE_AI_URL as string,
  oop: import.meta.env.VITE_OOP_URL as string,
  kf: import.meta.env.VITE_KF_URL as string,
}

export enum MARKET_LIFE_CYCLE {
  JOIN = 'join',
  OPEN_SHOP = 'openShop',
  CLOSE_SHOP = 'closeShop',
  ON_BUSINESS = 'onBusiness',
  SERVER_SUPPORT = 'serverSupport',
  AFTER_SALE = 'afterSale',
}

interface AppGroup {
  groupName: string
  groupKey: string
  appList: AppInfo[]
}

export interface AppInfo {
  [x: string]: any
  name: string
  groupName?: string
  url?: string
  iconClass?: string
  svgClass?: string
  color?: string
  headerSort?: number
  tokenKey?: string
  classify?: string[]
  accountType?: 'oppein' | 'agent'
  isCommonlyUsedApp?: Boolean
}

export interface LifeCycleModule {
  name: string
  lifeCycle: MARKET_LIFE_CYCLE[]
  descriptions: Record<string, string>
  desc?: string
  url?: string
  code?: string
  iconClass?: string
  svgClass?: string
  color?: string
  buttonList?: {
    name: string
    url: string
    classify?: string[]
    accountType?: 'oppein' | 'agent'
    lifyCycle?: MARKET_LIFE_CYCLE
    code?: string
  }[]
}

const LIFE_CYCLE_MODULE_LIST = ref<LifeCycleModule[]>([
  {
    name: '招商管理系统',
    lifeCycle: [MARKET_LIFE_CYCLE.JOIN],
    descriptions: {
      [MARKET_LIFE_CYCLE.JOIN]: '敬请期待',
    },
    buttonList: [],
  },
  {
    name: '点将平台',
    lifeCycle: [MARKET_LIFE_CYCLE.OPEN_SHOP, MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.OPEN_SHOP]:
        '店面选址后，可申请展示设计点将支持(新开/整改/换样/翻新)，并自动生成快速建店项目',
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '为经销商提供自助点将服务，一对一的专家指导，全面支持商场发展及赋能增效，包括：培训、主动营销、展示设计、新模式推广、市场推广、整装、拎包等各类点将业务',
    },
    iconClass: 'icon-ASSPdianjiang',
    color: '#fca718',
    buttonList: [
      {
        name: '发起点将',
        url: URL_MAP.massp + '/selectDjScondition',
        lifyCycle: MARKET_LIFE_CYCLE.ON_BUSINESS,
        code: 'button_create_dj',
      },
      {
        name: '发起点将',
        url: URL_MAP.massp + '/selectDjScondition',
        lifyCycle: MARKET_LIFE_CYCLE.OPEN_SHOP,
        // classify: ['!OP-YG0', '!OP-CG0', '!OP-DJG1'],
        code: 'button_create_dj',
      },
      {
        name: '我要点将',
        url: URL_MAP.massp + '/selectDjListNew?classify=OP-YG0&djType=ZSSJDJ',
        lifyCycle: MARKET_LIFE_CYCLE.OPEN_SHOP,
        // classify: ['OP-YG0'],
        code: 'button_create_dj1',
      },
      {
        name: '我要点将',
        url: URL_MAP.massp + '/selectDjListNew?classify=OP-CG0&djType=ZSSJDJ',
        lifyCycle: MARKET_LIFE_CYCLE.OPEN_SHOP,
        // classify: ['OP-CG0'],
        code: 'button_create_dj2',
      },
      {
        name: '我要点将',
        url: URL_MAP.massp + '/selectDjListNew?classify=OP-DJG1&djType=ZSSJDJ',
        lifyCycle: MARKET_LIFE_CYCLE.OPEN_SHOP,
        // classify: ['OP-DJG1'],
        code: 'button_create_dj3',
      },
      {
        name: '查看点将进度',
        url: URL_MAP.massp + '/myDjRequestList',
        code: 'button_my_djlist',
      },
    ],
  },
  {
    name: '快速建店',
    lifeCycle: [MARKET_LIFE_CYCLE.OPEN_SHOP],
    descriptions: {
      [MARKET_LIFE_CYCLE.OPEN_SHOP]:
        '辅助商场快速开店：平面图设计、样品方案确认及下单扣款、施工图确认及完成施工，快速达到试营业标准，并完成验收',
    },
    buttonList: [
      {
        name: '快速建店',
        url: URL_MAP.massp + '/appOverdueingProject',
        code: 'button_ksjd',
      },
      {
        name: '查看建店进度',
        url: URL_MAP.massp + '/appOverdueingProject',
        code: 'button_ckjjjd',
      },
    ],
  },
  {
    name: '经销商退出管理',
    lifeCycle: [MARKET_LIFE_CYCLE.CLOSE_SHOP],
    descriptions: {
      [MARKET_LIFE_CYCLE.CLOSE_SHOP]: '为经销商退出申请',
    },
    url: URL_MAP.massp + '/groupInvestment/dealerExitManage',
    code: 'button_jxstcgl_home',
    buttonList: [
      {
        name: '发起退出',
        url: URL_MAP.massp + '/groupInvestment/dealerExitProcess',
        lifyCycle: MARKET_LIFE_CYCLE.CLOSE_SHOP,
        code: 'button_jxstcgl_fqtc',
      },
      {
        name: '查看申请进度',
        url: URL_MAP.massp + '/groupInvestment/dealerExitRecord',
        lifyCycle: MARKET_LIFE_CYCLE.CLOSE_SHOP,
        code: 'button_jxstcgl_cksqjd',
      },
    ],
  },
  {
    name: 'MTDS账号开通',
    lifeCycle: [MARKET_LIFE_CYCLE.OPEN_SHOP],
    descriptions: {
      [MARKET_LIFE_CYCLE.OPEN_SHOP]:
        '搭建部门、虚拟门店(关联实体门店)，配置岗位、角色及人员信息。可登陆 https://mtds.oppein.com 后找到【组织权限管理】，选择对应菜单进行操作',
    },
    buttonList: [],
  },
  {
    name: '学习平台',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    iconClass: 'icon-oupaixuetang',
    color: '#FF7F07',
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '千余师资倾心打造多岗位万余线上课程，新人培训、专业提升，应知应会，创新学习成长工具',
    },
    buttonList: [
      {
        name: '欧派学院',
        url: URL_MAP.study + '/threeClassifyStudy',
        // classify: ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OB-OBL1', 'OP-GF1', 'OP-DG0'],
        // accountType: 'oppein',
        code: 'button_opxy',
      },
      {
        name: '知学堂',
        url: URL_MAP.study + '/knowSchoolStudy',
        code: 'button_studyzxt',
      },
      {
        name: '超级导购',
        url: URL_MAP.study + '/YX/courseDetail?detailId=1550046688863846400',
        code: 'button_cjdg',
      },
      {
        name: '企微教程',
        url: URL_MAP.study + '/YX/courseDetail?detailId=1469171073877540864',
        code: 'button_qwjc',
      },
      {
        name: '软件教程',
        url: URL_MAP.study + '/mtdsSoftwareTutorials',
        code: 'button_rjjc',
      },
      {
        name: '小狸知到',
        url: URL_MAP.study + '/oboliStudy',
        // classify: ['OB-OBL1'],
        code: 'button_xlzd',
        // accountType: 'oppein',
      },
      {
        name: '学E通',
        url: 'https://h5.oppein.com/studyyigui1582768049277/studyyigui.html#/?fromH5=yes',
        // classify: ['OP-JSMC0'],
        code: 'button_xyt',
        // accountType: 'oppein',
      },
      {
        name: '全案美家',
        url: URL_MAP.study + '/ruanzhuangStudy',
        // classify: ['OP-RZ0'],
        code: 'button_mjxy',
        // accountType: 'oppein',
      },
      {
        name: '小尼学堂',
        url: URL_MAP.study + '/mumenStudy',
        // classify: ['OP-OBN0', 'OP-MM0'],
        code: 'button_xnxt',
        // accountType: 'oppein',
      },
      {
        name: '工学院',
        url: URL_MAP.study + '/gongchengStudy',
        // classify: ['OP-GC0'],
        code: 'button_gxy',
        // accountType: 'oppein',
      },
      {
        name: '家品宝典',
        url: URL_MAP.study + '/jiapinExam',
        // classify: ['OP-JPDQ0'],
        code: 'button_jpbd',
        // accountType: 'oppein',
      },
      {
        name: 'E橙学院',
        url: 'https://api-phx.yunxuetang.cn/sso/Oppein/sso',
        // classify: ['OP-BNS0'],
        code: 'button_ycxy',
        // accountType: 'oppein',
      },
      {
        name: 'CAXA家装',
        url: URL_MAP.study + '/YX/courseDetail?detailId=1645719718187036672',
        code: 'button_caxajz',
      },
      {
        name: '外贸学习平台',
        url: 'https://h5.oppein.com/studyyigui1607583851272/studyyigui.html#/?fromH5=yes',
        // accountType: 'oppein',
        code: 'button_wmxxpt',
      },
      {
        name: '培训签到',
        url: URL_MAP.oop + '/training/index',
        // accountType: 'oppein',
        code: 'button_pxqd',
      },
    ],
  },
  {
    name: '营销补贴',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '按集团发布的制度，申请填报集团广告补贴、装修/样品补贴、卖场补贴、促销活动补贴、其他各类补贴',
    },
    iconClass: 'icon-butieshenbao',
    color: '#2b82fc',
    buttonList: [
      {
        name: '补贴申报',
        url: URL_MAP.massp + '/marketSubsidy',
        code: 'button_yxbtbtsb',
      },
    ],
  },
  {
    name: '拎包系统',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    iconClass: 'icon-op-fwd',
    color: '#fa9131',
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '集团下发/自主报备战略/非战略多种地产物业的拎包项目，分批次跟进精装/毛坯样板房交楼进度和提交审核',
    },
    buttonList: [
      {
        name: '拎包项目',
        url: URL_MAP.ai + '/reportCenter/#/pages/reportCenter/handbagManage/handbagList',
        code: 'button_lbxm',
      },
      {
        name: '待办流程',
        url: URL_MAP.ai + '/reportCenter/#/pages/reportCenter/handbagManage/todoProcess',
        code: 'button_dblc',
      },
    ],
  },
  {
    name: '装企报备',
    iconClass: 'icon-op-fwd',
    color: '#fa9131',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '集团战略/第三方合作装企线上快速报备，可申请变更/延期/续签/删除/验收，并精准统计装企订单数据，可登陆电脑端 https://mtds.oppein.com 后找到【第三方管理】-【装企项目管理】查看装企项目',
    },
    buttonList: [],
  },
  {
    name: '促销物料填报',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '集团不定期开展各种主题促销活动，可按方案政策要求部署和执行活动，活动设计物料相关图片和信息资料填报',
    },
    iconClass: 'icon-butieshenbao',
    color: '#2b82fc',
    buttonList: [
      {
        name: '欧铂丽营销活动',
        url: 'https://h5.oppein.com/salessubsidy1594099803084/salessubsidy.html#/?fromH5=yes',
        // classify: ['OB-OBL1'],
      },
      {
        name: '促销物料填报',
        url:
          URL_MAP.massp +
          '/activetyReport?typeId=1371713989482381312&activityType=1&classify=OP-YG0&flowReportType=6&flow=OPYGCXWLTBLC',
        // classify: ['OP-YG0'],
        code: 'button_cxwltb1',
      },
      {
        name: '促销物料填报',
        url:
          URL_MAP.massp +
          '/activetyReport?typeId=1371713989482381312&activityType=1&classify=OP-CG0&flowReportType=6&flow=OPCGCXWLTBLC',
        // classify: ['OP-CG0'],
        code: 'button_cxwltb2',
      },
      {
        name: '促销物料填报',
        url:
          URL_MAP.massp +
          '/activetyReport?typeId=1371713989482381312&activityType=1&classify=OP-DJG1&flowReportType=6&flow=OPDJGCXWLTBLC',
        // classify: ['OP-DJG1'],
        code: 'button_cxwltb3',
      },
      {
        name: '欧铂尼促销物料',
        url:
          URL_MAP.massp +
          '/activetyReport?typeId=1371713989482381312&activityType=1&classify=OP-MM0&flowReportType=6&flow=OPMMCXWLTBLC',
        // classify: ['OP-MM0'],
        code: 'button_obncxwl',
      },
    ],
  },
  {
    name: '补贴督查',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '经销商投放广告后，须按欧派客服督导部稽查要求拍照备案，提前备案方能申请广告补贴',
    },
    iconClass: 'icon-shenpi',
    color: '#00b47c',
    buttonList: [
      {
        name: '我要备案',
        url: URL_MAP.massp + '/supervisor',
        code: 'button_wyba',
      },
    ],
  },
  {
    name: '设计师分级',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]: '如对设计师质量分级存疑，可快速申请调整设计师质量分级',
    },
    svgClass: 'desingerLevel',
    color: '#00b47c',
    buttonList: [
      {
        name: '调整分级',
        url: URL_MAP.massp + '/marketActivityFill?flowKey=ZDSJSDJTZ&name=终端设计师等级调整',
        code: 'button_tzfj',
      },
      {
        name: '查看调整进度',
        url: URL_MAP.massp + '/marketSubsidyReport',
        code: 'button_cktzjd',
      },
    ],
  },
  {
    name: 'CAXA账号开通',
    lifeCycle: [MARKET_LIFE_CYCLE.ON_BUSINESS],
    descriptions: {
      [MARKET_LIFE_CYCLE.ON_BUSINESS]:
        '给设计师开通设计软件账号，可登陆电脑端 https://mtds.oppein.com 后找到【设计账号权限费用管理】-【设计账号开通管理】新增订单',
    },
    buttonList: [],
  },
  {
    name: '合作协议书',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]: '可查看过往续签合同的详情，可查阅并签订待签署的合同',
    },
    buttonList: [
      {
        name: '我已签署',
        url: URL_MAP.massp + '/myEleSignature',
        code: 'button_wyqs',
      },
      {
        name: '待我签署',
        url: URL_MAP.massp + '/waitMyEleSignature',
        code: 'button_dwqs',
      },
    ],
  },
  {
    name: '通知公告',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    iconClass: 'icon-tongzhigonggao',
    color: '#fe622e',
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]:
        '可查看集团各部门发布的营销管理、产品工艺、制度下发、违规通报、培训调查等通知或告示',
    },
    buttonList: [
      {
        name: '查看通告',
        url:
          URL_MAP.ai + '/mtdsBusiness/#/pages/mtdsBusiness/messages/index?tabSelected=noticeList',
        code: 'button_cktg',
      },
    ],
  },
  {
    name: '函告通知',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]: '查阅事业部发布的各类营销管理通知函告，并确认回执',
    },
    iconClass: 'icon-tongzhigonggao1',
    color: '#e0620d',
    buttonList: [
      {
        name: '去确认',
        url: URL_MAP.massp + '/notifyLetter',
        code: 'button_hgtzqqr',
      },
    ],
  },
  {
    name: '集团制度',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]: '查阅集团或营销事业部发布的终端制度',
    },
    iconClass: 'icon-tongzhigonggao',
    color: '#fe622e',
    buttonList: [
      {
        name: '查看集团制度',
        url: URL_MAP.ai + '/mtdsBusiness/#/pages/mtdsBusiness/regulation/index',
        code: 'button_ckjtzd',
      },
    ],
  },
  {
    name: '购买征订',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]:
        '可申报事业部发布的宣传物料、销售道具、手册书籍等征订活动',
    },
    iconClass: 'icon-shenbao',
    color: '#ea9518',
    buttonList: [
      {
        name: '我要征订',
        url: URL_MAP.massp + '/marketInformationFeedback',
        code: 'button_wyzd',
      },
    ],
  },
  {
    name: '申报稽核',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]:
        '欧派零售A模式的家装店和整装店的开店可申请申报与稽核审批流程',
    },
    iconClass: 'icon-shenpi',
    color: '#00b47c',
    buttonList: [
      {
        name: '申报稽核',
        url: URL_MAP.massp + '/commonReport',
        code: 'button_sbjh',
      },
    ],
  },
  {
    name: '经销商反馈建议',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]:
        '如对现系统有建议或者意见，可填写具体事项告知集团方，集团方会定期查看与解决您的问题',
    },
    buttonList: [
      {
        name: '经销商反馈建议',
        url:
          URL_MAP.ai +
          '/feedback/#/pages/feedback/feedbackApply?categoryType=feedback_complaint&channelType=assp__channel&applicationType=business',
        code: 'button_jxsfkyjqfk',
      },
    ],
  },
  {
    name: '千分考核看板',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]: '可查看经营考核看板得分情况，排行榜等',
    },
    iconClass: 'icon-fenghuolaobankanban',
    color: '#f1770e',
    buttonList: [
      {
        name: '查看',
        url: URL_MAP.ai + '/baconBoard/#/assessBoard/cabinetDealer/cabinet',
        // classify: ['OP-YG0'],
        code: 'button_qfkhkbck_yg0',
      },
      {
        name: '查看',
        url: URL_MAP.ai + '/baconBoard/#/assessBoard/closetDealer/closet',
        // classify: ['OP-CG0'],
        code: 'button_qfkhkbck_cg0',
      },
    ],
  },
  {
    name: '老板看板',
    lifeCycle: [MARKET_LIFE_CYCLE.SERVER_SUPPORT],
    descriptions: {
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]:
        '可查看当前商场的定单数，净回款，合同单数，合同业绩，库存单等业绩指标，排行榜，渠道来源等',
    },
    iconClass: 'icon-fenghuolaobankanban',
    color: '#f1770e',
    buttonList: [
      {
        name: '查看',
        url: URL_MAP.ai + '/baconBoard/#/home',
        code: 'button_lbkbck',
      },
    ],
  },
  {
    name: '客户支持中心',
    lifeCycle: [MARKET_LIFE_CYCLE.AFTER_SALE],
    descriptions: {
      [MARKET_LIFE_CYCLE.AFTER_SALE]:
        '欧派官方客户服务平台，协助经销商及时处理消费者反馈的报装报修、服务纠纷、升级投诉等售后问题，提升消费者满意度',
    },
    iconClass: 'icon-yewuyuanbaobei',
    color: '#4fb181',
    buttonList: [
      {
        name: '去处理',
        url: URL_MAP.massp + '/consumerService',
        code: 'button_qcl',
      },
      {
        name: '电器报装',
        url: URL_MAP.massp + '/newConsumerServiceApply/CDBH?type=install',
        code: 'button_dqbz',
      },
      {
        name: '电器报修',
        url: URL_MAP.massp + '/newConsumerServiceApply/CDBH?type=sales',
        code: 'button_dqbx',
      },
      {
        name: '电器报装/报修进度',
        url: URL_MAP.massp + '/newConsumerServiceList/CDBH',
        code: 'button_dqbhbxbz',
      },
    ],
  },
  // {
  //   name: '订单查询',
  //   lifeCycle: [MARKET_LIFE_CYCLE.AFTER_SALE],
  //   descriptions: {
  //     [MARKET_LIFE_CYCLE.AFTER_SALE]:
  //       '可查询已传单的客户工厂订单信息、服务单信息、订单进度、特殊申请流程进度、以及物流&发货信息',
  //   },
  //   iconClass: 'icon-dingdanchaxun',
  //   color: '#fca718',
  //   buttonList: [
  //     {
  //       name: '订单查询',
  //       url: URL_MAP.ai + '/wxwork/#/pages-my/order-query/index',
  //     },
  //   ],
  // },
  {
    name: '安装打卡',
    lifeCycle: [MARKET_LIFE_CYCLE.AFTER_SALE],
    descriptions: {
      [MARKET_LIFE_CYCLE.AFTER_SALE]:
        '协助商场管理报装安装业务，可对师傅进行派单、现场打卡、上传安装效果图、完成服务评价等',
    },
    iconClass: 'icon-anzhuangqingdan',
    color: '#FC9153',
    buttonList: [
      {
        name: '安装管理',
        url: 'weixin://dl/business/?appid=wx40520b8af519725b&path=pages/login/login',
        code: 'button_azgl',
      },
    ],
  },
  {
    name: '安装质量反馈',
    lifeCycle: [MARKET_LIFE_CYCLE.AFTER_SALE],
    descriptions: {
      [MARKET_LIFE_CYCLE.AFTER_SALE]:
        '安装现场如遇问题可扫码快速处理，支持遗留申请、快速改制，确保客户问题快速解决闭环。',
    },
    svgClass: 'fankui',
    color: '#FC9153',
    buttonList: [
      {
        name: '去反馈',
        url: URL_MAP.massp + '/new/qualityFeedback/index',
        code: 'button_azzlfkqfk',
      },
      {
        name: '反馈列表',
        url: URL_MAP.massp + '/new/qualityFeedback/list',
        code: 'button_fklb',
      },
    ],
  },
  {
    name: '遗留申报',
    lifeCycle: [MARKET_LIFE_CYCLE.AFTER_SALE],
    descriptions: {
      [MARKET_LIFE_CYCLE.AFTER_SALE]:
        '已传单的订单可申请新增遗留单下单，也可以对遗留问题进行特殊流程申请',
    },
    iconClass: 'icon-yiliushenbao',
    color: '#2b82fc',
    buttonList: [
      {
        name: '去申报',
        url: URL_MAP.ai + '/approval/#/pages/approval/legacyDeclare',
        code: 'button_qsb',
      },
      {
        name: '申报列表',
        url: URL_MAP.ai + '/approval/#/pages/approval/legacyApplyList',
        code: 'button_sblb',
      },
    ],
  },
])

export const APP_LIST = ref<AppInfo[]>([
  {
    name: '拎包系统',
    groupName: '集团申报',
    url:
      URL_MAP.ai +
      '/wxwork/#/pages/wxwork/myAppList?menuId=1544271753478361089&parentId=1315856334785761281&applicationType=business&fromH5=yes',
    iconClass: 'icon-op-fwd',
    color: '#fa9131',
  },
  {
    name: '活动物料填报',
    groupName: '集团申报',
    url:
      URL_MAP.ai +
      '/wxwork/#/pages/wxwork/myAppList?menuId=1315963948551000065&parentId=1315856334785761281',
    iconClass: 'icon-butieshenbao',
    color: '#2b82fc',
  },
  {
    name: '补贴督查',
    groupName: '集团申报',
    url: URL_MAP.massp + '/supervisor',
    iconClass: 'icon-shenpi',
    color: '#00b47c',
  },
  {
    name: '营销补贴',
    groupName: '集团申报',
    url: URL_MAP.massp + '/marketSubsidy',
    iconClass: 'icon-butieshenbao',
    color: '#2b82fc',
    headerSort: 2,
    svgClass: 'butie',
  },
  // {
  //   name: '待办任务',
  //   groupName: '集团申报',
  //   url: URL_MAP.massp + '/vMarketingTaskCenter',
  //   iconClass: 'icon-daibanrenwu1',
  //   color: '#2b82fc',
  // },
  {
    name: '欧派学院',
    groupName: '学习中心',
    url: URL_MAP.study + '/threeClassifyStudy',
    iconClass: 'icon-oupaixuetang',
    color: '#FF7F07',
    headerSort: 1,
    svgClass: 'study',
    classify: ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OB-OBL1', 'OP-GF1', 'OP-DG0'],
    accountType: 'oppein',
  },
  {
    groupName: '学习中心',
    name: '知学堂',
    url: URL_MAP.study + '/knowSchoolStudy',
    svgClass: 'zhixuetang',
    color: '#2b82fc',
  },
  {
    name: '企微教程',
    groupName: '学习中心',
    url: URL_MAP.study + '/YX/courseDetail?detailId=1469171073877540864',
    iconClass: 'icon-op-fwd',
    color: '#fa9131',
  },
  {
    name: '超级导购教程',
    groupName: '学习中心',
    url: URL_MAP.study + '/YX/courseDetail?detailId=1550046688863846400',
    iconClass: 'icon-peixunxinxi',
    color: '#fa9131',
  },
  {
    name: '软件教程',
    groupName: '学习中心',
    url: URL_MAP.study + '/mtdsSoftwareTutorials',
    iconClass: 'icon-xinxihuajiaocheng',
    color: '#fca718',
    headerSort: 1,
    svgClass: 'study',
  },
  {
    name: '小狸知到',
    groupName: '学习中心',
    url: URL_MAP.study + '/oboliStudy',
    iconClass: 'icon-iconxiaolizhidao-li-07',
    color: '#ee7c1c',
    classify: ['OB-OBL1'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    name: '学E通',
    groupName: '学习中心',
    url: 'https://h5.oppein.com/studyyigui1582768049277/studyyigui.html#/?fromH5=yes',
    iconClass: 'icon-xueEtong',
    color: '#fca718',
    classify: ['OP-JSMC0'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    name: '美家学院',
    groupName: '学习中心',
    url: URL_MAP.study + '/ruanzhuangStudy',
    iconClass: 'icon-quanwumeijiaanli-195',
    color: '#00c0f0',
    classify: ['OP-RZ0'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    name: '小尼学堂',
    groupName: '学习中心',
    url: URL_MAP.study + '/mumenStudy',
    iconClass: 'icon-caifuxuetang',
    color: '#00b47c',
    classify: ['OP-OBN0', 'OP-MM0'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    name: '工学院',
    groupName: '学习中心',
    url: URL_MAP.study + '/gongchengStudy',
    iconClass: 'icon-gongxueyuan',
    color: '#E5632B',
    classify: ['OP-GC0'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    name: '家品宝典',
    groupName: '学习中心',
    url: URL_MAP.study + '/jiapinExam',
    iconClass: 'icon-xuexiicon-07',
    color: '#ff8b15',
    classify: ['OP-JPDQ0'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    name: 'E橙学院',
    groupName: '学习中心',
    url: 'https://api-phx.yunxuetang.cn/sso/Oppein/sso',
    iconClass: 'icon-EC-TC_huaban1-copy-copy',
    color: '#ffa500',
    classify: ['OP-BNS0'],
    headerSort: 1,
    svgClass: 'study',
    accountType: 'oppein',
  },
  {
    groupName: '学习中心',
    name: 'CAXA家装',
    url: URL_MAP.study + '/YX/courseDetail?detailId=1645719718187036672',
    iconClass: 'icon-op-fwd',
    color: '#fa9131',
  },
  {
    groupName: '学习中心',
    name: '外贸学习平台',
    url: 'https://h5.oppein.com/studyyigui1607583851272/studyyigui.html#/?fromH5=yes',
    accountType: 'oppein',
    iconClass: 'icon-Exuetang',
    color: '#2b82fc',
  },
  {
    groupName: '学习中心',
    name: '培训签到',
    iconClass: 'icon-peixunqiandao',
    color: '#00b47c',
    url: URL_MAP.oop + '/training/index',
    accountType: 'oppein',
  },
  {
    name: '点将平台',
    groupName: '点将平台',
    url: URL_MAP.massp + '/home',
    iconClass: 'icon-ASSPdianjiang',
    color: '#fca718',
    headerSort: 3,
    svgClass: 'dianjiang',
  },
  {
    name: '通知公告',
    groupName: '集团互通',
    url: URL_MAP.ai + '/mtdsBusiness/#/pages/mtdsBusiness/messages/index?tabSelected=noticeList',
    iconClass: 'icon-tongzhigonggao',
    color: '#fe622e',
  },
  {
    name: '集团制度',
    groupName: '集团互通',
    url: URL_MAP.ai + '/mtdsBusiness/#/pages/mtdsBusiness/regulation/index',
    iconClass: 'icon-tongzhigonggao',
    color: '#fe622e',
  },
  {
    name: '函告通知',
    groupName: '集团互通',
    url: URL_MAP.massp + '/notifyLetter',
    iconClass: 'icon-tongzhigonggao1',
    color: '#e0620d',
  },
  {
    name: '物料征订',
    groupName: '集团互通',
    url: URL_MAP.massp + '/marketInformationFeedback',
    iconClass: 'icon-shenbao',
    color: '#ea9518',
  },
  {
    name: '合同签署通知',
    groupName: '集团互通',
    url: URL_MAP.massp + '/eleSignature',
    iconClass: 'icon-tongzhigonggao1',
    color: '#e0620d',
  },
  {
    name: '衣柜店面看板',
    groupName: '数据中心',
    url: URL_MAP.massp + '/yiguiShopInfo',
    iconClass: 'icon-yiguidianmianxinxi-196',
    color: '#4480f0',
  },
  {
    name: '遗留申报',
    groupName: '客服中心',
    url: URL_MAP.ai + '/approval/#/pages/approval/legacyDeclare',
    iconClass: 'icon-yiliushenbao',
    color: '#2b82fc',
  },
  {
    name: '遗留申报列表',
    groupName: '客服中心',
    url: URL_MAP.ai + '/approval/#/pages/approval/legacyApplyList',
    iconClass: 'icon-yishenbiao',
    color: '#fe622e',
  },
  {
    name: '客户支持',
    groupName: '客服中心',
    url: URL_MAP.massp + '/consumerService',
    iconClass: 'icon-yewuyuanbaobei',
    color: '#4fb181',
    headerSort: 4,
    svgClass: 'kf',
  },
  // {
  //   name: '订单查询',
  //   groupName: '客服中心',
  //   url: URL_MAP.ai + '/wxwork/#/pages-my/order-query/index',
  //   iconClass: 'icon-dingdanchaxun',
  //   color: '#fca718',
  // },
  {
    name: '安装打卡',
    groupName: '客服中心',
    url: URL_MAP.massp + '/constructionPunch',
    iconClass: 'icon-anzhuangqingdan',
    color: '#FC9153',
  },
  {
    name: '安装质量反馈',
    groupName: '客服中心',
    url: URL_MAP.massp + '/qualityFeedback/index',
    color: '#FC9153',
    svgClass: 'fankui',
  },
  {
    name: '橱柜千分考核',
    groupName: '数据中心',
    url: URL_MAP.ai + '/baconBoard/#/assessBoard/cabinetDealer/cabinet?Oauth2-AccessToken=',
    iconClass: 'icon-chuguijingyingkaohekanban',
    color: '#00b47c',
    classify: ['OP-CG0'],
    tokenKey: 'Oauth2-AccessToken',
  },
  {
    name: '衣柜千分考核',
    groupName: '数据中心',
    url: URL_MAP.ai + '/baconBoard/#/assessBoard/closetDealer/closet?Oauth2-AccessToken=',
    iconClass: 'icon-yiguijingyingkaohekanban',
    color: '#00b47c',
    classify: ['OP-YG0'],
    tokenKey: 'Oauth2-AccessToken',
  },
  {
    name: '老板看板',
    groupName: '数据中心',
    url: URL_MAP.ai + '/baconBoard/#/home',
    iconClass: 'icon-fenghuolaobankanban',
    color: '#f1770e',
    tokenKey: 'Oauth2-AccessToken',
  },
])

/**
 *  app路由跳转方法
 */
export function useLinkToApp() {
  /**
   * app跳转
   * @param path
   */
  const linkToApp = (path: string) => {
    const token = getToken()
    const appItem = APP_LIST.value.find(item => item.url?.indexOf(path) !== -1)
    const sign = path.indexOf('?') !== -1 ? '&' : '?'
    let _path = ''
    if (appItem?.tokenKey) {
      _path = path + (token ? `${sign}${appItem.tokenKey}=${token}` : '')
    } else {
      _path = path + (token ? `${sign}token=${token}` : '')
    }

    // 学习平台的链接需要传fromUrl才能正常返回
    // @pageToPage :为了识别在app中是从云派跳转到assp、学习平台。为了处理assp和学习平台返回到云派的逻辑
    if (_path.indexOf(URL_MAP.study) !== -1 || _path.indexOf(URL_MAP.massp) !== -1) {
      _path = _path + '&fromUrl=' + encodeURIComponent(location.href) + '&pageToPage=1'
    }
    _path += `&opSourceCode=${SUB_APP_CODE}`
    location.href = _path
  }

  return {
    linkToApp,
  }
}

export function useAppList() {
  const userSotre = useUserStore()

  /**
   * classify 数组值存在两种情况:是和否，(是：OP-YG0，否：!OP-YG0)
   */
  function judgeClassify(classifys?: string[]) {
    if (!classifys) {
      return true
    }
    const notClassifyList = classifys.filter(item => item.indexOf('!') !== -1)
    const hasClassifyList = classifys.filter(item => item.indexOf('!') === -1)
    let flag = false
    if (hasClassifyList && hasClassifyList.length > 0) {
      flag = hasClassifyList.some(item => userSotre.belongClassify.includes(item))
    }
    if (notClassifyList && notClassifyList.length > 0) {
      flag = !notClassifyList.some(item => userSotre.belongClassify.includes(item.replace('!', '')))
    }
    return flag
  }

  /**
   *  获取非智能模式的app列表
   * @returns
   */
  const getLinkList = computed(() => {
    const appListFilterByClassify = APP_LIST.value.filter(item => {
      if (userSotre.isOppein) {
        if (item.accountType === 'oppein') {
          return true
        } else if (item.classify) {
          return judgeClassify(item.classify)
        } else {
          return true
        }
      } else if (userSotre.isAgent) {
        if (item.classify) {
          return judgeClassify(item.classify)
        } else {
          return !item.accountType || item.accountType != 'oppein'
        }
      }
    })
    const appGroupList: AppGroup[] = []
    const groupMap: Record<string, AppGroup> = {}
    appListFilterByClassify.forEach(app => {
      const groupName = app.groupName || '其他'
      if (!groupMap[groupName]) {
        groupMap[groupName] = {
          groupName,
          groupKey: groupName,
          appList: [],
        }
        appGroupList.push(groupMap[groupName])
      }
      groupMap[groupName].appList.push(app)
    })
    return appGroupList
  })

  /**
   * 获取只能模式模块列表
   */
  const getIntelAppList = (lifeCycle: MARKET_LIFE_CYCLE) => {
    const list = LIFE_CYCLE_MODULE_LIST.value.filter(item => item.lifeCycle.includes(lifeCycle))
    const _val = JSON.parse(JSON.stringify(list)) as LifeCycleModule[]
    _val.forEach(item => {
      item.desc = item.descriptions[lifeCycle]

      item.buttonList = item.buttonList
        ?.filter(button => {
          if (userSotre.isOppein) {
            console.log(1)
            if (button.accountType === 'oppein') {
              return true
            } else if (button.classify) {
              return judgeClassify(button.classify)
            } else {
              return true
            }
          } else if (userSotre.isAgent) {
            if (button.classify) {
              console.log(3)
              return judgeClassify(button.classify)
            } else {
              return !button.accountType || button.accountType != 'oppein'
            }
          }
        })
        .filter(x => {
          if (x.lifyCycle) {
            return x.lifyCycle === lifeCycle
          }
          return true
        })
    })
    return _val
  }
  const intelAppList = computed(() => {
    return {
      [MARKET_LIFE_CYCLE.JOIN]: getIntelAppList(MARKET_LIFE_CYCLE.JOIN),
      [MARKET_LIFE_CYCLE.OPEN_SHOP]: getIntelAppList(MARKET_LIFE_CYCLE.OPEN_SHOP),
      [MARKET_LIFE_CYCLE.CLOSE_SHOP]: getIntelAppList(MARKET_LIFE_CYCLE.CLOSE_SHOP),
      [MARKET_LIFE_CYCLE.ON_BUSINESS]: getIntelAppList(MARKET_LIFE_CYCLE.ON_BUSINESS),
      [MARKET_LIFE_CYCLE.SERVER_SUPPORT]: getIntelAppList(MARKET_LIFE_CYCLE.SERVER_SUPPORT),
      [MARKET_LIFE_CYCLE.AFTER_SALE]: getIntelAppList(MARKET_LIFE_CYCLE.AFTER_SALE),
    }
  })
  const lifeCycle = ref(MARKET_LIFE_CYCLE.ON_BUSINESS)

  /**
   *  获取个人收藏的app列表
   *  TODO: 暂时写死
   * @returns
   */
  const getHeaderAppList = computed(() => {
    // 这里欧派学堂只有第一第二第三事业部有，后续要根据用户所属事业线来判断具体的学习平台入口
    const headerList = APP_LIST.value.filter(item => item.headerSort)
    console.log(8998)
    // 根据当前用户事业线过滤所拥有的应用
    const filterByClassify = headerList.filter(item => {
      console.log(2222)
      if (userSotre.isOppein) {
        if (item.accountType === 'oppein') {
          console.log(222)

          return true
        } else if (item.classify) {
          console.log(1)
          return item.classify.some(c => userSotre.belongClassify.includes(c))
        } else {
          console.log(3)

          return true
        }
      } else if (userSotre.isAgent) {
        if (item.classify) {
          return item.classify.some(c => userSotre.belongClassify.includes(c))
        } else {
          return !item.accountType || item.accountType != 'oppein'
        }
      }
    })

    // 排序
    const sortHeaders = filterByClassify.sort((a, b) => a.headerSort! - b.headerSort!)
    // 每一个排序只保留一个app
    const headersApps = sortHeaders.reduce((prev: AppInfo[], cur) => {
      const exist = prev.find(x => x.headerSort === cur.headerSort)
      if (!exist) {
        prev.push(cur)
      }
      return prev
    }, [])

    return headersApps
  })

  return {
    getLinkList,
    intelAppList,

    getIntelAppList,
    getHeaderAppList,
    lifeCycle,
  }
}
