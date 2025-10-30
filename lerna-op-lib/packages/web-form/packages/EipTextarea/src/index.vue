<template>
  <div class="inputs" ref="inputs" :style="{ textAlign: textAlign }">
    <ht-input
      :width="width"
      style="width: 100%"
      size="small"
      :validate="inputValidate"
      :name="inputName"
      :placeholder="placeholder ? placeholder : '请输入内容'"
      v-model="inputVal"
      :ref="this.atter"
      type="textarea"
      :rows="4"
      :disabled="isInputEdit == 'true' ? true : false"
      v-if="!isEditor && type != 'property-text'"
      :permission="permission_sub"
    ></ht-input>
    <!-- <span v-if="type=='property-text' &&!isEditor && permission_sub!='n'" v-html="inputVal"></span> -->
    <op-editor
      :ref="this.atter + 'richText'"
      v-if="isEditor && permission_sub != 'n'"
      v-model="inputVal"
      :width="initialFrameWidth ? initialFrameWidth + 'px' : '100%'"
      :height="initialFrameHeight ? initialFrameHeight : '300'"
      :readonly="readonly"
      :atter="`${atter}_s`"
    ></op-editor>
    <!--用来控制富文本校验-->
    <ht-input
      size="small"
      :validate="inputValidate"
      :permission="permission_sub"
      :name="inputName"
      v-if="isEditor"
      v-model="inputVal"
      :ref="this.atter"
      v-show="false"
      type="input"
    ></ht-input>
  </div>
</template>

<script>
import utils from '@/core/utils.js'
import OpEditor from '@/components/common/WangEditor'
import { Base64 } from 'js-base64'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import row_read_only from '@/mixins/row-read-only.js'
import elementDate from 'element-ui/lib/utils/date'
export default {
  components: {
    OpEditor,
  },
  name: 'eip-textarea',
  props: [
    'validate',
    'value',
    'name',
    'permission',
    'atter',
    'type',
    'initialFrameHeight',
    'initialFrameWidth',
    'placeholder',
    'isEditor',
    'noToolbar',
    'isInputEdit',
    'textValue',
    'precision',
    'textAlign',
  ],
  mixins: [sub_pio_mixin, row_read_only], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      config_text: {
        initialFrameHeight: 50,
        UEDITOR_HOME_URL: window.location.origin + '/' + window.location.pathname.split('/')[1] + '/static/ueditor/',
        toolbars: [],
        elementPathEnabled: false, //是否启用元素路径，默认是true显示
        wordCount: false, //是否开启字数统计
        // 初始容器宽度
        initialFrameWidth: '100%',
        zIndex: 99,
        enableAutoSave: false,
        readonly: true,
      },
      width: '100%',
      unwatchAry: [],
      newValidate: null,
      data: {},
    }
  },
  methods: {
    setRichText(val) {
      this.$refs[this.atter + 'richText'].setText(val)
    },
    getObjectValue(text, t, v) {
      let start = ''
      let end = ''
      if (!text && v) {
        return v
      }
      //start = text.substring(0, text.indexOf("{"));
      //end = text.substring(text.lastIndexOf("}") + 1, text.length);
      let val2 = text.substring(text.indexOf('{') + 2, text.indexOf('}')).split('.')
      if (val2.length == 1) {
        return text
      }
      let rtn = ''
      let regVal = null
      let reg = /\{\{[.\d\w]+\}\}/
      let check = new RegExp('[\u4e00-\u9fa5]')
      //从左到右遍历text，将匹配到的bo数据替换到返回值中
      while ((regVal = reg.exec(text)) != null) {
        rtn += text.substr(0, regVal.index)
        let val = regVal[0]
        if (check.test(val.replace(/(\{\{)|(\}\})/g, '')) || !val.startsWith('{{data.')) {
          rtn += val
          text = text.substr(regVal.index + val.length)
          continue
        }
        let length = val.length
        val = val.replace(/(\{\{)|(\}\})/g, '')
        let arr = val.split('.').splice(1)
        if (arr.length == 2) {
          //主表     ["mainEnt", "field"]
          if (t.data[arr[0]][arr[1]]) {
            rtn += t.data[arr[0]][arr[1]]
          }
          text = text.substr(regVal.index + length)
        } else if (arr.length == 3) {
          //子表     ["mainEnt", "sub_"+"subEnt", "field"]
          let { index } = utils.getSubScopeElAndIndex(t.$el) //子表下标
          let curData = t.data[arr[0]][arr[1]][index] //子表单行数据
          if (curData[arr[2]]) {
            rtn += curData[arr[2]]
          }
          text = text.substr(regVal.index + length)
        }
      }
      //添加剩下的数据到返回值中
      if (text) {
        rtn += text
      }
      return rtn
    },
    getField(data, fieldArr) {
      if (!data || !fieldArr || fieldArr.length < 3 || fieldArr[0] != 'data') {
        return ''
      }
      if (fieldArr.length == 3) {
        //子表
      }
    },
  },
  computed: {
    inputVal: {
      get() {
        let _this = this
        _this.data = _this.$parent.$vnode.context.$vnode.context.data
        let text = ''
        if (this.textValue) {
          text = Base64.decode(this.textValue)
        }
        if (!this.value) {
          if (text) {
            setTimeout(() => {
              let isJoin = false
              if (text.indexOf('{发起时间:startDate}') != -1) {
                text = text.replace(
                  /\{发起时间:startDate}/g,
                  '发起时间:' + elementDate.format(new Date().getTime(), 'YYYY-MM-DD') + ' '
                )
                isJoin = true
              }
              if (text.indexOf('{发起人:startUser}') != -1) {
                let currentUser = this.$store.state.user.currentUserDetail.user
                text = text.replace(/\{发起人:startUser}/g, '发起人:' + currentUser.fullname + ' ')
                isJoin = true
              }
              if (text.indexOf('{所在部门:userOrg}') != -1) {
                let currentOrg = this.$store.state.user.currentOrgDetail
                var name = '无'
                if (currentOrg && currentOrg.name) {
                  name = currentOrg.name
                }
                text = text.replace(/\{所在部门:userOrg}/g, '所在部门:' + name + ' ')
                isJoin = true
              }
              if (!isJoin) {
                text = _this.getObjectValue(text, _this)
              }
              this.$emit('input', text)
              return text
            }, 900)
          }
        } else {
          return _this.getObjectValue(text, _this, this.value)
        }
      },
      set(val) {
        this.$emit('input', val)
      },
    },
    text: function () {
      if (this.textValue) {
        return Base64.decode(this.text)
      }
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
    inputValidate: function () {
      if (this.newValidate) {
        return this.newValidate
      }
      return this.validate
    },
    readonly() {
      if (this.isInputEdit || this.permission_sub == 'r') {
        return true
      } else {
        return false
      }
    },
  },
  async mounted() {
    if (
      this.$el.parentNode &&
      this.$el.parentNode.classList.contains('el-form-item__content') &&
      this.$el.parentNode.parentNode.children.length == 1
    ) {
      this.$el.parentNode.style.marginLeft = '0px'
    }
  },
  created() {
    this.$validator = this.$root.$validator
  },
}
</script>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
div .property_text ::v-deep .edui-default ::v-deep .edui-editor {
  border: 0;
}
</style>
