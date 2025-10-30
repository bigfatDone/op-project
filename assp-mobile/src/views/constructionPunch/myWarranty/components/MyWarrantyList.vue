<script>
import { useRouter, useStore } from "@/hooks/useVueApi";
import RouteName from "@/routers/constructionPunch/routeName";
import req from "@/request";
import { onMounted, reactive, ref } from "@vue/composition-api";
import { computed } from "vue-demi";
import dayjs from "dayjs";

export default {
  name: "MyWarrantyList",
  props: {
    query: {
      type: Object,
      default: () => {}
    }
  },
  filters: {
    statusText(item) {
      if (dayjs().isAfter(item.warrantyDeadline)) {
        return "已过期";
      } else {
        return "保驾护航中";
      }
    }
  },
  setup(props) {
    const router = useRouter();

    function onDetail(item) {
      router.push({ name: RouteName.MY_WARRANTY_DETAIL, query: item });
    }

    onMounted(() => {
      fetchData();
    });

    const list = ref([]);
    const pageInfo = reactive({
      pageNo: 1,
      pageSize: 10
    });
    async function fetchData() {
      const { status, data } = await req
        .post(window.apiageway + `/consumerservice/warrantyCard/page`, {
          ...pageInfo,
          ...props.query
        })
        .then(res => res.data)
        .catch(e => {
          console.log(e);
        });
      if (status) {
        if (pageInfo.pageNo === 1) {
          list.value = data.records;
        } else {
          list.value.push(data.records);
        }
      }
    }
    function isActive(item) {
      return dayjs().isBefore(item.warrantyDeadline);
    }
    return {
      list,
      onDetail,
      fetchData,
      isActive
    };
  }
};
</script>

<template>
  <div class="card-list">
    <div
      class="card-item"
      @click="onDetail(item)"
      v-for="(item, index) in list"
      :key="index"
    >
      <div class="card-item__left">
        <van-icon
          name="vip-card"
          :color="isActive(item) ? '#02A7F0' : '#888888'"
        />
        <div class="sub-title">
          {{ item | statusText }}
        </div>
      </div>
      <div class="card-item__title">{{ item.productName }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.card-list {
  padding: 0 15px 10px;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  .card-item + .card-item {
    border-top: solid 1px #ededed;
  }
  .card-item {
    background-color: #ffffff;
    padding: 5px 12px;
    display: flex;
    &__left {
      display: flex;
      flex-direction: column;
      align-items: center;
      .van-icon {
        font-size: 22px;
      }
      .sub-title {
        color: #888888;
        font-size: 10px;
        margin-top: 2px;
        font-weight: 400;
      }
    }
    &__title {
      font-size: 16px;
      color: #888888;
      padding-left: 15px;
      margin-top: 10px;
    }
  }
}
</style>
