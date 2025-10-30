<template>
  <div class="upload">
    <!-- limit数量加1为了上传可以提示限制报错 -->
    <el-upload
      v-show="!disabled"
      class="upload-demo"
      :http-request="uploadFile"
      :before-upload="beforeUploadFile"
      action=""
      multiple
      :limit="limit + 1"
      :show-file-list="false"
      :file-list="fileList"
    >
      <el-button size="mini" type="primary" :disabled="uploadIng">{{ uploadIng ? '上传中' : '点击上传' }}</el-button>
      <template #tip>
        <div class="el-upload__tip">
          <span v-if="acceptType.length > 0">只能上传 {{ acceptType.join('/') }} 文件，</span>
          文件大小不超过 {{ limitSizeView }}
        </div>
      </template>
    </el-upload>
    <div class="mt-2" v-loading="uploadIng">
      <div v-for="file in fileList" :key="file.ossKey" @click="handlePreview(file)" class="list">
        <div>
          <span class="el-icon-document"></span>&nbsp;
          <span class="name">{{ file.file.name }}</span>
        </div>
        <span @click.stop="handleRemove(file)" class="delete el-icon-delete"></span>
      </div>
    </div>
  </div>
</template>
<script>
import BaseURL from '@/services/baseUrl'
import { filePreviewUrl } from '@/helper/tool'
export default {
  props: {
    fileList: {
      type: Array,
      default: () => [],
    },
    acceptType: {
      type: Array,
      default: () => [],
    },
    limitSize: {
      type: Number,
      default: 10000,
    },
    limit: {
      type: Number,
      default: 20,
    },
    sysPlatform: {
      type: String,
      default: 'ASP',
    },
    businessType: {
      type: String,
      default: 'Public',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      // 添加loading
      uploadIng: false,
    }
  },
  computed: {
    limitSizeView({ limitSize }) {
      if (limitSize > 1024) {
        return (limitSize / 1024).toFixed(0) + 'mb'
      } else {
        return limitSize + 'kb'
      }
    },
  },
  methods: {
    async uploadFile(fileRaw) {
      this.uploadIng = true
      this.fileList.push(fileRaw)
      this.$emit('update:fileList', this.fileList)
      this.uploadIng = false
    },
    handlePreview(file) {
      if (file.ossKey) {
        const url = BaseURL.cdn + '/' + file.ossKey
        filePreviewUrl(url)
      }
    },
    handleRemove(file) {
      const index = this.fileList.findIndex((x) => x.ossKey === file.ossKey)
      this.fileList.splice(index, 1)
      this.$emit('update:fileList', this.fileList)
    },
    beforeUploadFile(file) {
      // 处理上传数量
      console.dir(file)
      if (this.fileList.length >= this.limit) {
        this.$message.error(`文件数量不能超过${this.limit}个`)
        return false
      }
      // 处理可允许上传文件
      const { name, size } = file
      const suffixArr = name.split('.')
      const suffix = suffixArr[suffixArr.length - 1]
      if (this.acceptType.length > 0 && !this.acceptType.some((x) => suffix === x)) {
        this.$message.error(`只能上传 ${this.acceptType.join('/')} 文件`)
        return false
      }
      // 限制图片上传大小
      if (size > 1024 * this.limitSize) {
        this.$message.error(`文件大小不能超过${this.limitSizeView}`)
        return false
      }
      return true
    },
  },
}
</script>

<style lang="postcss" scoped>
.upload {
  .list {
    display: flex;
    justify-content: space-between;
    padding: 5px 10px;
    align-items: center;
    .name {
      font-weight: bold;
    }
    .delete {
      cursor: pointer;
    }
  }
}
</style>
