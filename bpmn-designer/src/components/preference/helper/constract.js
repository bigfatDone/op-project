

const CONDITION_MAP = {
  ExclusiveGateway: 'XOR',
  InclusiveGateway: 'Inclusive',
  ParallelGateway: '', // 默认并行网关不需要添加id描述
  ComplexGateway: 'Complex',
  EventBasedGateway: 'Event'
}
const CONDITION_VISIABLE_TYPE = [
  'ExclusiveGateway',
  'InclusiveGateway',
  'ComplexGateway',
  'EventBasedGateway'
]

function isConditionVisiable(str) {
  return CONDITION_VISIABLE_TYPE.find(x => str.indexOf(x) !== -1)
}

function canConfigNode(str) {
  const _list = [...CONDITION_VISIABLE_TYPE, 'UserTask']
  return _list.some(x => str.indexOf(x) !== -1)
}

function getConditionIdPrefix(str) {
  const condition = isConditionVisiable(str)
  if(condition) {
    return CONDITION_MAP[condition]
  } else {
    return ''
  }
}

export {
  isConditionVisiable,
  getConditionIdPrefix,

  canConfigNode
}
