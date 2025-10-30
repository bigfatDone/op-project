export default {
  methods: {
    //保存按钮数据
    saveField() {
      return this.settingList;
    },
    //显示字段排序
    sort(index, type) {
      if ("up" == type) {
        if (index === 0) {
          this.$message({
            message: "已经是列表中第一位",
            type: "warning"
          });
        } else {
          let temp = this.settingList[index - 1];
          this.$set(this.settingList, index - 1, this.settingList[index]);
          this.$set(this.settingList, index, temp);
        }
      } else {
        if (index === this.settingList.length - 1) {
          this.$message({
            message: "已经是列表中最后一位",
            type: "warning"
          });
        } else {
          let i = this.settingList[index + 1];
          this.$set(this.settingList, index + 1, this.settingList[index]);
          this.$set(this.settingList, index, i);
        }
      }
    },
    //删除显示字段
    remove(index) {
      this.settingList.splice(index, 1);
    },
    //双击字段列表中的字段时将该字段加入到显示字段
    fillToDisplay(row, event, column) {
      if (!this.isInDisplayFields(row.fieldName)) {
        let data = { ...row };
        if (!this.noRight) data.right = JSON.stringify([{ type: "everyone" }]);
        this.settingList.push(data);
      }
    },
    //将字段列表中的已选字段加入到显示字段列表
    allFillToDisplay() {
      let selectrows = this.getLeftSelection();
      if (!selectrows || selectrows.length < 1) {
        this.$message({
          message: "请在左侧列表中选中字段",
          type: "warning"
        });
      }
      selectrows.forEach(obj => {
        if (!this.isInDisplayFields(obj.fieldName)) {
          let data = { ...obj };
          if (!this.noRight) data.right = JSON.stringify([{ type: "everyone" }]);
          this.settingList.push(data);
        }
      });
    },
    //判断字段是否已在显示字段列表中
    isInDisplayFields(fieldName) {
      if (this.settingList && this.settingList.length > 0) {
        for (let obj of this.settingList) {
          if (obj.fieldName == fieldName) {
            return true;
          }
        }
      }
      return false;
    }
  }
}