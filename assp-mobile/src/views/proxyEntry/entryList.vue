<template>
  <div class="page">
    <HeaderBar ref="headerBar">
      <span slot="title">填报记录</span>
    </HeaderBar>
    <div class="page_title">{{ route.query.title }}</div>
    <van-search
      v-model="searchText"
      shape="round"
      placeholder="请输入客户号码/名称"
      @search="onSearch"
    />
    <div>
      <div class="page_item" v-for="item in activeList" :key="item.id">
        <div class="page_item_header">
          <div>客户信息</div>
          <div>
            <van-button
              :type="`${item.status == 'END' ? 'primary' : 'default'}`"
              class="page_item_approve"
              round
              plain
              :disabled="item.status == 'STOP'"
              size="small"
              >{{
                item.status == "END"
                  ? "已通过"
                  : item.status == "STOP"
                  ? "不通过"
                  : "待审核"
              }}</van-button
            >
          </div>
        </div>
        <div class="page_item_name">
          <span style="margin-right: 8px;">{{
            item.dyfo_cddls_info.customer_name
          }}</span>
          <span>{{ item.dyfo_cddls_info.customer_phone }}</span>
        </div>
        <div class="page_item_addr">
          {{ item.dyfo_cddls_info.customer_area }}
          {{ item.dyfo_cddls_info.customer_addr }}
        </div>
        <div class="page_item_header">
          <div>客户信息</div>
        </div>
        <div class="page_item_detail">
          <span style="margin-right: 8px;">{{
            item.dyfo_cddls_info.product_type
          }}</span>
          <span style="margin-right: 16px;">{{
            item.dyfo_cddls_info.product_mode
          }}</span>
          <span>{{ item.dyfo_cddls_info.install_time }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { Toast } from "vant";
import proxyEntry from "@/api/proxyEntry";

export default defineComponent({
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const searchText = ref("");
    const activeList = ref([]);
    function onSearch() {
      const params = {
        processInstanceParam: {
          modelKey: { value: ["CDDLSKHTZBLC"], queryType: "IN" },
          status: {
            value: ["APPLYING", "STOP", "END", "REJECT"],
            queryType: "IN"
          }
        },
        formTableParam: [],
        pageSize: 50,
        pageNo: 1
      };
      let userInfo = sessionStorage.getItem("currentUser");
      userInfo = JSON.parse(userInfo);
      let mobile = userInfo.mobile;
      if (userInfo.loginUserCategory == "IDENTITY_PROXY") {
        mobile = mobile.slice(2);
      }
      if (route.query.id) {
        params.formTableParam = [
          {
            formTableName: "dyfo_cddls_info",
            selectFieldList: [
              {
                fieldName: "activity_id",
                value: [route.query.id],
                queryType: "IN"
              },
              {
                fieldName: "distributor_phone",
                value: [mobile],
                queryType: "IN"
              }
            ]
          }
        ];
      }
      if (searchText.value) {
        params.formTableParam.push({
          formTableName: "dyfo_cddls_info",
          selectFieldList: [
            {
              selectFieldList: [
                {
                  fieldName: "customer_phone",
                  value: [searchText.value],
                  queryType: "LIKE"
                },
                {
                  fieldName: "customer_name",
                  value: [searchText.value],
                  queryType: "LIKE"
                }
              ],
              queryType: "OR"
            }
          ]
        });
      }
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      proxyEntry.getActiveList(params).then(res => {
        if (res.status) {
          isLoading.clear();
          activeList.value = res.data.records;
        }
      });
    }

    onMounted(() => {
      onSearch();
    });
    return {
      searchText,
      route,
      activeList,
      onSearch
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  background: #f5f5f5;
  height: 100vh;
  .page_title {
    font-size: 16px;
    font-weight: 600;
    padding: 10px;
    background-color: #fff;
  }
  .page_item {
    background: #fff;
    margin: 10px;
    border-radius: 5px;
    padding: 10px;
    .page_item_approve {
      height: 30px;
    }
    .page_item_header {
      display: flex;
      color: #999;
      justify-content: space-between;
      align-items: center;
    }
    .page_item_name {
      font-size: 16px;
      font-weight: 600;
      margin: 0px 0 5px 0;
    }
    .page_item_addr {
      font-size: 14px;
      margin-bottom: 5px;
    }
    .page_item_detail {
      margin-top: 5px;
      span {
        font-size: 14px;
      }
    }
  }
}
</style>
