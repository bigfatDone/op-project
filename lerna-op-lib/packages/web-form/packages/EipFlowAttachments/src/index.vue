<template>
  <el-container class="container">
    <el-row>
      <div v-if="imageList.length" class="list-wrap">
        <p>图片</p>
        <op-image-preview :ref="modelName">
          <div v-for="(item, itemIndex) in imageList" :key="itemIndex">
            <el-image
              :src="item.url"
              fit="contain"
              @click="$refs[modelName].update()"
            ></el-image>
            <p class="prop-tips" v-if="item.prop1">
              {{ item.prop1.slice(0, 12) }}
              <span v-if="item.prop1.length > 12">...</span>
            </p>
            <p class="prop-tips" v-else>
              {{ item.name.slice(0, 12) }}
              <span v-if="item.name.length > 12">...</span>
            </p>
          </div>
        </op-image-preview>
      </div>
      <div v-if="videoList.length" class="list-wrap">
        <p>视频</p>
        <div v-for="(item, itemIndex) in videoList" :key="itemIndex">
          <video
            :src="item.url"
            width="70"
            @click="toView(item)"
            class="small-margin"
          ></video>
        </div>
      </div>
      <div v-if="otherList.length" class="list-wrap">
        <p>附件</p>
        <div
          class="link"
          v-for="(item, itemIndex) in otherList"
          :key="itemIndex"
          @click="download(item)"
        >
          {{ item.name }}
        </div>
      </div>
    </el-row>
  </el-container>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import OpImagePreview from '@oppein/oppein-component/lib/es/op-image-preview'
import utils from '@/core/hotent-ui-util.js'
import { request } from '@/request/index'
// import downloadAliyunFilesMixins from '@/mixins/downloadAliyunFiles.js'
import flow from '@/api/flow'

export default {
  name: 'eip-flow-attachments',
  // mixins: [downloadAliyunFilesMixins],
  props: ['modelName', 'validate', 'permission', 'value'],
  components: { OpImagePreview },
  data() {
    return {
      attachmentsList: [],
      imageList: [],
      imageType: ['JPG', 'jpg', 'JPEG', 'jpeg', 'PNG', 'png'],
      videoList: [],
      videoType: ['MP4', 'mp4'],
      otherList: [],
    }
  },
  computed: mapState({
    inputWriteable: function() {
      return utils.getWriteable(this.permission)
    },
  }),
  watch: {
    value(newVal) {
      if (newVal) {
        this.getAttachmentsData()
      }
    },
  },
  methods: {
    toView(item) {
      window.open(item.url)
    },
    async getAttachmentsData() {
      flow
        .getAttachments({ instId: this.value })
        .then(res => {
          if (res.state) {
            this.attachmentsList = res.value.reduce((prev, cur) => {
              const arr = JSON.parse(cur)
              prev = prev.concat(arr)
              return prev
            }, [])
            this.imageList = this.attachmentsList.filter(_ => {
              return this.imageType.includes(_.type)
            })
            this.imageList.map(item => {
              if (item.response) {
                const value = JSON.parse(item.response.value)
                item.url = value.filePath
              }
            })
            this.videoList = this.attachmentsList.filter(_ => {
              return this.videoType.includes(_.type)
            })
            this.otherList = this.attachmentsList.filter(_ => {
              return (
                !this.imageType.includes(_.type) &&
                !this.videoType.includes(_.type)
              )
            })
          }
        })
        .finally(() => {
          // loading.close()
        })
    },
    download(file) {
      let fileData
      if (file.response) {
        if (!file.response.value) {
          this.$message.warning('请稍后再试！')
          return
        }
        if (file.response.status == false || file.response.state == false) {
          this.$message.warning(file.response.message || '附件未上传成功')
          return
        }
        fileData = JSON.parse(file.response.value)
        fileData.path = fileData.filePath
        fileData.type = fileData.extName
        fileData.name = fileData.fileName
      } else if (file.path) {
        fileData = file
      } else {
        this.$message.warning('请稍后再试！')
        return
      }
      this.downLoadItem(fileData) // downloadAliyunFiles mixins 的方法
    },
  },

  created() {},
  mounted() {
    if (this.value) {
      this.getAttachmentsData()
    }
  },
}
</script>

<style lang="scss" scoped>
.container {
  overflow: hidden;
}
.list-wrap {
  text-align: left;
  width: calc(100vw - 62px);
  p {
    margin: 0;
  }
  .op-image-preview {
    width: 100%;
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    .el-image {
      width: 70px;
      height: 80px;
      overflow: hidden;
      border: 1px dashed #ccc;
      margin-bottom: 5px;
      margin-right: 5px;
    }
    .prop-tips {
      font-size: 12px;
      line-height: 12px;
      text-align: center;
      margin-bottom: 5px;
      color: #666;
      position: relative;
      top: -8px;
      width: 70px;
      overflow: hidden;
      height: 24px;
      // text-overflow: ellipsis;
      // white-space: nowrap;
    }
  }
  .link {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    color: #fd8a2c;
  }
  .small-margin {
    margin-right: 5px;
  }
}
</style>
