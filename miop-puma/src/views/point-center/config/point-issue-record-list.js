export const SearchConfig = {
  formConfig: {
    labelWidth: '100px',
    formItemList: [
      [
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
          type: 'select',
          label: '类型',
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
        label: '类型',
        clearable: true,
        key: 'pointsCategory',
        options: [
          { label: '金豆', value: 'GOLDEN_BEANS' },
          { label: '礼豆', value: 'GIFT_BEANS' },
          { label: 'E豆', value: 'E_CARD_BEANS' },
          { label: '铂丽豆', value: 'OBL_BEANS' },
          { label: '幸运豆', value: 'LUCKY_BEANS' },
        ],
        rules: [{ required: true, message: '请选择' }],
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
        rules: [{ required: true, message: '请选择' }],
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
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'input',
        label: '用户id',
        key: 'userId',
        rules: [{ required: true, message: '请输入' }],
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
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'number',
        label: '积分',
        key: 'points',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'input',
        label: '事件编码',
        key: 'eventCode',
        span: 12,
      },
      {
        type: 'input',
        label: '备注',
        key: 'remark',
        span: 12,
      },
      {
        type: 'switch',
        label: '是否有过期时间',
        key: 'expire',
        span: 12,
      },
    ],
  ],
}

export const extraFormItem = []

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
      name: '类型',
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
      name: '积分',
      key: 'score',
    },
    {
      name: '事件编码',
      key: 'eventCode',
    },
    {
      name: '积分流水号',
      key: 'serialNumber',
    },
    {
      name: '备注',
      key: 'remark',
    },
    {
      name: '过期时间',
      key: 'expireDt',
      type: 'date',
    },
    {
      name: '创建时间',
      key: 'createDt',
      type: 'date',
    },
  ],
}

export const Resource = {
  list: {
    url: '/pointscenter/points/issue/record/page',
    methods: 'post',
    name: '积分发放记录分页列表',
  },
  create: {
    url: '/pointscenter/points/issue',
    methods: 'post',
    name: '发放积分',
    alias: '发放积分',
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
