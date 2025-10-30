<template>
  <div :style="{ width: isPC ? width : '100%' }">
    <div :id="editorId" v-if="isEdited"></div>
    <div v-html="value" v-else class="border w-e-text"></div>
  </div>
</template>
<script>
import wangEditor from 'wangeditor'
import { OssUpload } from '@oppein-lib/op-upload'
import { getToken } from '@/request/utils'
import baseUrlInst from '@/request/baseURL'
import { isPCWidth } from '@/helper/env'
export default {
  props: {
    value: {
      type: String,
      default: '',
    },
    width: {
      type: String,
      default: '100%',
    },
    height: {
      type: [String, Number],
      default: '300',
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    atter: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      editor: null,
      opUpload: null,
      isPC: false,
      randomID: null,
    }
  },
  computed: {
    editorId() {
      if (this.atter) {
        return `OpEditor_${this.atter.split('.').join('_')}${this.randomID}`
      } else {
        return `OpEditor_s`
      }
    },
    isEdited() {
      return this.isPC && !this.readonly
    },
  },
  created() {
    this.randomID = '_' + Math.random().toString(36).substring(2)
    this.initUpload()
    this.isPC = isPCWidth()
  },
  mounted() {
    // 初始化富文本
    if (!this.readonly && this.isPC) {
      const editor = new wangEditor('#' + this.editorId)
      editor.config.height = this.height
      editor.config.zIndex = 9
      // 图片上传组件
      editor.config.customUploadImg = (resultFiles, insertImgFn) => {
        this.uploadFile(resultFiles, insertImgFn)
      }
      // 视频上传组件
      editor.config.customUploadVideo = (resultFiles, insertVideoFn) => {
        this.uploadFile(resultFiles, insertVideoFn)
      }
      // 配置 onblur 回调函数，将数据同步到 vue 中
      editor.config.onblur = newHtml => {
        this.$emit('input', newHtml)
      }
      editor.config.onchange = newHtml => {
        this.$emit('input', newHtml)
      }
      // 创建编辑器
      editor.create()
      this.editor = editor
      // this.$nextTick(() => {
      this.editor.txt.html(this.value)
      // })
    }
  },
  destroyed() {
    if (this.editor) {
      // FIXME: 这里有点奇怪，为啥在子表的时候，会存在触发destroyed的情况
      this.editor.destroy()
      this.editor = null
    }
  },
  methods: {
    initUpload() {
      const subAppCode = sessionStorage.getItem('__PLUGIN_SUB_APPCODE__')
      this.opUpload = new OssUpload({
        appCode: subAppCode.slice(0, 4),
        subAppCode: subAppCode,
        baseURL: baseUrlInst.getBaseUrl().apigateway,
        token: getToken(),
      })
    },
    async uploadFile(resultFiles, insertFn) {
      for (let i = 0; i < resultFiles.length; i++) {
        const file = {
          filename: 'file',
          file: resultFiles[i],
        }
        const resData = await this.opUpload.uploadFile(file, {
          sysPlatform: 'PUMA',
          businessType: 'Public',
        })
        insertFn(resData.url)
      }
    },
    setText(val) {
      if (this.editor) {
        this.editor.txt.html(val)
      }
    },
  },
}
</script>
<style lang="scss" scoped>
.border {
  border: 1px solid #dcdfe6;
  padding: 10px;
}
</style>
