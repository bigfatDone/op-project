<script>
import req from "@/request";
import { computed } from "vue-demi";
import { useStore } from "@/hooks/useVueApi";
import { ref } from "@vue/composition-api";
import _, { throttle } from "lodash";
import { Button, Cell, CellGroup, Loading, Popup, Search, Sticky } from "vant";
import routeName from "@/routers/constructionPunch/routeName";

export default {
  name: "UserListFromServiceOrder",
  computed: {
    routeName() {
      return routeName;
    }
  },
  components: {
    [Search.name]: Search,
    [Popup.name]: Popup,
    [Button.name]: Button,
    [CellGroup.name]: CellGroup,
    [Cell.name]: Cell,
    [Loading.name]: Loading,
    [Sticky.name]: Sticky
  },
  setup(props, ctx) {
    const store = useStore();
    const currentUser = computed(() => {
      return store.state.login.currentUser ? store.state.login.currentUser : {};
    });

    const isLoading = ref(false);
    const show = ref(false);
    const searchTxt = ref("");
    const list = ref([]);
    const searchInput = ref(null);
    async function getServiceNoList() {
      if (
        !currentUser.value ||
        !currentUser.value.attributes ||
        !currentUser.value.attributes.orgId
      )
        return;
      isLoading.value = true;
      const resp = await req
        .post(window.apiageway + "/consumerservice/serviceNo/list", {
          orgId: currentUser.value.attributes.orgId,
          searchTxt: searchTxt.value
        })
        .finally(() => {
          isLoading.value = false;
        });
      list.value = resp.data.status ? resp.data.data : [];
    }
    const debouncedQuery = throttle(function() {
      onInput();
    }, 500);
    function onInput() {
      const regex = /^\d+(\.\d+)?$/;
      if (
        (!regex.test(searchTxt.value) && searchTxt.value.length >= 2) ||
        (regex.test(searchTxt.value) && searchTxt.value.length === 11)
      ) {
        getServiceNoList();
      }
    }

    function onClear() {
      searchTxt.value = "";
    }
    function onItem(item) {
      show.value = false;
      ctx.emit("on-select", item);
    }

    function showPopup() {
      show.value = true;
      setTimeout(() => {
        if (searchInput.value) {
          searchInput.value.focus();
        }
      }, 300);
    }
    return {
      getServiceNoList,
      onClear,
      onItem,
      searchTxt,
      list,
      show,
      isLoading,
      showPopup,
      onInput,
      debouncedQuery,
      searchInput
    };
  },
  methods: {}
};
</script>

<template>
  <van-popup v-model="show" position="bottom" safe-area-inset-bottom closeable>
    <div class="user-box">
      <van-sticky>
        <van-search
          v-model="searchTxt"
          @input="debouncedQuery"
          @clear="onClear"
          ref="searchInput"
          placeholder="输入客户姓名/手机号进行安装打卡"
        />
      </van-sticky>
      <van-cell-group v-if="list && list.length && !isLoading">
        <van-cell
          :value="`导购：${item.saleName}`"
          v-for="(item, index) in list"
          :key="index"
          is-link
          clickable
          border
          @click="onItem(item)"
        >
          <template #title>
            <span class="custom-title">{{ item.customerMobile }}</span>
            <span type="danger">{{ item.customerName }}</span>
          </template>
        </van-cell>
      </van-cell-group>
      <div class="loading-holder" v-if="isLoading">
        <van-loading
          color="var(--primary-color)"
          size="38px"
          type="spinner"
          vertical
          >努力加载中哦...</van-loading
        >
      </div>
    </div>
  </van-popup>
</template>

<style lang="scss" scoped>
.user-box {
  height: 100vh;
  width: 100%;
  padding-top: 44px;
  box-sizing: border-box;
  background-color: #f5f5f5;
}
</style>
