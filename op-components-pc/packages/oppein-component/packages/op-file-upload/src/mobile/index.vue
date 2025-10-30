<template>
  <div class="op-mobile-upload">
    <div>
      <div v-if="isUpload && listType === 'text'" class="upload-button" @click="handleUpload" @submit.prevent.stop>
        <svg-icon icon-class="upload" class="icons"></svg-icon>
        <span class="text">上传</span>
      </div>
    </div>
    <WallList
      v-model="uploadList"
      :upload-size="uploadSize"
      :is-delete="isDelete && isUpload"
      :is-download="isDownload"
      :file-upload-base="fileUploadBase"
      :on-file-name-click="onFileNameClick"
      @ossDownLoad="ossDownLoad"
      @onRemove="handleRemove"
    ></WallList>
    <div v-if="isUpload && listType === 'wall-list'" class="upload">
      <div class="op-upload-item" :style="{ width: `${uploadSize}px`, height: `${uploadSize}px` }" @click="handleUpload">
        <svg-icon icon-class="plus"></svg-icon>
      </div>
    </div>
  </div>
</template>
<script>
/**
 * TODO:
 * 1、环境支持：app,wx,wxwork,web
 * 2、配置支持：拍照、选择相册、录像、选择录像
 * 3、预览：图片和录像对接自己，其他文件对接文件预览平台
 */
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
 * @property {Number} maxDuration 多大视频长度(默认30s，仅移动端生效)
 * @property {Array} actionsType 移动端可选操作类型
 * @property {String} sysPlatForm 文件上传系统标识(默认 MTDS)
 * @property {String} businessType 文件上传业务标识(默认 Public)
 * @property {Boolean} isDelete 是否可删除(默认 true)
 * @property {Boolean} isDownload 是否显示下载按钮(默认 true)
 * @property {Boolean} isUpload 是否展示上传按钮(默认 true)
 * @property {Function} on-success 文件上传成功时的钩子(function(response, file, fileList))
 * @property {Function} on-remove 文件列表移除文件时的钩子(function(file, fileList))
 * @example <op-file-upload v-model="attachments"></op-file-upload>
 */
import WallList from './components/wall-list.vue'
import ActionPupop from './components/actions'
import initMixins from '../mixins/upload'
export default {
  name: 'OpFileUpload',
  components: {
    WallList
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
    maxDuration: { type: Number, default: 15 },
    actionsType: { type: [Array, null], default: null },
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
    // 上传成功回调
    onSuccess: { type: Function, default: () => {} },
    // 文件列表移除文件时的钩子
    onRemove: { type: Function, default: () => {} },
    authType: { type: [Number, String], default: 0 }, // 上传令牌类型 AuthType { PUBLIC = 0, WRITE = 1  } /公有 0 /私有可读写 1
    signatureOption: {
      type: Object,
      default: () => null // { expires: <number> 过期时间，默认1800s process: <string> 图片处理参数 }
    },
    onFileNameClick: {
      type: [Function, null],
      default: null
    },
    multiPart: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      loading: false,
      acceptTips: '你选择的文件不符合上传规则',
      sizeConfig: {
        medium: '96',
        small: '80',
        mini: '64'
      },
      uploadList: []
    }
  },
  computed: {
    uploadSize() {
      const size = this.sizeConfig[this.size]
      return size ? size : '64'
    }
  },
  created() {
    this.uploadList = this.value.map((item) => item)
  },
  methods: {
    update(value) {
      const _value = value || this.value
      this.uploadList = _value.map((item) => item)
    },
    // 校验文件大小和格式
    checkSizeAndAccept(res) {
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
      return true
    },
    // 校验文件上传数量限制
    checkLength(files) {
      const _length = files.length
      if (+this.maxLength && this.uploadList.length + _length > this.maxLength) {
        this.$message.info(`文件最大上传数量限制为${this.maxLength}`)
        this.$emit('onError')
        return false
      }
      return true
    },
    async handleUpload() {
      const actionProps = {
        maxLength: this.maxLength - this._value.length,
        maxDuration: this.maxDuration
      }
      if (this.actionsType) {
        actionProps.actionsType = this.actionsType
      }
      const val = await ActionPupop(actionProps)
      const { status, data } = val
      if (status) {
        // TODO: 这里只考虑了h5 web，小程序的情况下是没有files的，后续要兼容小程序上传
        if (!this.checkLength(data.files)) {
          return
        }
        const _files = data.files.reduce((prev, next) => {
          if (this.checkSizeAndAccept(next)) {
            const _item = {}
            _item.file = next
            _item.uploading = true
            _item.uploaded = false
            prev.push(_item)
          }
          return prev
        }, [])
        // FIXME: 这里存在上传失败的情况，后续要去掉computed的方式，改成当上传完才触发手动this.emit
        this.uploadList.push(..._files)
        this.$emit('onStart', _files)
        for (let item of _files) {
          try {
            if (this.multiPart) {
              const { fileData: uploadedFile, checkpointId: checkpointId } = await this.uploadMultiPart({ file: item.file })
              item.uploading = false
              item.uploaded = true
              for (let key in uploadedFile) {
                this.$set(item, key, uploadedFile[key])
              }
              this.$emit('onSuccess', uploadedFile, item, this._value)
              if (this.onSuccess) {
                this.onSuccess(uploadedFile, item, this._value)
              }
              // this._value.push(fileData)
              // 先删除checkPointFile
              const removeCheckPointList = this._value.filter((x) => !x.checkpointId || x.uid !== uploadedFile.uid)
              this._value = [...removeCheckPointList, uploadedFile]
            } else {
              const uploadedFile = await this.uploadFile({ file: item.file })
              item.uploading = false
              item.uploaded = true
              for (let key in uploadedFile) {
                this.$set(item, key, uploadedFile[key])
              }
              this.$emit('onSuccess', uploadedFile, item, this._value)
              if (this.onSuccess) {
                this.onSuccess(uploadedFile, item, this._value)
              }
              this._value = [...this._value, item]
            }
          } catch (error) {
            // console.log(error)
            this.$emit('onError')
          }
        }
      }
    },
    async uploadFile(file) {
      try {
        const resData = await this.ossUpload(file)
        if (!resData.status) {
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
        // console.log('mobile.signatureUrl', resData.signatureUrl)
        return fileData
      } catch (error) {
        this.loading = false
        // console.error(error)
        throw new Error('文件上传失败')
      }
    },
    // 分片上传
    async uploadMultiPart(file, checkpointId = '') {
      // 将checkPoint文件推入_value
      const handleCheckPointFile = (info) => {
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

        return {
          fileData,
          checkpointId: resData.checkpointId
        }
      } catch (error) {
        this.$message.error('文件上传失败')
        this.loading = false
        // console.error(error)
      }
    },
    handleRemove(currentFile, newVal) {
      this._value = [...newVal]
      if (this.onRemove) {
        this.onRemove(currentFile, newVal)
      }
    }
  }
}
</script>
<style lang="postcss">
@import '../style/item.css';
.upload {
  display: inline-block;
  vertical-align: top;
}
.upload-button {
  font-size: 14px;
  display: block;
  color: #fff;
  display: inline-block;
  border: 1px solid var(--primary-color);
  border-radius: 5px;
  background-color: var(--primary-color);
  margin-bottom: 4px;
  padding: 4px 8px;
  line-height: 24px;
  .text {
    vertical-align: baseline;
    font-size: 12px;
  }
  .icons {
    color: #fff;
    font-size: 16px;
    margin-right: 2px;
  }
}
</style>
