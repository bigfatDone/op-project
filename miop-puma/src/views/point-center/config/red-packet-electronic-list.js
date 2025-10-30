export const SearchConfig = {
  formConfig: {
    labelWidth: '100px',
    formItemList: [
      [
        {
          type: 'input',
          label: '名称',
          clearable: true,
          key: 'name',
          span: 4,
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
          span: 4,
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
          span: 4,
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
          span: 4,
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
        type: 'input',
        label: '名称',
        clearable: true,
        key: 'name',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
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
        combination: {
          key: 'appCode',
          param: 'appCode',
        },
        config: {
          label: 'subAppName',
          value: 'subAppCode',
        },
        options: [],
        span: 12,
      },
      {
        type: 'input',
        label: '描述',
        key: 'description',
        span: 12,
      },
      {
        type: 'number',
        label: '金额',
        key: 'money',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'number',
        label: '积分',
        key: 'point',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'number',
        label: '限制兑换次数限制',
        key: 'limitCount',
        span: 12,
      },
      {
        type: 'input',
        label: '排序',
        key: 'sort',
        span: 12,
      },
      {
        type: 'img',
        label: '封面',
        key: 'files',
        span: 24,
      },
    ],
  ],
}

export const extraFormItem = [
  {
    type: 'datetime',
    label: '创建时间',
    key: 'createDt',
    disabled: true,
    span: 12,
  },
  {
    type: 'input',
    label: '创建人',
    key: 'creator',
    disabled: true,
    span: 12,
  },
]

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
      name: '名称',
      key: 'name',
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
      name: '描述',
      key: 'description',
    },
    {
      name: '金额',
      key: 'money',
    },
    {
      name: '积分',
      key: 'point',
    },
    {
      name: '限制兑换次数限制',
      key: 'limitCount',
    },
    {
      name: '排序',
      key: 'sort',
    },
    {
      name: '创建时间',
      key: 'createDt',
      type: 'date',
    },
    {
      name: '最后更新时间',
      key: 'lastUpdateDt',
      type: 'date',
    },
  ],
}

export const Resource = {
  list: {
    url: '/pointscenter/redPacket/pageCriteriaQuery',
    methods: 'post',
    name: '红包列表',
  },
  create: {
    url: '/pointscenter/redPacket/create',
    methods: 'post',
    name: '创建红包',
  },
  update: {
    url: '/pointscenter/redPacket/modify',
    methods: 'put',
    name: '修改红包',
  },
  read: {
    url: '/pointscenter/redPacket/:id/get',
    methods: 'get',
    name: '获取红包详情',
  },
  delete: {
    url: '/pointscenter/redPacket/:id/delete',
    methods: 'delete',
    name: '删除红包',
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
