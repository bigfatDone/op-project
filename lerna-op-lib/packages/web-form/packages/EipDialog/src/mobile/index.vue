<template>
  <div class="inputs">
    <div
      v-if="inputWriteable"
      style="width: 100%"
      class="el-select"
      @click="showDialog"
      v-dynamic-options="{ cache: true }"
    >
      <div
        v-if="inputVal && !hideInput"
        class="el-select__tags"
        ref="tagSpans"
        :style="{ width: 'calc(100% - ' + inputSuffixWidth + 'px)' }"
      >
        <span>
          <span class="el-tag el-tag--info el-tag--small" @click.stop>
            <span class="el-select__tags-text">{{ inputVal }}</span>
            <i class="el-tag__close el-icon-close" @click="removeSelect()"></i>
          </span>
        </span>
      </div>
      <el-button type="primary" size="mini" v-if="hideInput" style="border-radius: 3px">
        <i
          :class="this.custdialog.icon ? 'el-input__icon ' + this.custdialog.icon : 'el-input__icon icon-department'"
          :style="{
            fontSize: '17px',
            lineHeight: inputSuffixHeight + 'px',
          }"
        ></i
        >{{ custdialog.name }}</el-button
      >
      <div class="el-input el-input--suffix" v-else>
        <input
          type="text"
          readonly="readonly"
          v-validate="inputValidate"
          v-model="inputVal"
          :name="inputName"
          autocomplete="off"
          class="el-input__inner"
          :placeholder="placeholder"
          :style="{ height: inputSuffixHeight + 'px' }"
        />
        <span ref="inputSuffix" class="el-input__suffix">
          <span class="el-input__suffix-inner">
            <el-button slot="append" type="info" size="mini">
              <i
                :class="
                  this.custdialog.icon ? 'el-input__icon ' + this.custdialog.icon : 'el-input__icon icon-department'
                "
                :style="{
                  fontSize: '17px',
                  lineHeight: inputSuffixHeight + 'px',
                }"
              ></i
              >{{ custdialog.name }}</el-button
            >
          </span>
        </span>
      </div>
    </div>
    <ht-field-tail :writeable.sync="writeable" :fieldName="inputName" :inputValue="inputVal" />
    <span v-if="!inputWriteable">
      <span
        v-if="inputVal && !hideInput"
        class="el-tag el-tag--info el-tag--small"
        style="margin-right: 8px"
        @click.stop
      >
        <span class="el-select__tags-text">{{ inputVal }}</span>
      </span>
    </span>
    <!-- 弹出层 -->
    <van-popup v-model="customDialogShow" position="bottom" :style="{ height: '80%' }" closeable :close="dialogCancel">
      <div class="shopPopup">
        <div class="loading" v-if="loading"><van-loading /></div>
        <template v-if="inputSearchField.length != 0">
          <van-search
            v-for="item in inputSearchField"
            class="searchShop"
            :key="item.field"
            :placeholder="title"
            v-model="queryParam[item.field]"
            :clearable="true"
            @search="search"
          />
        </template>
        <div v-else class="placeholder"></div>
        <div class="shopList">
          <van-pull-refresh v-model="refreshing" @refresh="onRefresh" style="padding: 0 10px">
            <van-list
              v-model="loading"
              :finished="finished"
              finished-text="没有更多了"
              :immediate-check="false"
              @load="onLoad"
            >
              <van-radio-group v-model="selectIndex">
                <van-cell-group>
                  <van-cell
                    v-for="(item, index) in dialogData"
                    :key="index"
                    :title="item[displayfield[0].field]"
                    clickable
                    @click="selectData(item, index)"
                  >
                    <template #right-icon>
                      <van-radio :name="index" disabled />
                    </template>
                  </van-cell>
                </van-cell-group>
              </van-radio-group>
              <div v-if="!dialogData.length" class="noData">当前暂无数据</div>
            </van-list>
          </van-pull-refresh>
        </div>
        <div class="shopFooter">
          <div class="confirmBtn" @click.stop="dialogConfirm">确定</div>
        </div>
      </div>
    </van-popup>
  </div>
</template>
<script>
import Vue from 'vue'
import utils from '@/core/utils.js'
import CustomQuery from '@/bus/CustomQuery.js'
import hotentUtils from '@/core/hotent-ui-util.js'
import {
  Search,
  RadioGroup,
  Radio,
  Cell,
  CellGroup,
  Loading,
  Button,
  PullRefresh,
  Toast,
  List,
  Notify,
  Popup,
} from 'vant'
Vue.use(Search)
Vue.use(Radio)
Vue.use(RadioGroup)
Vue.use(Cell)
Vue.use(CellGroup)
Vue.use(Loading)
Vue.use(Button)
Vue.use(PullRefresh)
Vue.use(Toast)
Vue.use(List)
Vue.use(Notify)
Vue.use(Popup)

export default {
  name: 'eip-dialog',
  props: ['validate', 'value', 'name', 'permission', 'custdialog', 'placeholder', 'hideInput'],
  data() {
    return {
      searchValue: '',
      inputSuffixHeight: 30,
      loading: false,
      writeable: true,
      inputSuffixWidth: 0,
      title: '',
      displayfield: [], //显示字段
      relatedConfig: {}, // 关联查询的配置
      customDialogShow: false,
      dialogData: [],
      selectIndex: '', // 选中下标
      selectRadio: '', // 选中数据
      field: '',
      queryParam: {},
      searchConditions: [], // 查询列表, type: 1参数输入  2固定值 3关联表单字段
      showPage: false, // 展示翻页
      pagination: {
        pageNo: 1,
        pageSize: 20,
      }, // 翻页
      refreshing: false,
      finished: false,
    }
  },
  watch: {
    selectIndex: function (newV, oldV) {
      if (newV !== oldV) {
        this.selectRadio = this.dialogData[newV]
      }
    },
  },
  computed: {
    inputVal: {
      get: function () {
        return this.value
      },
    },
    // 允许编辑
    inputWriteable: function () {
      return this.writeable ? utils.getWriteable(this.permission) : this.writeable
    },
    inputValidate: function () {
      var validateObj = this.$store.state.webFormIndex.validate
      return utils.addRequiredOrNot(this.permission, this.validate, validateObj, this)
    },
    inputName: function () {
      let labeldesc = ''
      if (
        this.$slots &&
        this.$slots.labeldesc &&
        this.$slots.labeldesc[0].children &&
        this.$slots.labeldesc[0].children[0].text
      ) {
        labeldesc = this.$slots.labeldesc[0].children[0].text
        return this.name ? this.name : utils.getName() + '-' + labeldesc
      } else {
        return this.name ? this.name : utils.getName()
      }
    },
    inputSearchField() {
      return (this.searchConditions || []).filter(item => item.type == 1)
    },
  },
  created() {
    // 动态选项所绑定的关联查询返回了关联查询
    this.$on('dynamic-options:update', this.dynamicOptionResponse)
    this.$validator = this.$root.$validator
  },
  mounted() {
    //获取对话框按钮名称宽度
    if (this.$refs.inputSuffix) {
      this.inputSuffixWidth = this.$refs.inputSuffix.offsetWidth + 1
    }
  },
  methods: {
    // 动态加载选项
    dynamicLoadOption: function (alias) {
      this.$emit('dynamic-options:load', alias, {}, true)
    },
    // 动态关联查询配置
    dynamicOptionResponse: function (alias, data) {
      if (this.custdialog.custDialog.alias === alias) {
        this.relatedConfig = data
        // 获取查询参数
        this.displayfield = JSON.parse(data.resultField)
        // const relatedConditions = this.isArray(
        //   this.relatedConfig.conditionField
        //     ? JSON.parse(this.relatedConfig.conditionField)
        //     : []
        // )
        const customConditions = this.isArray(this.custdialog.custDialog.conditions)
        this.searchConditions = customConditions
        this.getDQuery()
        this.getListData()
      }
    },
    // 初始化参数
    getDQuery: function () {
      this.searchConditions.forEach(item => {
        // type=1，输入参数
        if (item.type == 1 && this.queryParam[item.field] === undefined) {
          this.$set(this.queryParam, item.field, item.defaultValue)
          // type=3，绑定表单字段
        } else if (item.type == 3) {
          const type = hotentUtils.BoPathType(item.bind)
          const _val = hotentUtils.getValueByConfigKey(this, item, 'bind', type === 'main')
          this.$set(this.queryParam, item.field, _val)
        }
      })
    },
    // 打开弹框
    showDialog(item) {
      this.title = this.custdialog.name + (this.inputName.split('-')[1] || '')
      const alias = this.custdialog.custDialog.alias
      if (!alias) {
        Toast.fail({
          duration: 3000,
          message: '对话框别名【' + alias + '】不存在！',
          className: 'start-toast-style',
        })
        return
      }
      this.customDialogShow = true
      if (this.displayfield.length > 0) {
        this.getDQuery()
        this.getListData()
        return
      }
      this.dynamicLoadOption(alias)
    },
    //重置
    reset: function () {
      this.queryParam = {}
      this.getDQuery()
      this.search()
    },
    onRefresh() {
      this.pagination.pageNo = 1
      this.finished = false
      this.loading = true
      this.refreshing = false
      this.onLoad()
    },
    onLoad() {
      this.showPage && this.getListData()
    },
    //查询
    search: function () {
      this.pagination.pageNo = 1
      this.getListData()
    },
    // 获取列表数据
    getListData: function () {
      this.loading = true
      const params = this.translateQuery(this.queryParam)
      CustomQuery._doQuery(this.relatedConfig, { ...params, ...this.pagination }, '2')
        .then(res => {
          if (res.pageResult && res.pageResult.pageNo) {
            this.showPage = true
          }
          if (this.pagination.pageNo == 1) {
            this.dialogData = res.records
          } else {
            this.dialogData = this.dialogData.concat(res.records)
          }
          if (
            (res.records && res.records.length == 0) ||
            res.records.length < this.pagination.pageSize ||
            !(res.pageResult && res.pageResult.pageNo)
          ) {
            //数据全部加载完成
            this.finished = true
          } else {
            this.finished = false
            this.pagination.pageNo += 1
          }
          // 初始化选中项
          this.initSelect()
        })
        .finally(() => {
          this.loading = false
        })
    },
    initSelect: function () {
      let value
      if (this.custdialog.custDialog.selectConfig) {
        value = this.inputVal
      } else {
        value =
          typeof this.inputVal === 'string' && this.inputVal.length > 0 ? JSON.parse(this.inputVal) : this.inputVal
      }
      this.dialogData.forEach((item, index) => {
        if (this.custdialog.custDialog.selectConfig) {
          if (value === item[this.custdialog.custDialog.selectConfig]) {
            this.selectRadio = item
            this.selectIndex = index
          }
        } else {
          let status = true
          this.displayfield.forEach(field => {
            console.log(item[field.field], value[field.field])
            // 已选中值不匹配上
            if (item[field.field] !== value[field.field]) {
              status = false
            }
          })
          if (status) {
            this.selectRadio = item
            this.selectIndex = index
          }
        }
      })
    },
    selectData(item, index) {
      this.selectRadio = item
      this.selectIndex = index
    },
    removeSelect: function () {
      this.selectIndex = ''
      this.selectRadio = ''
      this.$emit('input', '')
      this.handleValidate()
    },
    // 确定
    dialogConfirm: function () {
      if (!this.selectRadio) {
        Toast.fail({
          duration: 3000,
          message: this.title,
          className: 'start-toast-style',
        })
        return
      }
      this.customDialogShow = false
      const setValueConfig = this.custdialog.custDialog.setValueConfig
      // 设置回填
      if (setValueConfig && setValueConfig.length > 0) {
        setValueConfig.forEach(item => {
          hotentUtils.setValueByConfigKey(this, item, 'value', this.selectRadio[item.key])
        })
      }
      let select
      if (this.custdialog.custDialog.selectConfig) {
        select = this.selectRadio[this.custdialog.custDialog.selectConfig]
      } else {
        select = {}
        this.displayfield.forEach(item => {
          select[item.field] = this.selectRadio[item.field]
        })
        select = JSON.stringify(select)
      }
      this.$emit('input', select)
      this.handleValidate()
    },
    //取消按钮
    dialogCancel: function () {
      this.customDialogShow = false
      this.queryParam = {}
      this.pagination.pageNo = 1
      this.getDQuery()
      this.selectIndex = ''
      this.selectRadio = ''
    },
    placeholderText: function (name) {
      return '请输入' + name + '查询'
    },
    // 转译查询条件
    translateQuery: function (param) {
      let query = {}
      this.searchConditions.forEach(item => {
        let value
        // type: 2 固定参数
        if (item.type == 2) {
          value = item.defaultValue
        } else {
          value = param[item.field] ? param[item.field] : null
        }
        this.$set(query, item.field, value ? this.filterType(item.valueType, value) : undefined)
      })
      return query
    },
    handleValidate: function () {
      this.$nextTick(() => {
        this.$validator.validate('custom-form.' + this.inputName)
      })
    },
    filterType: function (type, value) {
      return type === 'array' ? [value] : value
    },
    isArray: function (data) {
      return Array.isArray(data) ? data : []
    },
    // 对话框数据时间戳转换为时间
    formatterTime: function (row, column) {
      let key = column.property
      let val = row[key]
      let label = column.label
      if (typeof val === 'number' && (val + '').length === 13 && label.indexOf('时间') > -1) {
        return utils.formatDate(val)
      } else {
        return val
      }
    },
  },
}
</script>
<style lang="scss" scoped>
::v-deep .el-dialog__header {
  padding: 20px;
}
::v-deep .el-button--mini {
  padding: 0px 15px;
  font-size: 12px;
  border-radius: 3px;
  height: 100%;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}
::v-deep .el-button--info {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #c0c4cc;
}
::v-deep .el-input__suffix {
  position: absolute;
  height: 100%;
  right: 0px !important;
  top: 0;
  text-align: center;
  color: #c0c4cc;
  -webkit-transition: all 0.3s;
  transition: all 0.3s;
  pointer-events: none;
}
.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

.shopPopup {
  display: flex;
  flex-direction: column;
  height: 80vh;
}
.searchShop {
  height: 54px;
  z-index: 99;
}
.placeholder {
  height: 35px;
  z-index: 99;
  background-color: white;
}
.shopList {
  flex: 2;
  /*height: calc(100% - 54px);*/
  overflow: scroll;
}
.shopFooter {
  padding: 10px 16px;
  border-top: 1px solid #eee;
}
.currentShop {
  color: #ff976a;
}
.confirmBtn {
  display: flex;
  width: 100%;
  height: 50px;
  background: #ff976a;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #fff;
}
.loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.noData {
  padding: 10px;
  color: #666;
  text-align: center;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
.shopPopup ::v-deep .van-cell__title,
.shopFooter {
  text-align: left;
}
.shopPopup ::v-deep .van-radio--disabled .van-icon {
  background-color: #fff;
}
.shopPopup ::v-deep .disabled {
  color: gray;
  background-color: #f8f8f8;
}
.shopPopup .disabled ::v-deep .van-radio--disabled .van-icon {
  background-color: rgb(233, 233, 233);
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
</style>
<style>
.start-toast-style {
  width: 50%;
}
</style>
