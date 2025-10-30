<template>
  <div class="op-mobile-user">
    <div class="op-mobile-user__header">
      <van-nav-bar :title="title" left-text="返回" :right-text="rightText" left-arrow @click-right="$emit('click-right')" @click-left="$emit('click-left')" />
      <van-search v-model="searchStr" placeholder="请输入搜索关键词" @clear="onSearch" @search="onSearch" />
    </div>
    <van-pull-refresh v-model="loading" @refresh="onRefresh">
      <van-list v-model="moreLoading" style="margin-bottom: 60px" :immediate-check="false" :finished="finished" finished-text="没有更多了" @load="onLoadMore">
        <template v-if="single">
          <van-radio-group v-model="userIds">
            <van-cell v-for="(item, index) in data" :key="index" :title="item.name" :value="item.job" is-link @click="toggle(index)">
              <template #icon>
                <van-radio ref="checkboxes" :name="item.id"></van-radio>
              </template>
            </van-cell>
          </van-radio-group>
        </template>
        <template v-else>
          <van-checkbox-group v-model="userIds">
            <van-cell v-for="(item, index) in data" :key="index" :title="item.name" :value="item.job" is-link @click="toggle(index)">
              <template #icon>
                <van-checkbox ref="checkboxes" :name="item.id"></van-checkbox>
              </template>
            </van-cell>
          </van-checkbox-group>
        </template>
      </van-list>
    </van-pull-refresh>
    <div class="popup__footer">
      <el-button type="primary" @click="onConfirm">确定</el-button>
    </div>
  </div>
</template>

<script>
import { computed, defineComponent, reactive, ref, toRefs, watch } from 'vue-demi'
import { Toast } from 'vant'
export default defineComponent({
  name: 'CommonSelector',
  props: {
    value: {
      type: Array,
      default: () => {
        return []
      }
    },
    data: Array,
    title: String,
    rightText: String,
    single: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    //服务端分页
    pagination: {
      type: Object,
      default: () => {
        return {
          pageNo: 1,
          pageSize: 50,
          total: 0
        }
      }
    }
  },
  setup(props, { emit }) {
    const searchStr = ref(null)

    const userIds = ref([])
    const paging = reactive({
      pageNo: 1,
      pageSize: 20,
      total: 0
    })

    const checkboxes = ref(null)

    const moreLoading = ref(false)
    const checked = ref(false)
    const selects = ref([])
    const count = ref(1)
    const { data, pagination, loading } = toRefs(props)
    /* watch */
    watch(
      () => loading.value,
      (nval) => {
        let _loading = null
        if (nval) {
          moreLoading.value = true
          _loading = Toast.loading()
        } else {
          moreLoading.value = false
          _loading && _loading.close()
        }
      }
    )
    watch(
      () => userIds.value,
      (nval) => {
        selects.value = data.value.filter((_item) => nval.includes(_item.id))
      }
    )
    watch(
      () => pagination.value.pageNo,
      (nval) => {
        paging.pageNo = nval
      }
    )

    /* computed */
    const finished = computed(() => {
      return data.value.length === pagination.value.total
    })
    function loadData() {
      const _params = Object.assign({ querys: { name: searchStr.value } }, paging)
      emit('load', _params)
    }

    const onSearch = () => {
      paging.pageNo = 1
      loadData()
    }

    const toggle = (index) => {
      checkboxes.value[index].toggle()
    }

    const onRefresh = async () => {
      paging.pageNo = 1
      emit('update:data', [])
      loadData()
    }

    const onLoadMore = async () => {
      paging.pageNo += 1
      if (paging.pageNo > 1 && !finished.value) {
        loadData()
      }
    }

    const reset = () => {
      searchStr.value = null
      paging.pageNo = 1
      emit('reset')
    }

    const onShow = (initSelectors) => {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!initSelectors) {
        selects.value = [...props.value]
        userIds.value = selects.value.map((item) => item.id)
      } else {
        selects.value = initSelectors
      }
      reset()
      loadData()
    }

    const onConfirm = () => {
      emit('input', selects.value)
      emit('confirm', selects.value)
    }

    return {
      searchStr,
      userIds,
      moreLoading,
      finished,
      checked,
      selects,
      count,

      checkboxes,

      onSearch,
      onRefresh,
      onLoadMore,
      reset,
      toggle,
      onShow,
      onConfirm
    }
  }
})
</script>

<style lang="postcss" scoped>
@import 'popup.css';
.op-mobile-user {
  padding-top: 100px;
  .op-mobile-user__header {
    background-color: #9ccc65;
    height: 100px;
    position: fixed;
    width: 100%;
    top: 0;
    left: 0;
    z-index: 99;
  }
  ::v-deep {
    .van-search {
    }
    .van-cell__title {
      text-align: left;
      padding-left: 20px;
      width: 100px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
    }
    .van-cell__value {
      span {
        width: 300px;
      }
    }
    .van-pull-refresh {
      margin-bottom: 60px;
    }
  }
}
</style>
