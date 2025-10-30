<template>
  <div class="makePdf">
    <div ref="layer" class="pdfBox">
      <template v-if="showDragItem">
        <template v-for="(item, index) of currentPagePoiList">
          <drag-item
            :poiItem="item"
            :key="index + item.paramsCode"
            :parent-node="layer"
            :scroll-y="scrollY"
            dragType="params"
            @update-poi="handleUpdatePoi($event, item)"
            @update-current="handleUpdateCurrent($event, item)"
            @remove="handleRemove(item, index, 'params')"
          ></drag-item>
        </template>
        <template v-for="(item, index) of currentPageSealsList">
          <drag-item
            :poiItem="item"
            :key="`${index}${item.signMainBody}`"
            :parent-node="layer"
            :scroll-y="scrollY"
            dragType="sign"
            @update-poi="handleUpdatePoi($event, item)"
            @update-current="handleUpdateCurrent($event, item)"
            @remove="handleRemove(item, index, 'sign')"
          ></drag-item>
          <drag-item
            v-if="item.signTime"
            :poiItem="item"
            :key="`${index}${item.signMainBody}sign`"
            :parent-node="layer"
            :scroll-y="scrollY"
            dragType="signTime"
            @update-poi="handleUpdatePoi($event, item, 'signTime')"
            @update-current="handleUpdateCurrent($event, item, 'signTime')"
            @remove="handleRemove(item, index, 'signTime')"
          ></drag-item>
        </template>
      </template>
      <vuePdfJs
        class="pdf"
        ref="vuePdf"
        :src="pdfParams.url"
        :page="pdfParams.pageNum"
      ></vuePdfJs>
      <!--      <div class="poiList">-->
      <!--        <p>鼠标坐标</p>-->
      <!--        <p>x: {{ poix }}</p>-->
      <!--        <p>y: {{ poiy }}</p>-->

      <!--        <p>pdf转换</p>-->
      <!--        <p>x: {{ pdfx }}</p>-->
      <!--        <p>y: {{ pdfy }}</p>-->

      <!--        <code>{{ currentPagePoiList }}</code>-->
      <!--        <p>&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;</p>-->
      <!--        <code>{{ currentPageSealsList }}</code>-->
      <!--      </div>-->
    </div>
    <div class="operateBtn">
      <div>
        <span style="margin-right: 10px"
          >跳转
          <el-input
            class="jumpInput"
            type="number"
            v-model.number="jumpPageNum"
            @blur="changePage(jumpPageNum, 'jump')"
          ></el-input>
          页</span
        >
        <el-button
          :disabled="pdfParams.pageNum === 1"
          type="primary"
          @click="changePage(-1)"
          >上一页</el-button
        >
        <el-button
          :disabled="pdfParams.pageNum === pdfParams.totalPageNum"
          type="primary"
          @click="changePage(1)"
          >下一页</el-button
        >
        <el-button v-if="showResetBtn" type="primary" @click="resetPoiList"
          >清空</el-button
        >
      </div>
    </div>
  </div>
</template>

<script>
import {
  ref,
  defineComponent,
  computed,
  reactive,
  getCurrentInstance
} from "vue-demi";
import { useMouse, useElementBounding, useScroll } from "@vueuse/core";
import { useStore } from "@/hooks/useVueApi";

import vuePdfJs from "vue-pdf";
import CMapReaderFactory from "vue-pdf/src/CMapReaderFactory";
import DragItem from "./dragItem.vue";
import { judgePoiInPdf } from "../utils";
import projectMixins from "@/views/electronicSignature/mixins/index";
import deepmerge from "deepmerge";

export default defineComponent({
  name: "makePdf",
  mixins: [projectMixins],
  props: {
    needSign: {
      type: Boolean,
      default: false
    },
    showResetBtn: {
      type: Boolean,
      default: true
    }
  },
  components: {
    DragItem,
    vuePdfJs
  },
  setup(props) {
    const store = useStore();
    const init = (poiList, url, sealsList) => {
      allPoiList.value = poiList;
      pdfParams.url = url;
      allSealsList.value = sealsList || [];
      setSealsList();
      setPoiList();
      getPafTotalPageNum();
    };

    const vm = getCurrentInstance();

    const allPoiList = ref([]);
    let allSealsList = ref([]);
    const showDragItem = ref(true);

    /* 坐标相关逻辑 */
    const vuePdf = ref(null);
    const { top, left } = useElementBounding(vuePdf);

    const layer = ref(null);
    const marginLeft = computed(() => {
      // return left.value - boundingBox.left.value;
      return 140;
    });
    let { x: poix, y: poiy } = useMouse();

    const { y: scrollY } = useScroll(layer);

    // left,bottom pdf左下角原点的坐标（后端使用）
    // domx,domy dragItem相对pdfbox的绝对定位（前端使用）
    const translatePoi = (x, y, type) => {
      let domyHeight = 22;
      if (type === "sign") {
        domyHeight = 100;
      }

      const pdfx = Number((x - left.value).toFixed(0));
      const pdfy = Number((841 + top.value - y).toFixed(0));
      const domx = Number((x - left.value + marginLeft.value).toFixed());
      const domy = Number((y - top.value - domyHeight).toFixed(0));
      return {
        left: pdfx,
        bottom: pdfy,
        domx: domx,
        domy: domy
      };
    };

    /* 拖拽元素 */
    const pdfParams = reactive({
      url: "",
      pageNum: 1,
      scale: 100,
      totalPageNum: 0,
      height: 0,
      scrollHeight: 0
    });
    const jumpPageNum = ref(1);
    const pdfScale = ref(100);

    const handleClick = data => {
      return new Promise((resolve, reject) => {
        if (allPoiList.value.length) {
          allPoiList.value.forEach(item => {
            item.isCurrent = false;
          });
        }
        if (allSealsList.value.length) {
          allSealsList.value.forEach(item => {
            item.isCurrent = false;
          });
        }
        if (data.x) {
          poix.value = data.x;
        }
        if (data.y) {
          poiy.value = data.y;
        }
        let poiItem = {};
        const { left, bottom } = translatePoi(
          poix.value,
          poiy.value,
          data.type
        );
        // 判断点击的位置是否在pdf内
        if (!judgePoiInPdf(left, bottom)) {
          reject(false);
          return;
        }
        poiItem.left = left;
        poiItem.bottom = bottom;
        const poiListLength = allPoiList.value.length;
        const sealsListLength = allSealsList.value.length;
        poiItem.isCurrent = true;
        poiItem.pageNum = pdfParams.pageNum;
        poiItem.qty = poiListLength + 1;
        poiItem.type = data.type;
        poiItem.width = 100;
        poiItem.height = 20;
        if (poiItem.type === "sign") {
          poiItem.qty = sealsListLength + 1;
          poiItem.height = 100;
          poiItem.signTime = {
            dateFormat: "",
            posX: left,
            posY: poiItem.bottom - 40,
            posPage: sealsListLength + 1,
            width: 100,
            height: 20
          };
          poiItem.qzyhfl = data.qzyhfl;
          poiItem.sealUserType = "";
          poiItem.sealUserTypeCode = "";
          poiItem.signMainBody = "";
          poiItem.signMainBodyCode = "";
          poiItem.sealId = "";
          poiItem.sealName = "";
          poiItem.order = poiItem.qty;
          if (["1", "3"].includes(poiItem.qzyhfl)) {
            poiItem.height = 40;
          }
          allSealsList.value.push(poiItem);
        } else {
          poiItem.paramsName = "";
          poiItem.paramsCode = "";
          allPoiList.value.push(poiItem);
        }
        resolve(true);
      });
    };
    const handleUpdateCurrent = (poi, item, type) => {
      const copyItem = deepmerge({}, item, {
        clone: true
      });
      allPoiList.value.forEach(poiItem => {
        poiItem.isCurrent = false;
      });
      allSealsList.value.forEach(poiItem => {
        poiItem.isCurrent = false;
      });
      item.isCurrent = true;
      if (type === "signTime") {
        item.signTime.width = Number(poi.width.toFixed(0));
        item.signTime.height = Number(poi.height.toFixed(0));
        const heightOffset = copyItem.signTime.height - item.signTime.height;
        item.signTime.posY = item.signTime.posY + heightOffset;
      } else {
        item.width = Number(poi.width.toFixed(0));
        item.height = Number(poi.height.toFixed(0));
        const heightOffset = copyItem.height - item.height;
        item.bottom = item.bottom + heightOffset;
      }
    };
    const handleUpdatePoi = (poi, item, type) => {
      const _poix = Number(poi.x.toFixed(0));
      // 补充poi高度
      const _poiy = Number(poi.y.toFixed(0)) + poi.height;
      const { left, bottom } = translatePoi(_poix, _poiy, item.type);
      if (!judgePoiInPdf(left, bottom)) {
        return;
      }
      if (type === "signTime") {
        item.signTime.posX = left;
        item.signTime.posY = bottom;
      } else {
        item.left = left;
        item.bottom = bottom;
      }
    };
    const resetPoiList = () => {
      allPoiList.value = [];
      allSealsList.value = [];
      setSealsList();
      setPoiList();
    };
    const resetParamsPoiList = () => {
      allPoiList.value = [];
      setPoiList();
    };
    const setPoiParams = async data => {
      await handleClick(data);
      let currentPoi = allPoiList.value.find(x => x.isCurrent);
      let currentSeals = allSealsList.value.find(x => x.isCurrent);
      if (currentPoi) {
        currentPoi.paramsName = data.paramsName;
        currentPoi.paramsCode = data.paramsCode;
        setPoiList();
      } else if (currentSeals) {
        currentSeals.sealUserType = data.qzyhflName;
        currentSeals.sealUserTypeCode = data.qzyhfl;
        currentSeals.signMainBody = data.qsztName;
        currentSeals.signMainBodyCode = data.qszt;
        currentSeals.sealId = data.qsfId;
        currentSeals.sealName = data.qsf;
        if (data.qsrqName !== "无") {
          currentSeals.signTime.dateFormat = data.qsrqName;
        } else {
          delete currentSeals.signTime;
        }
        setSealsList();
      } else {
        vm.proxy.$message("请先确认pdf坐标点");
      }
    };

    const currentPagePoiList = computed(() => {
      const current = allPoiList.value.filter(
        x => x.pageNum === pdfParams.pageNum
      );
      const list = current.map(item => {
        let domyHeight = item.height - 20;
        item.domx = item.left + marginLeft.value;
        item.domy = 819 - item.bottom - domyHeight;
        return item;
      });
      return list;
    });
    const currentPageSealsList = computed(() => {
      const current = allSealsList.value.filter(
        x => x.pageNum === pdfParams.pageNum
      );
      const list = current.map(item => {
        let domyHeight = 0;
        if (item.type === "sign") {
          domyHeight = item.height - 20;
          if (["1", "3"].includes(item.qzyhfl)) {
            domyHeight = 18;
          }
        }
        item.domx = item.left + marginLeft.value;
        item.domy = 819 - item.bottom - domyHeight;
        if (item.signTime) {
          item.signTime.domx = item.signTime.posX + marginLeft.value;
          item.signTime.domy =
            819 - item.signTime.posY - (item.signTime.height - 20);
        }
        return item;
      });
      return list;
    });
    const handleRemove = (item, index, type) => {
      if (type === "params") {
        allPoiList.value = allPoiList.value.filter(x => x.qty != item.qty);
        setPoiList();
      } else if (type === "sign") {
        allSealsList.value = allSealsList.value.filter(
          x => x.signMainBodyCode != item.signMainBodyCode
        );
        setSealsList();
      } else {
        item.signTime = "";
        delete item.signTime;
      }
    };

    /* pdf参数相关 */
    const pdfx = computed(() => {
      // return (poix.value - left.value) / 1.2;
      return poix.value - left.value;
    });
    const pdfy = computed(() => {
      // return 841 * 1.2 + top.value - poiy.value;
      return 841 + top.value - poiy.value;
    });
    const getPafTotalPageNum = () => {
      const currntPdf = vuePdfJs.createLoadingTask({
        url: pdfParams.url,
        CMapReaderFactory
      });
      currntPdf.promise.then(pdf => {
        pdfParams.totalPageNum = pdf._pdfInfo.numPages;
      });
    };
    const changePage = (num, type) => {
      showDragItem.value = false;
      if (type === "jump") {
        let jumpNum = Number(num);
        if (jumpNum < 1) jumpNum = 1;
        if (pdfParams.totalPageNum && jumpNum > pdfParams.totalPageNum)
          jumpNum = pdfParams.totalPageNum;
        jumpPageNum.value = jumpNum;
        pdfParams.pageNum = jumpNum;
      } else {
        pdfParams.pageNum = pdfParams.pageNum + num;
        jumpPageNum.value = pdfParams.pageNum;
      }
      setTimeout(() => {
        showDragItem.value = true;
      }, 0);
    };
    const updataSealsList = data => {
      allSealsList.value = data;
    };
    const setSealsList = () => {
      const storeData = JSON.parse(JSON.stringify(allSealsList.value));
      store.dispatch("electronicSignature/saveSealsList", storeData);
    };
    const updataPoiList = data => {
      allPoiList.value = data;
    };
    const setPoiList = () => {
      const copyAllPoiList = JSON.parse(JSON.stringify(allPoiList.value));
      store.dispatch("electronicSignature/saveStorePoiList", copyAllPoiList);
    };

    return {
      layer,
      vuePdf,
      pdfParams,
      jumpPageNum,
      poix,
      poiy,
      scrollY,
      pdfx,
      pdfy,
      top,
      showDragItem,
      allPoiList,
      allSealsList,
      currentPagePoiList,
      currentPageSealsList,
      handleClick,
      handleUpdateCurrent,
      handleRemove,
      handleUpdatePoi,
      resetPoiList,
      setPoiParams,
      translatePoi,
      changePage,
      setSealsList,
      updataSealsList,
      updataPoiList,
      setPoiList,
      init,
      resetParamsPoiList
    };
  }
});
</script>

<style lang="scss" scoped>
.makePdf {
  .pdfBox {
    position: relative;
    height: 600px;
    overflow-y: scroll;
    overflow-x: hidden;

    &::-webkit-scrollbar {
      width: 0;
      background-color: transparent;
    }
  }
  .pdf {
    position: absolute;
    // transform: scale(1.2);
    transform-origin: left bottom;
    width: 595px;
    height: 841px;
    text-align: center;
    border: 1px solid red;
    margin-left: 140px;
    // margin: 0 auto;
  }
  .poiList {
    position: fixed;
    left: 200px;
    top: 300px;
    width: 200px;
  }
  .operateBtn {
    text-align: center;
  }
  .jumpInput {
    width: 50px;
  }
  .jumpInput::v-deep input::-webkit-outer-spin-button,
  .jumpInput::v-deep input::-webkit-inner-spin-button {
    -webkit-appearance: none !important;
  }
  .jumpInput::v-deep input[type="number"] {
    -moz-appearance: textfield;
  }
}
</style>
