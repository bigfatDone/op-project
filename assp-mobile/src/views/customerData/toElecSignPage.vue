<template>
  <div></div>
</template>
<script>
import { defineComponent, h, onMounted } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import customerData from "@/api/customerData";
import investment from "@/api/investment";
import { useRouter, useRoute } from "@/hooks/useVueApi";
export default defineComponent({
  setup() {
    const router = useRouter();
    const route = useRoute();
    const draftId = route.query && route.query.id ? route.query.id : ""; //流程id
    let elecId = ""; //电子签名id
    function backToListPage(status) {
      if (status) {
        Message.warning("获取电子签名地址失败，请到飞书或云π平台查看！");
      } else {
        MessageBox.close(false);
      }
      //返回到云派首页（跨项目），因为有个中转页面，及申请表单页面，所以返回3次
      router.go(-3);
    }
    function openElecSignPage() {
      setTimeout(async () => {
        await openElecSign();
      }, 20000);
    }
    async function openElecSign() {
      if (!elecId) {
        const res = await customerData.getElecSignId(draftId);
        if (res.status == 200 && res.data && res.data.data)
          elecId = res.data.data;
      }
      if (elecId) {
        const elecRes = await investment.signUrlContractInst({ id: elecId });
        if (elecRes.status) {
          window.location.href = elecRes.data;
          return;
        }
      }
      openElecSignPage();
    }
    onMounted(() => {
      if (draftId) {
        MessageBox({
          title: "文件生成中，请稍候...",
          message: h("div", null, [
            h("p", null, [
              h("span", null, "我们正在为您快速生成签署文件，大约需要"),
              h("strong", null, "1分钟")
            ]),
            h("p", null, "您可以："),
            h("p", null, [
              h("strong", null, "· 请耐心等待，完成后将自动跳转到签署页面。")
            ]),
            h("p", null, [
              h("strong", null, "· "),
              h("span", null, "或选择 "),
              h("strong", null, "“后台生成”"),
              h("span", null, "，我们会将签署链接发送至"),
              h("strong", null, "法人的手机短信、飞书消息或云派平台"),
              h("span", null, "，您随时可以处理。")
            ])
          ]),
          confirmButtonText: "后台生成",
          showCancelButton: false,
          closeOnClickModal: false,
          showClose: false
        }).then(() => {
          backToListPage();
        });
        openElecSignPage();
      } else {
        backToListPage(1);
      }
    });
    return {};
  }
});
</script>
