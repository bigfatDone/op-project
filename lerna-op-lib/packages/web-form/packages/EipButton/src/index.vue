<template>
  <div class="inputs" ref="inputs">
    <ht-input
      size="small"
      v-if="isShowInput && permission_sub != 'n'"
      placeholder="请输入内容"
      type="text"
      v-model="inputVal"
      :permission="permission_sub"
    >
      <template slot="append">
        <el-button btn="btn" size="small" type="primary" :icon="this.icon" @click="customEvilJS()">{{
          this.btnName
        }}</el-button>
      </template>
    </ht-input>
    <el-button
      v-if="!isShowInput && permission_sub != 'n'"
      btn="btn"
      style="margin-left: 20px"
      size="small"
      type="primary"
      :icon="this.icon"
      @click="customEvilJS()"
      >{{ this.btnName }}</el-button
    >
  </div>
</template>
<script>
import utils from '@/core/utils.js'
import { Loading, Message, MessageBox } from 'element-ui'
import { Base64 } from 'js-base64'
import i18n from '@/lang/index.js'
import amapApi from '@/helper/amapApinew.js'
import { getToken } from '@/request/utils'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import { emitFormEvent } from '@/bus/CustomEvent'
export default {
  name: 'eip-button',
  props: ['value', 'name', 'permission', 'icon', 'btnName', 'attr', 'htCustomScript', 'isShowInput', 'isAutoFunc'],
  mixins: [sub_pio_mixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub_sub）
  data() {
    return {
      unwatchAry: [],
      content: '',
      utils: null,
    }
  },
  computed: {
    inputVal: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
  },
  mounted() {
    this.utils = utils
    if (this.value) {
      this.inputVal = this.value
    }
    if (this.isAutoFunc && !this.value) {
      this.customEvilJS()
    }
  },
  methods: {
    customEvilJS() {
      let _me = this
      let htCustomScript = Base64.decode(this.htCustomScript)
      const formVm = utils.getOnlineFormInstance(_me)
      const utilsApi = {
        location: this.getCurrentAddr,
        iframeDialog: this.$createOpIframeDialog || null,
        getToken: getToken,
      }
      let messageBoxFunc = MessageBox
      let messageFunc = Message
      let loadingFunc = Loading
      function evil() {
        let Fn = Function(
          'request',
          'data',
          'i18n',
          'Message',
          'Loading',
          'formVm',
          'utilsApi',
          'eventBus',
          '_this',
          'MessageBox',
          htCustomScript
        ) //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(
          formVm.$req,
          formVm.data,
          i18n,
          messageFunc,
          loadingFunc,
          formVm,
          utilsApi,
          emitFormEvent,
          _me,
          messageBoxFunc
        )
        return result
      }
      let resultValue = evil()
      if (resultValue) {
        this.inputValue = resultValue
        this.$emit('input', resultValue)
      }
    },
    async getCurrentAddr() {
      await amapApi.initMap()
      let loadingInstance = Loading.service({ fullscreen: true })
      let res = null
      try {
        res = await amapApi.geoLocation()
      } catch (error) {
        this.$message(
          `定位失败，请检查手机是否已开启位置信息，应用是否已开启定位权限，报错信息如下：${JSON.stringify(error)}`
        )
      }
      loadingInstance.close()
      return res
    },
  },
}
</script>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
.form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.form-table th {
  text-align: left;
  color: #666;
}

.form-table th > span {
  color: #f00;
}

.form-table th,
.form-table td {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}
</style>
<style lang="scss">
.auto-width {
  width: auto !important;
}
</style>
