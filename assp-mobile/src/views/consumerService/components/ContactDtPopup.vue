<script>
import { ref } from "@vue/composition-api";
import { computed } from "vue-demi";
import dayjs from "dayjs";

export default {
  name: "ContactDtPopup",
  props: {
    startTime: {
      type: [String, Number],
      default: ""
    },
    endTime: {
      type: [String, Number],
      default: ""
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },
  setup(props, ctx) {
    const currentDate = ref(new Date());
    const minDate = ref(new Date());
    const currentDateKey = ref(null);
    const showDatePicker = ref(false);

    const acceptContactDtStart = computed({
      get: function() {
        return props.startTime;
      },
      set: function(val) {
        ctx.emit("update:startTime", val);
      }
    });
    const acceptContactDtEnd = computed({
      get: function() {
        return props.endTime;
      },
      set: function(val) {
        ctx.emit("update:endTime", val);
      }
    });
    function showDatePickerPopup(key, defaultValue) {
      if (!props.isEdit) {
        return;
      }
      showDatePicker.value = true;
      currentDate.value = defaultValue;
      currentDateKey.value = key;
      if (key === "acceptContactDtStart") {
        minDate.value = new Date(acceptContactDtStart.value);
      }
      if (key === "acceptContactDtEnd") {
        minDate.value = new Date(acceptContactDtStart.value);
      }
    }
    function onDateConfirm(date) {
      showDatePicker.value = false;
      if (currentDateKey.value === "acceptContactDtStart") {
        acceptContactDtStart.value = dayjs(date).valueOf();
      }
      if (currentDateKey.value === "acceptContactDtEnd") {
        acceptContactDtEnd.value = dayjs(date).valueOf();
      }
    }
    return {
      showDatePickerPopup,
      onDateConfirm,
      showDatePicker,
      currentDateKey,
      minDate,
      currentDate,
      acceptContactDtStart,
      acceptContactDtEnd
    };
  },
  filters: {
    dateformat(date) {
      if (!date) return date;
      return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
    }
  }
};
</script>

<template>
  <div style="color: #333333;font-size: 13px;text-align: right;">
    <div
      style="border: solid 1px #ebedf0; padding: 8px 10px;border-radius: 4px;"
      @click="showDatePickerPopup('acceptContactDtStart', acceptContactDtStart)"
    >
      <span>开始: </span>
      <span style="padding: 0 5px;">{{
        acceptContactDtStart | dateformat
      }}</span>
      <van-icon name="arrow-down" v-if="isEdit" />
    </div>
    <div
      style="border: solid 1px #ebedf0; padding: 8px 10px;border-radius: 4px;margin-top: 10px;"
      @click="showDatePickerPopup('acceptContactDtEnd', acceptContactDtEnd)"
    >
      <span>结束: </span>
      <span style="padding: 0 5px;">{{ acceptContactDtEnd | dateformat }}</span>
      <van-icon name="arrow-down" v-if="isEdit" />
    </div>
    <van-popup v-model="showDatePicker" position="bottom">
      <van-datetime-picker
        v-model="currentDate"
        color="var(--primary-color)"
        type="datetime"
        title="选择年月日时间"
        :min-date="minDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
    /></van-popup>
  </div>
</template>

<style scoped></style>
