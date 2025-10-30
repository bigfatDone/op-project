<script>
import { Cell, Field, Form, Icon, Sticky } from "vant";
import { onMounted, ref } from "@vue/composition-api";
import req from "@/request";
import { useRoute } from "@/hooks/useVueApi";

export default {
  name: "detail",
  components: {
    [Icon.name]: Icon,
    [Field.name]: Icon,
    [Cell.name]: Cell,
    [Sticky.name]: Sticky,
    [Form.name]: Form
  },
  setup() {
    const form = ref({});
    const query = useRoute().query;
    const detail = ref({});
    onMounted(() => {
      console.log("----");
      fetchData();
    });
    async function fetchData() {
      const { status, data } = await req
        .get(
          window.apiageway + `/consumerservice/warrantyCard/detail/${query.id}`
        )
        .then(res => res.data)
        .catch(e => {
          console.log(e);
        });
      if (status) {
        detail.value = data;
      }
    }
    return {
      form,
      detail
    };
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">安装打卡</span>
      </HeaderBar>
    </van-sticky>
    <van-form>
      <h3>保修产品信息</h3>
      <van-cell title="产品名称" :value="detail.productName" />
      <van-cell title="产品型号" :value="detail.productModel" />
      <van-cell title="条形码" :value="detail.serialNumber" />
      <van-cell title="购买日期" :value="detail.buyDt | dataFormat" />
      <van-cell title="购买数量" :value="detail.buyNum" />
      <van-cell title="生产日期" :value="detail.produceDt | dataFormat" />
      <van-cell title="保修期限" :value="detail.warrantyPeriod" />
      <van-cell
        title="保修期止"
        :value="detail.warrantyDeadline | dataFormat"
      />
      <h3>消费者信息</h3>
      <van-cell title="姓名" :value="detail.customerName" />
      <van-cell title="联系电话" :value="detail.customerMobile" />
      <van-cell title="其他联系电话" :value="detail.customerStandbyMobile" />
      <van-cell title="所属区域" :value="detail.customerRegionText" />
      <van-cell title="详细地址" :value="detail.customerAddress" />
    </van-form>
  </div>
</template>

<style lang="scss" scoped>
h3 {
  padding: 10px 12px;
  font-size: 14px;
  color: #333333;
  position: relative;
  background-color: #ffffff;
  font-weight: 500;
  margin-bottom: 0;
  border-bottom: solid 1px var(--tag-color);
  &:before {
    position: absolute;
    top: 12px;
    left: 6px;
    content: "";
    height: 15px;
    width: 2px;
    background-color: var(--primary-color);
    display: inline-block;
  }
}
</style>
