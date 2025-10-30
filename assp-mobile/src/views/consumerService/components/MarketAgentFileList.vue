<script>
import { ref, defineComponent, nextTick } from "@vue/composition-api";
import { computed } from "vue-demi";

export default defineComponent({
  name: "marketAgentFileList",
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: {
      type: Array,
      default: () => []
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },
  setup(props, ctx) {
    const marketAgentFileList = computed({
      get: function() {
        return props.value.filter(_ => _.businessType === "MARKET");
      },
      set: function(val) {
        // _.businessType = "MARKET" &&
        // console.log(JSON.stringify(val, null, 8));
        val = val.map(_ => {
          _.businessType = "MARKET";
          return _;
        });
        ctx.emit("update", val);
      }
    });
    const imgFile = ref(null);
    const agentImageList = computed({
      get: function() {
        const list = props.value.filter(_ => _.attachmentType === "IMAGE");
        nextTick(() => imgFile.value.update(list));
        return list;
      },
      set: function(val) {
        val = val.map(_ => {
          _.attachmentType = "IMAGE";
          return _;
        });
        marketAgentFileList.value = [...agentVideoList.value, ...val];
      }
    });

    function fileFullPath(path) {
      return window.context.oss + path;
    }
    const videoFile = ref(null);
    const agentVideoList = computed({
      get: function() {
        const list =
          props.value
            .filter(_ => _.attachmentType === "VIDEO")
            .map(_ => {
              _.src = fileFullPath(_.ossKey);
              _.url =
                fileFullPath(_.ossKey) +
                "?x-oss-process=video/snapshot,t_10000,m_fast";
              _.title = _.attachmentName;
              _.howl = null;
              return _;
            }) || [];
        nextTick(() => videoFile.value.update(list));
        return list;
      },
      set: function(val) {
        val = val.map(_ => {
          _.attachmentType = "VIDEO";
          return _;
        });
        marketAgentFileList.value = [...val, ...agentImageList.value];
      }
    });
    return {
      agentImageList,
      agentVideoList,
      marketAgentFileList,
      videoFile,
      imgFile
    };
  }
});
</script>

<template>
  <div>
    <span>(最多9个，每个100M以内，上传照片/视频可以更快解决问题)</span>
    <div style="padding: 10px 0;color: #333333;">照片：</div>
    <op-file-upload
      accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF"
      ref="imgFile"
      v-model="agentImageList"
      :maxSize="100"
      :maxLength="9"
      size="mini"
      business-type="consumerService/detail/"
      sysPlatForm="ASSP"
      :isUpload="isEdit"
      :isDelete="isEdit"
    ></op-file-upload>
    <div style="padding: 10px 0;color: #333333;">视频：</div>
    <op-file-upload
      ref="videoFile"
      :maxSize="100"
      :maxLength="9"
      accept="avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
      v-model="agentVideoList"
      size="mini"
      business-type="consumerService/detail/"
      sysPlatForm="ASSP"
      :isUpload="isEdit"
      :isDelete="isEdit"
    ></op-file-upload>
  </div>
</template>

<style scoped></style>
