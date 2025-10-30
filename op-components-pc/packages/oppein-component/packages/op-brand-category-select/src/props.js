/**
 * op-brand-category-select 品牌品类选择组件
 * @description 本组件一般用于选择品牌品类。
 * @property {String} modal 是否使用模态窗，移动端强制使用
 * @property {String} placeholder 输入框提示语
 * @property {Boolean} disabled 控制组件是否可编辑
 * @property {Boolean} multiple 是否多选
 * @property {Function | null} filtersFunc function(brandCateData): brandCateData, 自定义过滤方法
 * @property {Array} openPannel 使用模态窗交互时，默认展开的折叠栏
 * 
 * @event choose-brand-category 返回当前选中的数据(function(brandCategoryData)) brandCategoryData = [{
    brandId: null,
    brandCode: 'brand_oppein',
    brandName: '欧派',
    categoryId: null,
    categoryCode: 'category_chugui',
    categoryName: '橱柜',
    brandCategoryCode: 'brand_oppein_category_chugui',
    brandCategoryName: '欧派_橱柜'
  }]
 * @example <op-region-select :selection="selection"  @chooseBrandCategoryData="getBrandCategoryData" />
 */

export default {
  modal: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: '请选择'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  multiple: {
    type: Boolean,
    default: false
  },
  value: {
    type: Array,
    default: () => []
  },
  filtersFunc: {
    type: [Function, null],
    default: null
  },
  openPannel: {
    type: Array,
    default: () => []
  },
  onChange: {
    type: Function,
    default: null
  }
}
