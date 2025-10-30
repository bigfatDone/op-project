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
        {
          type: 'input',
          label: '事件编码',
          clearable: true,
          key: 'eventCode',
          span: 5,
        },
        {
          type: 'select',
          label: '是否启用',
          clearable: true,
          filterable: true,
          key: 'enabled',
          options: [
            { label: '开启', value: true },
            { label: '关闭', value: false },
          ],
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
        rules: [
          {
            required: true,
            message: '请选择',
          },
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
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'input',
        label: '单次触发积分',
        key: 'singleTriggerPoint',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'select',
        label: '次数限制周期',
        clearable: true,
        key: 'countLimitPeriod',
        options: [
          { label: '终生', value: 'LIFE' },
          { label: '年', value: 'YEAR' },
          { label: '月', value: 'MONTH' },
          { label: '日', value: 'DAY' },
          { label: '周', value: 'WEEK' },
        ],
        rules: [
          {
            required: true,
            regulate: (form) => {
              return form['limitCount']
            },
            message: '请选择',
          },
        ],
        span: 12,
      },
      {
        type: 'input',
        label: '限制次数',
        key: 'limitCount',
        min: 0,
        span: 12,
      },
      {
        type: 'select',
        label: '人数限制周期',
        clearable: true,
        key: 'personLimitPeriod',
        options: [
          { label: '终生', value: 'LIFE' },
          { label: '年', value: 'YEAR' },
          { label: '月', value: 'MONTH' },
          { label: '日', value: 'DAY' },
          { label: '周', value: 'WEEK' },
        ],
        rules: [
          {
            required: true,
            regulate: (form) => {
              return form['limitCount']
            },
            message: '请选择',
          },
        ],
        span: 12,
      },
      {
        type: 'input',
        label: '事件编码',
        key: 'eventCode',
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'input',
        label: '限制人数',
        key: 'limitPerson',
        min: 0,
        span: 12,
      },
      {
        type: 'input',
        label: '总积分上限',
        key: 'totalPointLimit',
        min: 0,
        span: 12,
      },
      {
        type: 'radio',
        label: '触发模式',
        key: 'triggerMode',
        options: [
          { label: '单次', value: 'SINGLE' },
          { label: '连续', value: 'RUNNING' },
        ],
        rules: [{ required: true, message: '请选择' }],
        span: 12,
      },
      {
        type: 'switch',
        label: '是否前端展示',
        key: 'show',
        span: 12,
      },
      {
        type: 'switch',
        label: '是否有过期时间',
        key: 'expire',
        span: 12,
      },
      {
        type: 'switch',
        label: '是否启用规则',
        key: 'limit',
        span: 12,
      },
      {
        type: 'input',
        label: '最小连续天数',
        key: 'minRunningDays',
        min: 0,
        rules: [
          {
            required: true,
            regulate: (form) => {
              return form['triggerMode'] == 'RUNNING'
            },
            message: '请输入',
          },
        ],
        span: 12,
      },
      {
        type: 'input',
        label: '连续触发倍数',
        key: 'runningTriggerMultiple',
        min: 0,
        rules: [
          {
            required: true,
            regulate: (form) => {
              return form['triggerMode'] == 'RUNNING'
            },
            message: '请输入',
          },
        ],
        span: 12,
      },
      {
        type: 'number',
        label: '排序',
        key: 'priority',
        min: 0,
        rules: [{ required: true, message: '请输入' }],
        span: 12,
      },
      {
        type: 'input',
        label: '规则描述',
        key: 'description',
        span: 12,
      },
      {
        type: 'switch',
        label: '是否启用',
        key: 'enabled',
        span: 12,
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
      name: '事件编码',
      key: 'eventCode',
    },
    {
      name: '优先级',
      key: 'priority',
    },
    {
      name: '是否启用',
      key: 'enabled',
      template: (h, props) => {
        const switchHandle = (value, props) => {
          const _this = props._self
          if (value) {
            _this
              .getData('/pointscenter/pointIssueRule/:id/enable', 'put', {
                id: props.row.id,
              })
              .then(() => {
                _this.$message.success('启用成功')
                _this.$emit('search')
              })
          } else {
            _this
              .getData('/pointscenter/pointIssueRule/:id/disable', 'put', {
                id: props.row.id,
              })
              .then(() => {
                _this.$message.success('禁用成功')
                _this.$emit('search')
              })
          }
        }
        return <el-switch value={props.row.enabled} onChange={(value) => switchHandle(value, props)}></el-switch>
      },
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
    url: '/pointscenter/pointIssueRule/pageCriteriaQuery',
    methods: 'post',
    name: '积分发放规则列表',
  },
  create: {
    url: '/pointscenter/pointIssueRule/create',
    methods: 'post',
    name: '新增积分发放规则',
  },
  update: {
    url: '/pointscenter/pointIssueRule/modify',
    methods: 'put',
    name: '修改积分发放规则',
  },
  read: {
    url: '/pointscenter/pointIssueRule/:id/get',
    methods: 'get',
    name: '根据ID查询积分发放规则',
  },
  delete: {
    url: '/pointscenter/pointIssueRule/:id/delete',
    methods: 'delete',
    name: '删除积分发放规则',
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
