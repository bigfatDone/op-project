
export const CategoryType = ['CHUGUI', 'YIGUI', 'MUMEN', 'WEIYU'];
export default {
  productQuality: {
    CHUGUI: [
      {
        title: "您认为产品需改善的地方",
        label: "橱柜",
        option: ["门板","柜体","五金配件"],
        type: 'CHECKBOX',
        selected: [],
        textValue: ""
      },
      {
        title: "请告诉我们您遇到的问题",
        label: null,
        option: null,
        type: 'INPUT',
        selected: [],
        textValue: ""
      },
    ],
    YIGUI: [
      {
        title: "您认为产品需改善的地方",
        label: "衣柜",
        option: ["门板","柜体","五金配件"],
        type: 'CHECKBOX',
        selected: [],
        textValue: ""
      },
      {
        title: "请告诉我们您遇到的问题",
        label: null,
        option: null,
        type: 'INPUT',
        selected: [],
        textValue: ""
      },
    ],
    MUMEN: [
      {
        title: "您认为产品需改善的地方",
        label: "木门",
        option: ["门扇","门套","护墙板","五金配件"],
        type: 'CHECKBOX',
        selected: [],
        textValue: ""
      },
      {
        title: "请告诉我们您遇到的问题",
        label: null,
        option: null,
        type: 'INPUT',
        selected: [],
        textValue: ""
      },
    ],
    WEIYU: [
      {
        title: "您认为产品需改善的地方",
        label: "卫浴",
        option: ["浴室柜","淋浴房"],
        type: 'CHECKBOX',
        selected: [],
        textValue: ""
      },
      {
        title: "请告诉我们您遇到的问题",
        label: null,
        option: null,
        type: 'INPUT',
        selected: [],
        textValue: ""
      },
    ]
  },
  mallService: [
    {
      show: false,
      businessType: 'sales',
      title: "销售过程遇到的问题",
      label: null,
      option: [
        "活动/套餐介绍不明","导购态度差",'导购接待不周到','保修/保养介绍问题','产品介绍问题',
        '产品计价不准','导购跟进问题不及时','产品知识不全','定制流程介绍问题','定制流程不熟','导购沟通/协调问题','计价问题','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },
    {
      show: false,
      businessType: 'design',
      title: "设计过程遇到的问题",
      label: null,
      option: [
        '设计人员不理解我的需求','设计无误，但漏下单','设计量尺有误','漏设计','设计尺寸错','出图慢','设计图出现错误/漏设计',
        '产品设计不新颖','设计人员缺乏主见','产品设计不实用','设计态度差','产品设计不美观','设计人员跟进问题不及时',
        '设计未避障碍物','设计沟通/协调问题','生产导致的产品最终呈现效果与预期不符','下单错/漏','设计无误，但错下单','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },{
      show: false,
      businessType: 'deliver',
      title: "送货过程遇到的问题",
      label: null,
      option: [
        '首次安装时产品不全','送货态度差','错货','到货损坏','漏货','合同期内送货，但周期长','送货未预约/难预约','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },{
      show: false,
      businessType: 'install',
      title: "安装过程遇到的问题",
      label: null,
      option: [
        '安装过程拖拉','安装态度差','错装','安装未清理现场/未清理干净','安装后未交付给我验收','安装人员跟进问题不及时','安装造成物品损坏',
        '安装未进行现场清洁','安装不平整','安装现场清洁不彻底','安装工具未带齐','安装未预约/难预约','漏装','安装未穿工服戴鞋套',
        '安装导致的产品最终呈现效果与预期不符','安装缝隙大','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    }],
  mallService2: {
    sales: {
      title: "销售过程遇到的问题",
      label: null,
      option: [
        "活动/套餐介绍不明","导购态度差",'导购接待不周到','保修/保养介绍问题','产品介绍问题',
        '产品计价不准','导购跟进问题不及时','产品知识不全','定制流程介绍问题','定制流程不熟','导购沟通/协调问题','计价问题','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },
    design: {
      title: "设计过程遇到的问题",
      label: null,
      option: [
        '设计人员不理解我的需求','设计无误，但漏下单','设计量尺有误','漏设计','设计尺寸错','出图慢','设计图出现错误/漏设计',
        '产品设计不新颖','设计人员缺乏主见','产品设计不实用','设计态度差','产品设计不美观','设计人员跟进问题不及时',
        '设计未避障碍物','设计沟通/协调问题','生产导致的产品最终呈现效果与预期不符','下单错/漏','设计无误，但错下单','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },
    deliver: {
      title: "送货过程遇到的问题",
      label: null,
      option: [
        '首次安装时产品不全','送货态度差','错货','到货损坏','漏货','合同期内送货，但周期长','送货未预约/难预约','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },
    install: {
      title: "安装过程遇到的问题",
      label: null,
      option: [
        '安装过程拖拉','安装态度差','错装','安装未清理现场/未清理干净','安装后未交付给我验收','安装人员跟进问题不及时','安装造成物品损坏',
        '安装未进行现场清洁','安装不平整','安装现场清洁不彻底','安装工具未带齐','安装未预约/难预约','漏装','安装未穿工服戴鞋套',
        '安装导致的产品最终呈现效果与预期不符','安装缝隙大','其他'
      ],
      type: 'CHECKBOX',
      selected: [],
      textValue: ""
    },
  }
}