<template>
  <van-row type="flex" class="content">
    <van-col span="10">
      <el-input
        v-model="currentDate"
        suffix-icon="el-icon-date"
        placeholder="开始日期"
        clearable
        readonly
        :disabled="disabled"
        @clear="clearDate"
        @focus="openDatePicker"
      >
      </el-input>
    </van-col>
    <van-col span="3" style="text-align: center;line-height: 32px;">至</van-col>
    <van-col span="10">
      <el-input
        v-model="currentDate1"
        suffix-icon="el-icon-date"
        placeholder="结束日期"
        clearable
        readonly
        :disabled="disabled"
        @clear="clearDate"
        @focus="openDatePicker"
      >
      </el-input>
    </van-col>
    <van-calendar
      ref="calendar"
      v-model="show"
      :minDate="minDate"
      type="range"
      @close="onClose"
      @confirm="onConfirm"
      color="#f08519"
      :allow-same-day="true"
    />
  </van-row>
</template>
<script>
import { Calendar } from "vant";
import dayjs from "dayjs";
export default {
  components: {
    [Calendar.name]: Calendar
  },
  props: {
    value: {
      type: Array,
      default: () => {
        return [null, null];
      }
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    let minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);
    // let day = dayjs("2023-05-20");
    // console.log(day);
    // console.log(day.$d);
    // console.log(dayjs().add(1, "day"));
    // if (day.$d) {
    //   console.log(day.$d.getDate());
    // }
    return {
      currentDate: "",
      currentDate1: "",
      minDate,
      show: false,
      selectedDate: null
    };
  },
  methods: {
    clearDate() {
      this.currentDate = "";
      this.currentDate1 = "";
    },
    openDatePicker() {
      if (this.disabled) return;
      this.show = true;
    },
    onClose() {
      this.show = false;
    },
    onConfirm(values) {
      console.log(values);
      this.currentDate = dayjs(values[0]).format("YYYY-MM-DD");
      this.currentDate1 = dayjs(values[1]).format("YYYY-MM-DD");
      this.show = false;
      this.$emit("input", [this.currentDate, this.currentDate1]);
    },
    setVal(value) {
      let newValue = [null, null];
      if (value) {
        this.currentDate = value[0];
        this.currentDate1 = value[1];
        newValue = value.map(item => {
          if (item) {
            return dayjs(item).$d;
          }
          return null;
        });
      }
      this.$refs.calendar.reset(newValue);
      this.$emit("input", [this.currentDate, this.currentDate1]);
    }
  }
};
</script>
