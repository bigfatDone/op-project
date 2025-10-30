export const SearchConfig = {
  formConfig: {
    labelWidth: '140px',
    formItemList: [
      [
        {
          type: 'select',
          label: '兑换积分类型',
          clearable: true,
          filterable: true,
          key: 'pointsCategory',
          options: [
            { label: '金豆', value: 'GOLDEN_BEANS' },
            { label: '礼豆', value: 'GIFT_BEANS' },
            { label: 'E豆', value: 'E_CARD_BEANS' },
            { label: '铂丽豆', value: 'OBL_BEANS' },
            { label: '幸运豆', value: 'LUCKY_BEANS' },
          ],
          span: 5,
        },
        {
          type: 'select',
          label: '应用码',
          key: 'appCode',
          clearable: true,
          filterable: true,
          config: {
            label: 'appName',
            value: 'appCode',
          },
          options: [],
          span: 5,
        },
        {
          type: 'select',
          label: '子应用码',
          key: 'subAppCode',
          clearable: true,
          filterable: true,
          combination: {
            key: 'appCode',
            param: 'appCode',
          },
          config: {
            label: 'subAppName',
            value: 'subAppCode',
          },
          options: [],
          span: 5,
        },
        {
          type: 'input',
          label: '用户id',
          clearable: true,
          key: 'userId',
          span: 5,
        },
        {
          type: 'select',
          label: '用户类型',
          clearable: true,
          key: 'userBizType',
          options: [
            { label: 'C端客户', value: 'CUSTOMER' },
            { label: 'B端用户', value: 'USER' },
            { label: 'C端平台身份', value: 'IDENTITY' },
          ],
          span: 5,
        },
        {
          type: 'input',
          label: '消耗积分数量',
          clearable: true,
          key: 'point',
          span: 5,
        },
        {
          type: 'input',
          label: '兑换金额',
          clearable: true,
          key: 'money',
          span: 5,
        },
        {
          label: '开始日期',
          key: 'startTime',
          type: 'date',
          span: 5,
        },
        {
          label: '截止日期',
          key: 'endTime',
          type: 'date',
          span: 5,
        },
      ],
    ],
  },
}

export const FormConfig = {
  labelWidth: '130px',
  formItemList: [
    [
      {
        type: 'select',
        label: '兑换积分类型',
        clearable: true,
        key: 'pointsCategory',
        options: [
          { label: '金豆', value: 'GOLDEN_BEANS' },
          { label: '礼豆', value: 'GIFT_BEANS' },
          { label: 'E豆', value: 'E_CARD_BEANS' },
          { label: '铂丽豆', value: 'OBL_BEANS' },
          { label: '幸运豆', value: 'LUCKY_BEANS' },
        ],
        span: 12,
      },
      {
        type: 'select',
        label: '应用码',
        key: 'appCode',
        clearable: true,
        filterable: true,
        config: {
          label: 'appName',
          value: 'appCode',
        },
        options: [],
        span: 12,
      },
      {
        type: 'select',
        label: '子应用码',
        key: 'subAppCode',
        clearable: true,
        filterable: true,
        options: [],
        combination: {
          key: 'appCode',
          param: 'appCode',
        },
        config: {
          label: 'subAppName',
          value: 'subAppCode',
        },
        span: 12,
      },
      {
        type: 'input',
        label: '用户id',
        key: 'userId',
        span: 12,
      },
      {
        type: 'select',
        label: '用户类型',
        clearable: true,
        key: 'userBizType',
        options: [
          { label: 'C端客户', value: 'CUSTOMER' },
          { label: 'B端用户', value: 'USER' },
          { label: 'C端平台身份', value: 'IDENTITY' },
        ],
        span: 12,
      },
      {
        type: 'number',
        label: '消耗积分数量',
        key: 'point',
        span: 12,
      },
      {
        type: 'input',
        label: '兑换金额',
        key: 'money',
        span: 12,
      },
      {
        type: 'datetime',
        label: '兑换时间',
        key: 'createDt',
        span: 12,
      },
      {
        type: 'switch',
        label: '是否有过期时间',
        key: 'expire',
        span: 12,
      },
      {
        type: 'select',
        label: '状态',
        clearable: true,
        key: 'status',
        options: [
          { label: '处理中', value: 'PROCESSING' },
          { label: '兑换成功', value: 'SUCCESS' },
          { label: '兑换失败', value: 'FAIL' },
        ],
        span: 12,
      },
    ],
  ],
}

export const TableConfig = {
  data: [],
  loading: false,
  updateToFix: 300,
  tableHeader: [
    {
      name: '序号',
      type: 'index',
      width: 50,
    },
    {
      name: '兑换积分类型',
      key: 'pointsCategoryTitle',
    },
    {
      name: '应用码',
      key: 'appCode',
    },
    {
      name: '子应用码',
      key: 'subAppCode',
    },
    {
      name: '用户id',
      key: 'userId',
    },
    {
      name: '用户类型',
      key: 'userBizTypeName',
    },
    {
      name: '消耗积分数量',
      key: 'point',
    },
    {
      name: '兑换金额',
      key: 'money',
    },
    {
      name: '兑换时间',
      key: 'createDt',
      type: 'date',
    },
    {
      name: '状态',
      key: 'status',
      template: (h, props) => {
        let txt
        const options = [
          { label: '处理中', value: 'PROCESSING' },
          { label: '兑换成功', value: 'SUCCESS' },
          { label: '兑换失败', value: 'FAIL' },
        ]
        options.forEach((item) => {
          if (item.value == props.row.status) {
            txt = item.label
          }
        })
        return h('span', txt)
      },
    },
  ],
}

export const extraFormItem = []

export const Resource = {
  list: {
    url: '/pointscenter/redPacketExhcangeRecord/page',
    methods: 'post',
    name: '红包/电子卡兑换明细分页列表',
  },
  read: {
    url: '/pointscenter/redPacketExhcangeRecord/:id/detail',
    methods: 'post',
    name: '红包/电子卡兑换明细详情',
  },
  export: {
    url: '/pointscenter/redPacketExhcangeRecord/export',
    methods: 'post',
    name: '红包/电子卡兑换明细导出',
  },
  customApi: [
    {
      url: '/appcenter/app/subApp/pageCriteriaQuery',
      methods: 'post',
      name: 'subAppCode',
    },
  ],
  optionsApi: [
    {
      url: '/appcenter/app/app/listAll',
      methods: 'get',
      name: 'appCode',
    },
  ],
}
