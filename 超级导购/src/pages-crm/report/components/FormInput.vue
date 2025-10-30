<template>
  <u-input
    :border="border"
    inputAlign="right"
    fontSize="30rpx"
    :disabled="disabled"
    disabledColor="none"
    :value="value"
    :type="type"
    @input="emitInput"
    @blur="emitBlur"
    @focus="changeScrollStatus(true)"
    :placeholder="place ? placeholderObj[place] : ''"
    placeholderStyle="color:#999"
    :customStyle="customStyle"
  >
    <template slot="suffix">
      <slot></slot>
    </template>
  </u-input>
</template>

<script>
export default {
  props: {
    place: {
      type: String,
      default: ''
    },
    border: {
      type: String,
      default: 'none'
    },
    value: {
      type: [String, Number],
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    customStyle: {
      type: Object,
      default: () => {
        return {
          height: '20px',
          padding: 0
        }
      }
    },
    type: {
      type: String,
      default: 'text'
    }
  },
  data() {
    return {
      // 跟key对应
      placeholderObj: {
        name: '请输入姓名',
        tel: '请输入手机号码',
        arriveDt: '请选择预计进店时间',
        address: '小区、楼栋、门牌号',
        otherContact: '请输入手机号码',
        phone: '请输入座机/短号',
        weixin: '请输入微信号',
        qq: '请输入QQ号',
        remark: '请输入备注',
        thirdCompanyName: '第三方公司(不可编辑)',
        customerSourceNotes: '请输入客户来源备注',
        activityCard: '请输入活动卡',
        agentTag: '请输入商场自定义标签',
        customerBudget: '请输入客户预算',

        followupMode: '请选择类型'
      }
    }
  },
  methods: {
    emitInput(e) {
      this.$emit('input', e)
    },
    emitBlur() {
      this.$emit('blur')
      this.changeScrollStatus(false)
    },
    changeScrollStatus(status) {
      this.disabledScroll = status
      wx.setPageStyle({
        style: {
          overflow: status ? 'hidden' : 'unset'
        }
      })
    }
  }
}
</script>

<style></style>
