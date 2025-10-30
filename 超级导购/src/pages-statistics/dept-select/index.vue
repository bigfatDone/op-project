<template>
  <view class="user-select__container op-flex op-flex-column">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="user-select__btn" v-if="indexList.length > 0">
      <button @click="goBack">返回上一层</button>
    </view>
    <view class="user-select__content op-flex-1" style="overflow: auto">
      <view v-if="!currentList.length" class="noData" style="text-align: center; color: #999">暂无数据</view>
      <scroll-view class="user-select__scroll" :scroll-y="true" v-else style="height: 100%">
        <view class="op-flex op-flex-y-center op-flex-start user-item" v-for="(item, index) in currentList" :key="item.id">
          <sl-icon :name="getIcon(item)" size="40rpx" color="#347DFF" style="margin-right: 10rpx" @click="checkChange(item)"></sl-icon>
          <view class="user-content op-flex op-flex-y-center" @click="goNextItem(item, index)">
            <div class="user-file-bg" v-if="!item.isPeople">
              <sl-icon class="user-file" name="folder-full" size="40rpx" color="#347DFF"></sl-icon>
            </div>
            <image class="user-avatar" v-if="item.isPeople" :src="item.avatar || defaultHeadImg"></image>
            <div class="user-name">{{ item.isPeople ? item.name : `${item.name}(${item.children.length})` }}</div>
          </view>
        </view>
      </scroll-view>
    </view>
    <view class="user-select__footer">
      <Footer
        :list="selectList"
        :isSelectUser="false"
        @onDeleted="handleDeleted"
        @onConfirm="handleConfirm"
        v-show="selectList.length"
      ></Footer>
    </view>
  </view>
</template>
<script>
import env from '@/utils/env'
import { mapGetters } from 'vuex'
import Footer from '../components/footer'
export default {
  components: { Footer },
  data() {
    return {
      currentList: [],
      selectList: [],
      originalList: [],
      indexList: [],
      isSingle: false,
      selectIdsList: [],
      emitKey: '',
      map: null,
      defaultHeadImg: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/defaultHead.png`
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    getIcon() {
      return (item) => {
        if (item.checked) {
          // 选中
          return 'xuanzhong1'
        } else {
          return 'danxuan_weixuanzhong'
        }
      }
    }
  },
  methods: {
    init() {
      this.map = new Map()
      this.getDataTree()
    },
    getMap(list) {
      if (list && list.length > 0) {
        list.forEach((item) => {
          item.checked = false
          this.map.set(item.id, item)
          if (item.userList && item.userList.length) {
            item.userList = item.userList.map((user) => {
              return {
                isPeople: true,
                id: user.id,
                name: user.name,
                departmentId: user.departmentId
              }
            })
          }
          item.children = (item.children || []).concat(item.userList || [])
          delete item.userList
          if (this.selectIdsList.includes(item.id)) {
            item.checked = true
            this.selectList.push({
              id: item.id,
              name: item.name,
              isPeople: !!item.isPeople
            })
          }
          if (item.children && item.children.length > 0) {
            this.getMap(item.children) // 递归调用
          }
        })
      }
    },
    async getDataTree() {
      const params = {
        userId: this.userInfo?.id || ''
      }
      const { status, data, message } = await this.$http('statistics/selectOrganizationList', params)
      if (!status) {
        this.$Toast(message)
      }
      this.currentList = data
      this.originalList = data
      this.getMap(this.originalList)
    },
    goBack() {
      if (this.indexList.length > 0) {
        this.indexList.pop()
        if (this.indexList.length === 0) {
          this.currentList = this.originalList
        } else {
          //循环将当前索引的对应数组赋值给currentList
          let list = this.originalList
          for (let i = 0; i < this.indexList.length; i++) {
            const index = this.indexList[i]
            list = list[index].children
          }

          this.currentList = list
        }
      }
    },
    checkChange(item) {
      item.checked = !item.checked
      const index = this.selectList.findIndex((selectItem) => selectItem.id === item.id)
      if (item.checked) {
        if (index === -1) {
          if (this.isSingle && this.selectList.length) {
            const deleteItem = this.selectList.splice(0, 1)
            this.handleDeleted(deleteItem[0])
          }
          this.selectList.push({
            id: item.id,
            name: item.name,
            isPeople: !!item.isPeople
          })
        }
      } else {
        index > -1 && this.selectList.splice(index, 1)
      }
    },
    goNextItem(item, index) {
      const status = item && item.children && item.children.length > 0
      if (status) {
        // 赋值当前目录
        this.currentList = item.children || []
        // 存储当前索引
        this.indexList.push(index)
      } else {
        this.checkChange(item)
      }
    },
    handleDeleted(deleteItem) {
      const item = this.map.get(deleteItem.id)

      this.checkChange(item)
    },
    handleConfirm() {
      uni.$emit(this.emitKey, this.selectList)
      setTimeout(() => {
        this.$back()
      }, 500)
    }
  },
  onLoad(query) {
    this.isSingle = query.selectType === 'single'
    if (query.selectIds) {
      this.selectIdsList = query.selectIds.split(',')
    }
    this.emitKey = query.emitKey || 'refresh_select_dept_list'
    this.init()
  }
}
</script>
<style lang="scss" scoped>
.user-select {
  &__container {
    width: 100%;
    height: calc(100vh - var(--window-top) - var(--window-bottom));
    overflow: hidden;
    background-color: #fff;
    box-sizing: border-box;
  }
  &__btn {
    padding: 0 20rpx;
    box-sizing: border-box;
    margin-top: 10rpx;
  }
  &__content {
    .user-item {
      padding: 30rpx 0;
      margin: 0 20rpx;
      border-bottom: 1rpx solid rgba(7, 17, 27, 0.1);
      .user-name {
        font-size: 30rpx;
        color: #333;
        margin-left: 20rpx;
        text-align: center;
      }
      .user-file-bg {
        width: 60rpx;
        height: 60rpx;
        position: relative;
        background-color: #d7e4ed;
        border-radius: 8rpx;
        margin-left: 10rpx;
      }
      .user-file {
        width: 40rpx;
        height: 40rpx;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      .user-avatar {
        width: 60rpx;
        height: 60rpx;
        border-radius: 8rpx;
        margin-left: 10rpx;
      }
    }
  }
}
.noData {
  line-height: 100vh;
}
</style>
