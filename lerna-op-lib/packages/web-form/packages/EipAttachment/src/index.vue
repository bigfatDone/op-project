<template>
  <!-- 对接文件上传平台组件 -->
  <div v-if="(!sub_work && permission_sub !== 'n') || sub_work">
    <div class="uploads" ref="uploads" v-show="permission_sub !== 'n'" style="width: 100%">
      <span style="color: #999; padding-right: 1em" v-if="showLimitTips !== false">最多上传{{ limits }}个附件</span>
      <op-file-upload
        v-model="uploadList"
        :maxSize="size"
        size="mini"
        :multiple="multiple"
        :isDownload="true"
        :isUpload="isHandle"
        :isDelete="isHandle"
        :accept="acceptFile"
        :maxLength="limits"
        :actionsType="actionsType"
        :listType="listType"
        business-type="dynamicForm"
      ></op-file-upload>
      <input ref="inputEl" type="hidden" v-model="uploadList" v-validate="inputValidate" :name="inputName" />
      <ht-field-tail :fieldName="inputName" :inputValue="uploadList" />
    </div>
  </div>
</template>
<script>
import validateName from '@/mixins/validate-name.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import row_read_only from '@/mixins/row-read-only.js'
import { isMobile, isPCWidth } from '@/helper/env.js'
import baseUrlInst from '@/request/baseURL'
import utils from '@/core/hotent-ui-util.js'
export default {
  name: 'eip-attachment',
  props: [
    'readonly',
    'validate', // 无
    'value',
    'name',
    'permission', // 无
    'size',
    'limit',
    'multiple',
    'accept',
    'propConf', // 无
    'allowPreview', // 无
    'allowDownload',
    'simplicity', // 无
    'showLimitTips', // 显示提示
    'fileUploadType', // 移动端
    'mobileAccept', // 移动端
  ],
  mixins: [sub_pio_mixin, validateName, row_read_only], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      limits: 9999,
      uploadList: [],
      ossPath: baseUrlInst.getBaseUrl().ossPath,
    }
  },
  watch: {
    uploadList(val) {
      let newData = []
      if (Array.isArray(val)) {
        newData = val.map(item => {
          return {
            size: item.size,
            url: item.fullPath || item.url,
            path: item.path,
            oldName: item.name,
            uploadTime: item.uid,
            name: item.name,
            type: item.suffix,
          }
        })
      }
      this.$emit('input', JSON.stringify(newData))
    },
    value() {
      if (!this.value) {
        this.uploadList = []
      } else {
        if (this.value && this.uploadList.length === 0) {
          this.dataInit()
        }
      }
    },
  },
  computed: {
    isHandle() {
      if (this.readonly) return false
      return this.permission_sub === 'w' || this.permission_sub === 'b'
    },
    inputValidate: function () {
      // var validateObj = this.$store.state.index.validate
      var validateObj = {}
      let requiredObj = {}
      if (this.validate) {
        requiredObj = { required: true }
      }
      return utils.addRequiredOrNot(this.permission_sub, requiredObj, validateObj, this)
    },
    actionsType() {
      let fujianUploadTypeArr = ['camera', 'video', 'pickImg', 'pickVideo']
      if (this.fileUploadType) {
        fujianUploadTypeArr = this.fileUploadType
      }
      return fujianUploadTypeArr
    },
    acceptFile() {
      if (!isPCWidth()) {
        return this.mobileAccept.join(',')
      } else {
        return this.accept.join(',')
      }
    },
    listType() {
      if (!isPCWidth()) {
        return 'text'
      } else {
        return 'wall-list'
      }
    },
  },
  mounted() {
    if (this.limit) {
      this.limits = Number(this.limit)
    }
  },
  beforeDestroy() {},
  destroyed() {},
  created() {
    this.$validator = this.$root.$validator
    if (this.value) this.dataInit()
  },
  methods: {
    //获取指定字符串点最后一个字符
    substringType(str) {
      let valueArr = str.split('.')
      return valueArr[valueArr.length - 1]
    },
    dataInit() {
      let oldData = JSON.parse(this.value)
      if (Array.isArray(oldData)) {
        oldData = oldData.map(item => {
          if (item.response) {
            const fileObj = JSON.parse(item.response.value)
            return {
              name: item.name,
              suffix: item.type,
              ossKey: item.filePath,
              size: item.response,
              path: fileObj.filePath,
              url: fileObj.filePath,
              filename: item.name,
              fullPath: `${this.ossPath}${fileObj.filePath}`,
            }
          } else {
            return {
              name: item.name,
              suffix: item.type,
              ossKey: item.path,
              path: item.path,
              uid: item.uploadTime,
              size: item.size,
              url: item.path || item.url,
              filename: item.name,
              fullPath: item.url,
            }
          }
        })
      }
      this.uploadList = oldData
    },
  },
}
</script>
