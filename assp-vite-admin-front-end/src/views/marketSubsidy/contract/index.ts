export const classifyMap = [
  {
    code: 'OP-YG0',
    extendCode: ['OP-YG0'],
    name: '欧派营销第一事业部',
    flowAppend: 'ONE',
  },
  {
    code: 'OP-CG0',
    extendCode: ['OP-CG0', 'OP-WY0'],
    name: '欧派营销第二事业部',
    flowAppend: 'TWO',
  },
  {
    code: 'OP-DJG1',
    extendCode: ['OP-DJG1', 'OP-DJG-RH1'],
    name: '欧派营销第三事业部',
    flowAppend: 'THREE',
  },
]

export const mergeCategoryMap = [
  {
    label: '全部品类',
    value: '',
  },
  {
    label: '厨房',
    value: 'OP-CG0',
  },
  {
    label: '卫浴',
    value: 'OP-WY0',
  },
  {
    label: '整家',
    value: 'OP-YG0',
  },
  {
    label: '整装大家居',
    value: 'OP-DJG1',
  },
  {
    label: '零售大家居',
    value: 'OP-DJG-RH1',
  },
]

export const fixedClassify = ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OP-MM0', 'OB-OBL1', 'OP-RZ0', 'OP-JSMC0']

export const BUTIE_TYPE = {
  4: '广告补贴',
  9: '装修/样品补贴',
  10: '卖场补贴',
  11: '通用补贴(集团)',
  12: '通用补贴(经销商)',
  13: '调整补贴',
  14: '特批申请',
}

export const FLOW_CENTER_STATUS = {
  APPLYING: '审批中',
  REJECT: '驳回',
  ERROR: '异常',
  END: '办结',
  STOP: '终止',
}

export const BPM_STATUS_OPTIONS = [
  {
    label: '未触发',
    value: '',
  },
  {
    label: '-',
    value: '0',
  },
  {
    label: '未同步',
    value: '1',
  },
  {
    label: '成功',
    value: '2',
  },
  {
    label: '失败',
    value: '3',
  },
]
