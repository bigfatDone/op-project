<template>
  <div class="gaizTagWarp">
    <div class="gaizTagItem" v-for="(item, index) in gaizList" :key="index">
      <div>
        <div :id="`gaizTag${index}`" class="gaizTag">
          <span class="fontBig">
            {{ tagData.production_order_contract_no }} <br
          /></span>
          <div class="header-container">
            <img :src="item.smallQrCode" class="small-qrcode" />
            <div>
              <span class="fontBig">
                改制 {{ item.fir_category_name }} {{ item.sec_category_name }}
                {{ item.part_name }}</span
              >
              <span>gz{{ item.board_UPI }}</span>
            </div>
          </div>

          {{ item.description2 }}{{ item.description1 }} 封边{{
            item.edge_banding
          }}
          <br />
          <span style="margin-right: 4px;"> {{ item.supplier }}</span>
          <br v-if="item.supplier" />
          新尺寸{{ item.new_board_length }} * {{ item.new_board_width }} *
          {{ item.new_board_height }}
          <div style="margin: 5px 0;">
            <span class="fontBig">商场:&nbsp;&nbsp;</span>{{ tagData.org_name
            }}{{ tagData.org_no }}
          </div>
          <div style="margin: 5px 110px 5px 0px ;">
            <span class="fontBig">客户:&nbsp;&nbsp;</span
            >{{ tagData.customer_name }}&nbsp;&nbsp;
            {{ tagData.customer_phone }} <br />{{ tagData.customer_addr }}
          </div>
          <!-- 发货方式: {{ item.return_method }} -->
          <img class="qrcode" :src="item.qrCode" />
        </div>
      </div>
      <div style="text-align: center; padding-top: 10px;">
        总共有<span class="textColor">{{ gaizList.length }}</span
        >块板，这是第<span class="textColor">{{ index + 1 }}</span
        >块&nbsp;&nbsp;
        <el-button type="primary" size="mini" @click="downloadImg(index)"
          >下载</el-button
        >
      </div>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, getCurrentInstance } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, Loading } from "element-ui";
import miopFlowCenter from "@/api/flowCenter";
import QRCode from "qrcode";
import html2canvas from "html2canvas";
export default defineComponent({
  setup() {
    const tagData = ref({});
    const gaizList = ref([]);
    const route = useRoute();

    function getQrcode(data, width = 100) {
      return new Promise(resolve => {
        QRCode.toDataURL(data, { width, margin: 1 }).then(res => {
          resolve(res);
        });
      });
    }

    onMounted(() => {
      let id = route.query.id;
      if (!id) {
        Message.warning("未获取到实例id，请联系管理员");
        return;
      }
      let loading = Loading.service({ fullscreen: true });
      miopFlowCenter
        .getInstDataDetail({
          id: id,
          type: "PC"
        })
        .then(async res => {
          if (res.data && res.data.data && res.data.data.dyfo_gaiz_apply_ba) {
            tagData.value = res.data.data.dyfo_gaiz_apply_ba;
            var subList = tagData.value.sub_dyfo_gaiz_apply_item;
            let subBoards = [];
            for (let i = 0; i < subList.length; i++) {
              let board_amount = subList[i].board_amount || 1;
              for (let j = 1; j < board_amount + 1; j++) {
                let item = { ...subList[i] };
                const originUpi = item.board_UPI;
                item.board_UPI = `${item.board_UPI}-${j}`;
                item.qrCode = await getQrcode(
                  `,gz${item.board_UPI},${originUpi},`
                );
                item.smallQrCode = await getQrcode(`gz${item.board_UPI}`, 80);
                subBoards.push(item);
              }
            }
            gaizList.value = subBoards;
          } else {
            Message.warning("未获取到数据，请联系管理员");
          }
        })
        .finally(() => {
          loading.close();
        });
    });

    const downloadImg = index => {
      var dom = document.getElementById(`gaizTag${index}`);
      html2canvas(dom, { scale: 6.25 }).then(canvas => {
        // 设置 scale 参数为 6.25
        canvas.toBlob(blob => {
          console.log("blob", blob);
          let blobUrl = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = blobUrl;
          a.download = `${tagData.value.production_order_contract_no} - ${gaizList.value[index].part_name}.bmp`;
          a.click();
        }, "image/bmp"); // 指定 MIME 类型为 image/bmp
      });
    };
    return {
      tagData,
      gaizList,
      downloadImg
    };
  }
});
</script>
<style type="scss" scoped>
.gaizTagWarp {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
}
.gaizTagItem {
  .gaizTag {
    position: relative;
    box-sizing: border-box;
    width: 380px;
    height: 285px;
    padding-top: 10px;
    padding-left: 5px;
    padding-right: 10px;
    border: 2px solid #333;
  }
  margin: 20px;
  font-size: 14px;
}
.fontBig {
  font-size: 16px;
  color: #000;
}
.qrcode {
  position: absolute;
  width: 120px;
  height: 120px;
  bottom: 5px;
  right: 5px;
}
.textColor {
  color: #f39d47;
}
.header-container {
  display: flex;
  align-items: flex-start;
}
.small-qrcode {
  width: 90px;
  height: 90px;
  margin-right: 5px;
  vertical-align: top;
  flex-shrink: 0;
}
</style>
