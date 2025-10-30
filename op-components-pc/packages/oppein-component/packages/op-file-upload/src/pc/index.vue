<template>
  <div class="op-upload">
    <WallListItem
      v-if="listType === 'wall-list'"
      v-model="_value"
      :upload-size="uploadSize"
      :is-delete="isDelete && isUpload"
      :is-download="isDownload"
      :file-upload-base="fileUploadBase"
      :on-file-name-click="onFileNameClick"
      @ossDownLoad="ossDownLoad"
      @onRemove="onRemove"
    ></WallListItem>
    <el-upload
      v-if="isUpload"
      ref="elUpload"
      v-loading="loading"
      element-loading-text="文件上传中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)"
      class="op-upload-active"
      action=""
      :http-request="handleUploadFile"
      :list-type="listType"
      :file-list="_value"
      :show-file-list="false"
      :accept="accept"
      :before-upload="beforeUpload"
      :multiple="multiple"
      :limit="getMaxLength"
      :on-exceed="onExceed"
      :on-success="onSuccess"
      :disabled="isMaxlength"
    >
      <div
        v-if="listType === 'wall-list'"
        class="op-upload-item"
        :class="isMaxlength ? 'op-upload-disabled' : ''"
        :style="{ width: `${uploadSize}px`, height: `${uploadSize}px` }"
      >
        <i slot="default" :style="{ 'font-size': `${uploadSize / 5}px` }" class="el-icon-plus"></i>
      </div>
      <el-button
        v-else-if="listType === 'text' || listType === 'picture'"
        slot="default"
        ref="elUploadButton"
        color="#fc9153"
        size="mini"
        type="primary"
        :class="isMaxlength ? 'op-upload-disabled' : ''"
        :disabled="isMaxlength"
      >
        点击上传
      </el-button>
    </el-upload>
    <TextItem
      v-if="listType === 'text'"
      v-model="_value"
      :upload-size="uploadSize"
      :is-delete="isDelete && isUpload"
      :is-download="isDownload"
      :is-pause="isPause"
      :is-preview="isPreview"
      :file-upload-base="fileUploadBase"
      @onContinueUpload="handleUploadFile"
      @ossDownLoad="ossDownLoad"
      @onRemove="onRemove"
      @handlePause="handlePause"
      @handleRecover="handleRecover"
    ></TextItem>
    <div v-if="!value.length && !isUpload" class="no-data-tips">暂无附件</div>
    <!-- 隐藏的文件选择器 -->
    <input ref="fileInput" type="file" style="display: none" @change="handleFileChange" />
  </div>
</template>
<script>
/**
 * op-file-upload 文件上传业务组件 本组件基于[element-ui](el-upload)二次开发
 * @description 本组件一般用于文件上传的地方，如需要自定义模块，可自行添加listType模块。
 * @property {Array} value 已上传文件List 返回绑定值新增两个属性分别是：isDelete<Boolean>、isDownload<Boolean>分别控制是否显示删除、下载按钮，
 * @property {Array} props 配置选项
 * @property {String} listType 上传文件列表的样式 text/wall-list(默认wall-list)
 * @property {String} size 组件的大小 medium / small / mini(默认 small)(目前只有listType='wall-list'生效)
 * @property {String} accept 文件接收类型（https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#attr-accept）
 * @property {Number} maxSize 文件大小限制、单位M(默认50)
 * @property {Number} maxLength 文件最大上传数量(默认不限制)
 * @property {Boolean} multiple 是否支持多选(默认false)
 * @property {String} sysPlatForm 文件上传系统标识(默认 MTDS)
 * @property {String} businessType 文件上传业务标识(默认 Public) 必填
 * @property {Boolean} isDelete 是否可删除(默认 true)
 * @property {Boolean} isDownload 是否显示下载按钮(默认 true)
 * @property {Boolean} isUpload 是否展示上传按钮(默认 true)
 * @property {Boolean} isPause 是否展示暂停按钮(默认 false)
 * @property {Boolean} isPreview 是否展示预览按钮(默认 true)
 * @property {Function} on-success 文件上传成功时的钩子(function(response, file, fileList))
 * @property {Function} on-remove 文件列表移除文件时的钩子(function(file, fileList))
 * @example <op-file-upload v-model="attachments"></op-file-upload>
 */
import WallListItem from './components/wall-list-item.vue'
import TextItem from './components/text-item.vue'
import initMixins from '../mixins/upload'

export default {
  name: 'OpFileUpload',
  components: {
    WallListItem,
    TextItem
  },
  mixins: [initMixins],

  props: {
    // 配置选项
    props: {
      type: Object,
      default: () => {
        return {
          name: 'name',
          src: 'ossKey'
        }
      }
    },
    // 上传文件列表的样式 text/wall-list
    listType: { type: String, default: 'wall-list' },
    // 大小 medium / small / mini
    size: { type: String, default: 'small' },
    // 文件接受类型
    accept: { type: String, default: '*' },
    // 文件接受大小 单位（M）
    maxSize: { type: Number, default: 50 },
    // 文件最大上传数量
    maxLength: { type: [Number, String], default: 0 },
    // 是否支持多选
    multiple: { type: Boolean, default: false },
    // 文件上传系统标识
    sysPlatForm: { type: String },
    // 文件上传业务标识
    businessType: { type: String, require: true },
    // 是否可删除
    isDelete: { type: Boolean, default: true },
    // 是否显示下载按钮
    isDownload: { type: Boolean, default: true },
    // 是否展示上传按钮
    isUpload: { type: Boolean, default: true },
    // 是否展示暂停按钮
    isPause: { type: Boolean, default: false },
    // 是否展示预览按钮
    isPreview: { type: Boolean, default: true },
    // 上传成功回调
    onSuccess: { type: Function, default: () => {} },
    // 文件列表移除文件时的钩子
    onRemove: { type: Function, default: () => {} },
    authType: { type: [Number, String], default: 0 }, // 上传令牌类型 AuthType { PUBLIC = 0, WRITE = 1  } /公有 0 /私有可读写 1
    signatureOption: {
      type: Object,
      default: () => null // { expires: <number> 过期时间，默认1800s process: <string> 图片处理参数 }
    },
    // 文件名称点击回调
    onFileNameClick: {
      type: [Function, null],
      default: null
    },
    // 只有当listType = text并且multiPart = true时生效分片上传
    multiPart: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      loading: false,
      sizeConfig: {
        medium: '148',
        small: '128',
        mini: '108'
      },
      fileData: {}
    }
  },

  computed: {
    uploadSize() {
      const size = this.sizeConfig[this.size]
      return size ? size : '108'
    },
    isMaxlength() {
      return +this.maxLength > 0 && +this.maxLength === this.value.length
    },
    getMaxLength() {
      return this.maxLength ? +this.maxLength : 0
    }
  },
  methods: {
    // 上传图片前
    beforeUpload(res) {
      let fileType = res.name.split('.')[res.name.split('.').length - 1].toLocaleUpperCase()
      let acceptList = this.accept.split(',').reduce((accumulator, list) => {
        accumulator.push(list.toLocaleUpperCase())
        return accumulator
      }, [])
      if (this.accept && this.accept !== '*') {
        if (!acceptList.includes(fileType)) {
          this.$message.info(this.acceptTips)
          this.$emit('onError')
          return false
        }
      }
      if (res.size / 1024 / 1024 > this.maxSize) {
        this.$message.info(`上传文件不能超过${this.maxSize}M`)
        this.$emit('onError')
        return false
      }
      if (+this.maxLength && this.value.length >= this.maxLength) {
        this.$message.info(`文件最大上传数量限制为${this.maxLength}`)
        this.$emit('onError')
        return false
      }
      return true
    },

    async handleUploadFile(file) {
      this.$emit('onStart', file)
      let fileData = null
      if (this.multiPart && this.listType === 'text') {
        fileData = await this.uploadMultiPart(file)
      } else {
        fileData = await this.uploadFile(file)
      }
      this.$emit('onSuccess', fileData, file, this.value)
    },
    // 单文件上传
    async uploadFile(file) {
      try {
        const resData = await this.ossUpload(file)
        if (!resData || !resData.status) {
          return
        }

        let fileData = {
          id: resData.id || '',
          name: resData.filename,
          suffix: resData.suffix,
          ossKey: resData.name,
          path: resData.name,
          uid: resData.uid,
          size: resData.size,
          file: file,
          url: resData.signatureUrl || resData.name,
          filename: resData.filename,
          fullPath: resData.url,
          isDelete: true,
          isDownload: true
        }
        fileData[this.props.name] = resData.filename
        fileData[this.props.src] = resData.signatureUrl || resData.name

        // this._value.push(fileData)
        this._value = [...this._value, fileData]
        return fileData
      } catch (error) {
        this.$message.error('文件上传失败')
        this.loading = false
        this.$emit('onError')
        console.error(error)
        return null
      }
    },
    // 分片上传
    async uploadMultiPart(file, checkpointId = '') {
      // 将checkPoint文件推入_value
      const handleCheckPointFile = (info) => {
        // console.log(info)
        let existFile = this._value.find((x) => x.checkpointId && x.checkpointId === info.checkpointId)
        if (existFile) {
          existFile = Object.assign(existFile, info)
        } else {
          this._value = [...this._value, info]
        }
      }

      try {
        const resData = await this.ossMultiPartUpload(file, checkpointId, handleCheckPointFile)
        // console.log('multi-part-upload', resData)
        if (!resData || !resData.status) {
          return
        }

        let fileData = {
          id: resData.id || '',
          name: resData.filename,
          suffix: resData.suffix,
          ossKey: resData.name,
          path: resData.name,
          uid: resData.uid,
          size: resData.size,
          file: file,
          url: resData.signatureUrl || resData.name,
          filename: resData.filename,
          fullPath: resData.url,
          isPause: false,
          isDelete: true,
          isDownload: true
        }
        fileData[this.props.name] = resData.filename
        fileData[this.props.src] = resData.signatureUrl || resData.name

        // this._value.push(fileData)
        // 先删除checkPointFile
        const removeCheckPointList = this._value.filter((x) => !x.checkpointId || x.uid !== resData.uid)
        this._value = [...removeCheckPointList, fileData]
        return fileData
      } catch (error) {
        this.$message.error('文件上传失败')
        this.loading = false
        // console.error(error)
        this.$emit('onError')
        return null
      }
    },
    // 暂停上传
    handlePause(item) {
      this.ossPause()
    },
    // 恢复上传
    handleRecover(item) {
      if (item.uploadId) {
        if (!item.file.file.name) {
          this.$confirm('文件丢失，请选择同一份文件', '提示', {
            confirmButtonText: '确定',
            showCancelButton: false,
            closeOnClickModal: false,
            showClose: false,
            type: 'warning'
          }).then(() => {
            this.fileData = item
            this.openFileSelection()
          })
        } else {
          this.uploadMultiPart(item.file, item.checkpointId)
        }
      }
    },
    openFileSelection() {
      // 触发文件选择
      this.$set(this.fileData, 'isPause', true)
      this.$refs.fileInput.click()
    },
    handleFileChange(event) {
      // 处理文件选择变化事件
      const selectedFile = event.target.files[0]
      if (this.fileData.filename != selectedFile.name) {
        this.$message.error('文件不匹配，请选择同一份文件')
        return
      }
      this.fileData.file = {
        file: selectedFile,
        filename: 'file'
      }
      if (selectedFile) {
        // 执行文件上传操作，这里可以调用相应的上传函数
        this.$set(this.fileData, 'isPause', false)
        this.uploadMultiPart(this.fileData.file, this.fileData.checkpointId)
      }
    },
    onExceed() {
      this.$message.info(`文件最大上传数量限制为${this.maxLength}`)
    }
  }
}
</script>

<style lang="postcss">
@import '../style/item.css';
.op-upload {
  .no-data-tips {
    color: #888888;
    margin-top: 10px;
  }
  .op-upload-active {
    display: inline-block;
    vertical-align: top;
    margin-right: 10px;
  }
  .op-upload-disabled {
    cursor: not-allowed;
  }
}
</style>
