export default function useElesignData() {
  const templateTypeList = ref([
    { label: '合作协议', value: 'CONTRACT_EXTEND' },
    { label: '对赌协议', value: 'GAMBLE_AGREEMENT' },
    { label: '金钻协议', value: 'GOLD_DIAMOND_AGREEMENT' },
    { label: '借款协议', value: 'LOAN_AGREEMENT' },
    { label: '主体变更协议', value: 'SUBJECT_CHANGE_AGREEMENT' },
    { label: '烈火计划协议', value: 'BLAZING_PLAN_AGREEMENT' },
    { label: '商标授权书', value: 'TRADEMARK_AUTHORIZATION' },
    { label: '函告', value: 'NOTIFY' },
    { label: '承诺书', value: 'PROMISE' },
  ])
  const paramsTypeList = ref([
    { label: '系统字段', value: 'SYSTEM' },
    { label: '公共字段', value: 'PUBLIC' },
    { label: '业务字段', value: 'BUSINESS' },
  ])
  const forbidList = ref([
    { label: '是', value: 1 },
    { label: '否', value: 0 },
  ])
  const statusList = ref([
    { label: '已启用', value: 'ACTIVATED' },
    { label: '已禁用', value: 'DISABLE' },
    { label: '草稿中', value: 'DRAFT' },
  ])
  const deliverStatusList = ref([
    { label: '草稿中', value: 'IN_DRAFT' },
    { label: '待发布', value: 'TO_BE_PUBLISH' },
    { label: '发布终止', value: 'PUBLISH_STOP' },
    { label: '发布中', value: 'IN_PUBLISH' },
    { label: '已发布', value: 'PUBLISHED' },
  ])
  const deliverFlowStatusList = ref([
    { label: '驳回', value: 'REJECT' },
    { label: '审核中', value: 'APPLYING' },
    { label: '办结', value: 'END' },
    { label: '终止', value: 'STOP' },
    { label: '异常', value: 'ERROR', noShow: true },
    { label: '已删除', value: 'DELETED', noShow: true },
  ])
  const sendStatusList = ref([
    { label: '未发送', value: 'NOT' },
    { label: '发送中', value: 'SENDING' },
    { label: '发送成功', value: 'SUCCESS' },
    { label: '发送失败', value: 'FAILURE' },
  ])
  const flowStatusList = ref([
    { label: '签署中', value: 'SIGNING' },
    { label: '签署完成', value: 'SIGNED' },
    { label: '已作废', value: 'CANCEL' },
    { label: '已冻结', value: 'FREEZE' },
    { label: '已拒签', value: 'REJECT' },
    { label: '已过期', value: 'EXPIRED' },
  ])
  const cancelFlowStatusList = ref([
    { label: '签署中', value: 'SIGNING' },
    { label: '签署完成', value: 'SIGNED' },
    { label: '已拒签', value: 'REJECT' },
  ])
  const myFlowStatusList = ref([
    { label: '待我签署', value: 'NOT_PROCESS' },
    { label: '我签署的', value: 'PROCESSED' },
    { label: '已作废的', value: 'CANCEL' },
    { label: '被冻结的', value: 'FREEZE' },
    { label: '已拒签', value: 'REJECT' },
    { label: '已过期', value: 'EXPIRED' },
  ])
  const dataStatusList = ref([
    { label: '已上线', value: 'UP' },
    { label: '已下线', value: 'DOWN' },
  ])
  const nodeList = ref([
    { label: '商场发起资料收集申请', value: 'Activity_064vchw' },
    { label: '管理员审核', value: 'Activity_1b45owo' },
  ])
  const flowStatusOptions = ref([
    { label: '审批中', value: 'APPLYING' },
    { label: '驳回', value: 'REJECT' },
    { label: '异常', value: 'ERROR' },
    { label: '办结', value: 'END' },
    { label: '终止', value: 'STOP' },
  ])
  const modelKey = ref('ZLSJSQ')
  const getListName = (list: any, key: string | number, objKey: string, objNameKey: string) => {
    let name = ''
    const nameObj = list.find((x: any) => x[objKey] === key)
    if (nameObj) name = nameObj[objNameKey]
    return name
  }
  const getFlowCenterParams = (table: any, searchParams: any, condition = 'AND') => {
    const signList = new Set(['LIKE', 'EQ', 'IN', 'LT', 'GT', 'LE', 'GE', 'BETWEEN'])
    const _params: any = {
      formTableName: table,
      selectFieldList: [],
    }
    /**
     * 需要搜索的key
     * 1、{key:value}, 搜索key=value的数据
     * 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
     */
    if (searchParams) {
      for (let key in searchParams) {
        // 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
        if (signList.has(key.toLocaleUpperCase())) {
          if (Object.keys(searchParams[key]).length === 0) continue
          Object.entries(searchParams[key]).forEach(([_key, _value]) => {
            _params.selectFieldList.push({
              fieldName: _key,
              value: typeof _value === 'string' || typeof _value === 'number' ? [_value] : _value,
              queryType: key.toLocaleUpperCase(),
            })
          })
        } else {
          // 1、{key:value}, 搜索key=value的数据
          _params.selectFieldList.push({
            fieldName: key,
            value: Array.isArray(searchParams[key])
              ? searchParams[key]
              : searchParams[key] == null || searchParams[key] == '' || searchParams[key] == undefined
                ? []
                : [searchParams[key]],
            queryType: 'LIKE',
          })
        }
      }
    }
    if (condition === 'AND' || !condition) {
      return _params
    } else {
      const _selectFieldList = _params.selectFieldList
      _params.selectFieldList = [
        {
          queryType: 'OR',
          selectFieldList: _selectFieldList,
        },
      ]
      return _params
    }
  }
  return {
    templateTypeList,
    paramsTypeList,
    forbidList,
    statusList,
    deliverStatusList,
    deliverFlowStatusList,
    sendStatusList,
    flowStatusList,
    cancelFlowStatusList,
    myFlowStatusList,
    dataStatusList,
    nodeList,
    flowStatusOptions,
    modelKey,
    getListName,
    getFlowCenterParams,
  }
}
