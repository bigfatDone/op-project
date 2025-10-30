export const SearchConfig = {
  formConfig: {
    labelWidth: '140px',
    formItemList: [
      [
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
          key: 'totalScore',
          span: 5,
        },
        {
          type: 'input',
          label: '第三方平台订单号',
          clearable: true,
          key: 'orderNo',
          span: 5,
        },
        {
          type: 'input',
          label: '积分流水号',
          clearable: true,
          key: 'serialNumber',
          span: 5,
        },
      ],
    ],
  },
}

export const FormConfig = {
  labelWidth: '140px',
  formItemList: [
    [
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
        key: 'totalScore',
        span: 12,
      },
      {
        type: 'select',
        label: '礼品兑换渠道',
        clearable: true,
        key: 'channel',
        options: [{ label: '京东', value: 'JD' }],
        span: 12,
      },
      {
        type: 'input',
        label: '第三方平台订单号',
        key: 'orderNo',
        span: 12,
      },
      {
        type: 'select',
        label: '状态',
        clearable: true,
        key: 'status',
        options: [
          { label: '初始(未支付)', value: 'UNPAY' },
          { label: '支付成功', value: 'PAY_SUCCESS' },
          { label: '支付失败', value: 'PAY_FAIL' },
          { label: '订单取消', value: 'CANCEL' },
          { label: '订单取消已返回积分', value: 'CANCEL_RETURN_POINT' },
        ],
        span: 12,
      },
      {
        type: 'datetime',
        label: '第三方平台下单时间',
        key: 'orderTime',
        span: 12,
      },
      {
        type: 'input',
        label: '积分订单流水号',
        key: 'serialNumber',
        span: 12,
      },
      {
        type: 'datetime',
        label: '兑换时间',
        key: 'createDt',
        span: 12,
      },
      {
        type: 'input',
        label: '备注',
        key: 'remark',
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
      key: 'totalScore',
    },
    {
      name: '礼品兑换渠道',
      key: 'channelName',
    },
    {
      name: '第三方平台订单号',
      key: 'orderNo',
    },
    {
      name: '第三方平台订单状态',
      key: 'statusName',
    },
    {
      name: '第三方平台下单时间',
      key: 'orderTime',
      type: 'date',
    },
    {
      name: '积分订单流水号',
      key: 'serialNumber',
    },
    {
      name: '兑换时间',
      key: 'createDt',
      type: 'date',
    },
  ],
}

export const extraFormItem = []

export const Resource = {
  list: {
    url: '/pointscenter/pointsExchangeOrder/page',
    methods: 'post',
    name: '礼品兑换明细分页列表',
  },
  read: {
    url: '/pointscenter/pointsExchangeOrder/:id/detail',
    methods: 'post',
    name: '红包/电子卡兑换明细详情',
  },
  export: {
    url: '/pointscenter/pointsExchangeOrder/export',
    methods: 'post',
    name: '礼品兑换明细导出',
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
