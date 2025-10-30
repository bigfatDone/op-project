<template>
  <div class="taskJump">
    <van-loading />
  </div>
</template>

<script>
import flow from "@/api/flow.js";
export default {
  name: "TaskJump",
  data() {
    return {
      detail: {},
      type: ""
    };
  },
  async mounted() {
    sessionStorage.setItem("toCloseWebview", true);
    this.$store.dispatch("login/loadCurrentUser").then(() => {
      this.type = this.$route.query.type;
      if (this.type === "read") {
        this.toJumpRead()
      } else if (this.type === "task") {
        this.toJumpTask()
      }
    })
  },
  methods: {
    toJumpRead() {
      const { id, instId } = this.$route.query;
      if (!id || !instId) {
        this.$toast("获取不到待阅id，请联系管理员处理");
        return;
      }
      this.$router.push("/inst/" + instId + "/read/" + id);
    },
    getTaskDetail() {
      return new Promise((resolve, reject) => {
        let params = {
          querys: [{
            property: "ID_",
            value: this.$route.query.id,
            operation: "EQUAL",
            relation: "AND",
          }]
        }
        flow
          .getMobileTodoList(params)
          .then(response => {
            if (response.rows.length) {
              resolve(response.rows[0]);
            } else {
              this.$toast("流程单您已处理过，无法再进行处理！");
              reject(false);
            }
          })
          .catch(() => {
            this.$toast("流程单您已处理过，无法再进行处理！");
            reject(false);
          });
      });
    },
    async toJumpTask() {
      const row = await this.getTaskDetail();
      const hideProcess = false;
      if (row.status == "CLOCKIN") {
        if (window === top) {
          this.$router.push({
            path: "/djsClockin/" + row.procInstId + "/" + row.id,
            query: {
              hideProcess: hideProcess
            }
          });
        } else {
          const goRouter = `${window.location.origin}/djsClockin/${row.procInstId}/${row.id}?hideProcess=${hideProcess}`
          window.parent.location.href = goRouter
        }
        return;
      }

      if (row.status == "SHARE" || row.status == "BACKSHARE") {
        if (row.identityList && row.identityList.length == 1) {
          this.$router.push({
            path: "/task/" + row.id + "/" + row.identityList[0].id,
            query: {
              hideProcess: hideProcess
            }
          });
        } else {
          let html =
            "<select ref=" +
            Math.random() +
            ' id="approvalLeaderSelect" style="width: 200px;height: 30px;border-radius: 4px;margin: 20px 70px;" ><option value="">请选择</option>';
          row.identityList.forEach(identity => {
            html +=
              '<option value="' +
              identity.id +
              '">' +
              identity.name +
              "</option>";
          });
          html += "</select>";
          let this_ = this;
          this.$alert(html, "请选择一个领导代为审批", {
            dangerouslyUseHTMLString: true,
            beforeClose: function(action, instance, done) {
              if (action == "confirm") {
                let se = document.getElementById("approvalLeaderSelect");
                if (se.selectedIndex == 0) {
                  this.$toast("请选择代为审批的领导");
                } else {
                  instance.close();
                  this_.$router.push({
                    path:
                      "/task/" + row.id + "/" + se[se.selectedIndex].value,
                    query: {
                      hideProcess: hideProcess
                    }
                  });
                }
              } else {
                instance.close();
              }
            }
          });
        }
      } else {
        this.$router.push({
          path: "/task/" + row.id + "/0",
          query: {
            hideProcess: hideProcess
          }
        });
      }
    },
  }
}
</script>

<style scoped>
.taskJump {
  text-align: center;
  line-height: 100vh;
}
</style>
