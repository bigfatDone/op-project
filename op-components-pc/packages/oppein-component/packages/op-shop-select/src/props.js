/**
 * op-shop-select 门店选择组件
 * @description 本组件一般用于选择门店。
 * @property {String} title 弹窗标题
 * @property {String} placeholder 输入框提示语
 * @property {Boolean} disabled 控制组件是否可编辑
 * @property {Boolean} multiple 是否多选
 * @property {Boolean} isVirtual 是否虚拟门店
 * @property {Object} defaultSearchConfig 搜错参数配置，formItem目前只支持input，select类型，数据格式{
        labelWidth: '100px',
        align: 'right',
        formItem: [
          {
            type: 'input',
            label: '关键字',
            labelWidth: '100px',
            value: null,
            key: 'searchStr',
            placeholder: '999',
            span: 4
          },
          {
            type: 'select',
            label: '品牌',
            key: 'brandName',
            value: null,
            clearable: true,
            multiple: true,
            span: 6,
            options: [
              {
                value: 1,
                label: '1'
              },
            ]
          }
        ]
      }
 * @property {Array} tableHead 表头展示数据，数据格式[
    { label: '商场编码', value: 'id', width: '50' },
  ]
 * @property {Array} value 回显数据，数据格式 [{
      id: '1433633471373139969',
      no: 'S006269',
      name: '卫浴测试',
      simpleName: '卫浴测试',
      orgId: '1433633471373139969'
    }]
 * @property {Function} chooseShopData 返回当前选中的数据(function(getShopData)) getShopData = [{
      id: '1433633471373139969',
      no: 'S006269',
      name: '卫浴测试',
      simpleName: '卫浴测试',
      orgId: '1433633471373139969'
    }]
 * @example <op-shop-select :defaultData="defaultData" :tableHead="tableHead" :defaultSearchConfig="defaultSearchConfig"  @chooseShopData="getShopData" />
 */

export default {
  title: {
    type: String,
    default: '门店选择'
  },
  placeholder: {
    type: String,
    default: '请选择门店'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  multiple: {
    type: Boolean,
    default: true
  },
  defaultSearchConfig: {
    type: Object,
    default: () => ({
      labelWidth: '50px',
      align: 'right',
      formItem: [
        {
          key: 'orgId',
          value: 'c2a6fcf3ba7342729fd0c2c20e420526'
        },
        {
          type: 'input',
          label: '关键字',
          labelWidth: '60px',
          value: null,
          key: 'searchStr',
          placeholder: '999',
          span: 4
        },
        {
          type: 'select',
          label: '品牌',
          key: 'brandName',
          value: null,
          clearable: true,
          multiple: true,
          span: 6,
          options: [
            {
              value: 1,
              label: '1'
            },
            {
              value: 2,
              label: '3'
            }
          ]
        }
      ]
    })
  },
  tableHead: {
    type: Array,
    default: () => [
      { label: '商场编码', value: 'orgNo', width: '50' },
      { label: '商场名称', value: 'orgName', width: '50' },
      { label: '门店编码', value: 'shopNo', width: '50' },
      { label: '门店名称', value: 'shopName', width: '50' },
      { label: '门店地址', value: 'shopLocationAddress', width: '100' }
    ]
  },
  value: {
    type: Array,
    default: () => []
  },
  isVirtual: {
    type: Boolean,
    default: true
  }
}
