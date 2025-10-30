export const SearchConfig = {
  formConfig: {
    labelWidth: '100px',
    formItemList: [
      [
        {
          type: 'select',
          label: '电子卡类别',
          clearable: true,
          filterable: true,
          key: 'electronicCardCategory',
          options: [
            { label: '现金红包', value: 'RED_PACKET' },
            { label: '京东E卡', value: 'JD_E_CARD' },
            { label: '京东礼品', value: 'JD_GIFT' },
          ],
          span: 4,
        },
        {
          type: 'input',
          label: '卡号',
          clearable: true,
          key: 'cardNumber',
          span: 4,
        },
        {
          type: 'select',
          label: '状态',
          clearable: true,
          filterable: true,
          key: 'electronicCardStatus',
          options: [
            { label: '初始化未激活', value: 'INACTIVATED' },
            { label: '已激活可使用', value: 'ACTIVATED' },
            { label: '冻结，禁止使用', value: 'FROZEN' },
            { label: '已核销', value: 'VERIFICATION' },
          ],
          span: 4,
        },
        {
          type: 'select',
          label: '金额',
          clearable: true,
          filterable: true,
          key: 'money',
          options: [
            { label: '50', value: 50 },
            { label: '100', value: 100 },
          ],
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
        type: 'select',
        label: '电子卡类别',
        clearable: true,
        filterable: true,
        key: 'electronicCardCategory',
        options: [
          { label: '现金红包', value: 'RED_PACKET' },
          { label: '京东E卡', value: 'JD_E_CARD' },
          { label: '京东礼品', value: 'JD_GIFT' },
        ],
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'input',
        label: '卡号',
        clearable: true,
        key: 'cardNumber',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'select',
        label: '状态',
        clearable: true,
        filterable: true,
        editDisabled: true,
        key: 'electronicCardStatus',
        options: [
          { label: '初始化未激活', value: 'INACTIVATED' },
          { label: '已激活可使用', value: 'ACTIVATED' },
          { label: '冻结，禁止使用', value: 'FROZEN' },
          { label: '已核销', value: 'VERIFICATION' },
        ],
        span: 12,
      },
      {
        type: 'select',
        label: '金额',
        clearable: true,
        filterable: true,
        key: 'money',
        options: [
          { label: '50', value: 50 },
          { label: '100', value: 100 },
        ],
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'datetime',
        label: '过期时间',
        clearable: true,
        key: 'expiryDate',
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'input',
        label: '描述',
        clearable: true,
        key: 'description',
        span: 12,
      },
      {
        type: 'input',
        label: '卡密',
        clearable: true,
        editDisabled: true,
        key: 'secret',
        rules: [{ required: true, message: '请输入' }],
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
      name: '电子卡类别',
      key: 'electronicCardCategory',
      template: (h, props) => {
        let txt
        const options = [
          { label: '现金红包', value: 'RED_PACKET' },
          { label: '京东E卡', value: 'JD_E_CARD' },
          { label: '京东礼品', value: 'JD_GIFT' },
        ]
        options.forEach((item) => {
          if (item.value == props.row.electronicCardCategory) {
            txt = item.label
          }
        })
        return h('span', txt)
      },
    },
    {
      name: '卡号',
      key: 'cardNumber',
    },
    {
      name: '状态',
      key: 'electronicCardStatus',
      template: (h, props) => {
        let txt
        const options = [
          { label: '初始化未激活', value: 'INACTIVATED' },
          { label: '已激活可使用', value: 'ACTIVATED' },
          { label: '冻结，禁止使用', value: 'FROZEN' },
          { label: '已核销', value: 'VERIFICATION' },
        ]
        options.forEach((item) => {
          if (item.value == props.row.electronicCardStatus) {
            txt = item.label
          }
        })
        return h('span', txt)
      },
    },
    {
      name: '金额',
      key: 'money',
    },
    {
      name: '过期时间',
      key: 'expiryDate',
      type: 'date',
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
    url: '/pointscenter/electronicCard/page',
    methods: 'post',
    name: '获取电子卡列表',
  },
  create: {
    url: '/pointscenter/electronicCard/create',
    methods: 'post',
    name: '创建电子卡',
  },
  update: {
    url: '/pointscenter/electronicCard/update',
    methods: 'put',
    name: '修改电子卡',
  },
  read: {
    url: '/pointscenter/electronicCard/:id/detail',
    methods: 'get',
    name: '获取电子卡详情',
  },
  delete: {
    url: '/pointscenter/electronicCard/:id/delete',
    methods: 'delete',
    name: '删除电子卡',
  },
  template: {
    url: '/pointscenter/electronicCard/excel/template',
    methods: 'get',
    name: '电子卡导入模板',
  },
  import: {
    url: '/pointscenter/electronicCard/import',
    methods: 'post',
    name: '导入电子卡',
  },
}
