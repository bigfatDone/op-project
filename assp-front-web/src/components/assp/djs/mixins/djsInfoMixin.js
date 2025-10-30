import html2canvas from "html2canvas";
import QRCode from "qrcode";
import req from "@/request.js";
export default {
  data() {
    return {
      djsQrcode: "",
      djsPoster: "",
      isrefresh: false,
      elementToCapture: null,
      dynamicTags: [],
      djsDealerCommentsList: [],
      pageResult: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      djsList: [],
      userPhoto: "",
      photoAlbum: [],
      selfIntroduction: [],
      deleFile: null,
      inputVisible: false,
      inputValue: "",
      data: {
        djsInfo: { jobLevel: "" },
        djsCaseList: [],
        serviceItenVoList: []
      },
      recordTableData: [],
      form: {
        name: "",
        region: "",
        date1: "",
        date2: "",
        delivery: false,
        type: [],
        resource: "",
        desc: "",
        time: ""
      },
      addRecord: {
        company: "",
        position: "",
        startDt: "",
        endDt: "",
        content: "",
        time: ""
      },
      dialogFormVisible: false,
      isEditRecord: false,
      editRecordIndex: null,
      dialogLoading: false,
      recordRules: {
        company: [
          { required: true, message: "请输入公司名称", trigger: "blur" }
        ],
        position: [{ required: true, message: "请输入职位", trigger: "blur" }],
        content: [
          { required: true, message: "请输入工作内容", trigger: "blur" }
        ],
        time: [{ required: true, message: "请选择工作时间", trigger: "blur" }]
      },
      propsFn: {
        src: "attachmentUrl",
        name: "attachmentName"
      },
      serveProject: "",
      refDepartmentList: [],
      djsServiceInfoList: [],
      serviceSeleItem: "",
      curServiceData: {},
      curServiceIndex: 0
    };
  },
  computed: {
    isYG() {
      return this.curServiceData.businessLineId === "OP-YG0";
    },
    isDJG() {
      // 整装大家居
      return this.curServiceData.businessLineId === "OP-DJG1";
    },
    isDJJ() {
      let isDjj = this.djsServiceInfoList.find(item => {
        return ["OP-YG0", "OP-DJG1", "OP-CG0"].includes(item.businessLineId);
      });
      return isDjj ? true : false;
    },
    isDJGZDYXDJ() {
      // 整装大家居主动营销
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "ZDYXDJ"
      );
    },
    isDJGPXDJ() {
      // 整装大家居培训点将
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "PXDJ"
      );
    },
    isRZSXFNDJ() {
      // 软装销售赋能点将
      return (
        this.curServiceData.businessLineId === "OP-RZ0" &&
        this.curServiceData.djType === "XSFNZC"
      );
    },
    isErbuXMZDJ() {
      // 二部项目制点将
      return (
        this.curServiceData.businessLineId === "OP-CG0" &&
        this.curServiceData.djType === "XMZDJ"
      );
    },
    isShowRelatedDept() {
      return this.isDJGPXDJ || this.isDJGZDYXDJ || this.isCGPXDJ;
    },
    jobTree: function() {
      return this.curServiceData.djType == "TKLDJ";
    },
    buttonText() {
      let buttonTxt = "";
      this.isEditRecord ? (buttonTxt = "确认") : (buttonTxt = "确认添加");
      return buttonTxt;
    },
    dialogTitle() {
      let dialogTitle = "";
      this.isEditRecord ? (dialogTitle = "编辑") : (dialogTitle = "添加");
      return dialogTitle;
    },
    jobLevel: function() {
      return this.curServiceData.businessLineId
        ? this.curServiceData.businessLineId + "_" + this.curServiceData.djType
        : "";
    },
    specialityTree: function() {
      return this.curServiceData.businessLineId == "OP-MM0";
    },
    serviceLabelWidth() {
      return ["OP-YG0", "OP-CG0"].includes(
        this.curServiceData.businessLineId
      ) && ["ZSSJDJ", "ZSSJDJ2"].includes(this.curServiceData.djType)
        ? "120px"
        : "90px";
    },
    // 主要成绩可填长度
    mainAchievementsStrLength() {
      if (
        this.data.djsInfo.businessLineId === "OP-YG0" &&
        this.data.djsInfo.djType == "TKLDJ"
      ) {
        return 100;
      } else {
        return 500;
      }
    },
    extendedFields() {
      let extendedFields = [];
      if (
        ["OP-YG0", "OP-CG0"].includes(this.curServiceData.businessLineId) &&
        ["ZSSJDJ", "ZSSJDJ2"].includes(this.curServiceData.djType)
      ) {
        extendedFields = [
          {
            name: "所属软装设计师",
            lableWidth: "120px",
            key: "softOutfitDesigner",
            type: "userselector",
            rules: []
          }
        ];
      }
      return extendedFields;
    }
  },
  methods: {
    setDjsQrcode() {
      let mobileUrl = req.getContext().mobile;
      let that = this;
      let url = mobileUrl + "/selectDjsType/" + this.data.djsInfo.userId;
      QRCode.toDataURL(url, { width: 230, margin: 1 }).then(res => {
        that.djsQrcode = res;
        that.$refs.djsPoster.initPoster(
          that.data,
          that.userPhoto,
          res,
          this.captureAndDownloadPageAsImage
        );
      });
    },
    downloadImg(value, name, size) {
      const img = new Image();
      img.src = value;
      img.setAttribute("crossOrigin", "Anonymous");
      img.onload = function() {
        const canvas = document.createElement("canvas");
        canvas.width = size.width || 230;
        canvas.height = size.height || 230;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
          console.log("blob", blob);
          let blobUrl = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = blobUrl;
          a.download = `点将师${name}.png`;
          a.click();
        });
      };
    },
    captureAndDownloadPageAsImage(type) {
      if (type == -1) {
        if (this.data.djsInfo.poster) that.djsPoster = this.data.djsInfo.poster;
        return;
      }
      if (!this.elementToCapture)
        this.elementToCapture = document.getElementById(this.djsPosterId);
      let that = this;
      html2canvas(this.elementToCapture).then(canvas => {
        that.djsPoster = canvas.toDataURL("image/png");
        if (that.isrefresh) {
          that.$message({
            message: "刷新成功",
            type: "success"
          });
        } else {
          that.isrefresh = true;
        }
      });
    },
    formatDeptName(value) {
      return value ? value.split(",") : [];
    },
    setRefDepartmentList() {
      if (!this.isDJGPXDJ && !this.isDJGZDYXDJ && !this.isCGPXDJ) return;
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        const dicType = this.isCGPXDJ
          ? `${this.curServiceData.businessLineId}_DEPT_${this.curServiceData.djType}`
          : `${this.curServiceData.businessLineId}_DEPT`;
        if (res[dicType] && res[dicType].length) {
          this.refDepartmentList = [];
          res[dicType].forEach(item => {
            this.refDepartmentList.push({ label: item.name, value: item.key });
          });
        }
      });
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    },
    loadData(param, cb) {
      req
        .post("${portal}/assp/djsComment/v1/getDjsCommentList", param)
        .then(response => {
          this.djsDealerCommentsList = response.data.data.rows;
          this.pageResult = {
            page: response.data.data.page,
            pageSize: response.data.data.pageSize,
            total: response.data.data.total
          };
        })
        .finally(() => cb());
    },
    deleteDjsCase(row) {
      this.$confirm("删除后不可恢复，请确认是否继续删除？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let url =
            window.context.portal + "/assp/djsCase/v1/remove?ids=" + row.id;
          req.remove(url).then(res => {
            if (res.data.state) {
              this.$message.success(res.data.message);
              this.data.djsCaseList.remove(row);
            }
          });
        })
        .catch(() => {});
    },
    back() {
      this.$router.go("-1");
    },
    userPhotoSuccess(data) {
      this.data.djsInfo.photo = data.file.filePath;
      this.userPhoto = req.getContext().oss + data.file.filePath;
    },
    downloadFile(tag) {
      req.downloadFile(req.getContext().oss + tag.filePath, tag.fileName);
    },
    formatFilePath(array) {
      if (array) {
        return JSON.parse(array);
      }
      return [];
    },
    onConfirm(data) {
      let djsCase = data.djsCase;
      djsCase.djsId = this.data.djsInfo.id;
      let url = window.context.portal + "/assp/djsCase/v1/save";
      req.post(url, djsCase).then(res => {
        if (res.data.state) {
          djsCase.id = res.data.value;
          this.$message.success(res.data.message);
          if (data.index != undefined) {
            this.data.djsCaseList[data.index] = djsCase;
            this.data.djsCaseList.push({});
            this.data.djsCaseList.splice(-1);
          } else {
            this.data.djsCaseList.push(djsCase);
          }
          this.$refs.caseEditDialog.closeDialog();
          // this.initDjsinfo();
        }
      });
    },
    addDjsCaseList(obj, index) {
      this.$refs.caseEditDialog.showDialog(obj, index);
    },
    save() {
      if (this.dynamicTags.length > 0) {
        this.data.djsInfo.goodServiceItem = this.dynamicTags.join(",");
      }
      var that = this;
      this.$refs.form.validate(valid => {
        if (valid) {
          let djsInfo = this.data.djsInfo;
          that.handleSave({
            id: djsInfo.id,
            mobile: djsInfo.mobile,
            goodServiceItem: djsInfo.goodServiceItem,
            personalDesc: djsInfo.personalDesc,
            photo: djsInfo.photo,
            selfIntroduction:
              this.selfIntroduction && this.selfIntroduction.length
                ? JSON.stringify(this.selfIntroduction)
                : ""
          });
        } else {
          this.$message.error("表单校验不通过");
          return false;
        }
      });
    },
    handleSave(param, type) {
      let url = window.context.portal + "/assp/djsInfo/v1/updateDjsVo";
      req.post(url, param).then(res => {
        if (res.data.state) {
          this.$message.success(
            type ? "个人介绍视频上传成功" : res.data.message || "点将师保存成功"
          );
        }
      });
      this.deleFile && this.handleRemove(this.deleFile);
    },
    handleRemove(file, newfile) {
      let url = `${window.apiageway}/attachment/attachment/deleteAttachment`;
      const formData = new FormData();
      formData.append("path[]", file.path);
      this.$http
        .request({ url, method: "DELETE", data: formData })
        .then(res => {
          console.log(res);
        })
        .finally(() => {
          this.deleFile = newfile || null;
        });
    },
    showInput() {
      this.inputVisible = true;
      this.$nextTick(_ => {
        this.$refs.saveTagInput.$refs.input.focus();
      });
    },
    handleClose(tag) {
      this.dynamicTags.splice(this.dynamicTags.indexOf(tag), 1);
    },
    handleInputConfirm() {
      let inputValue = this.inputValue;
      if (inputValue) {
        this.dynamicTags.push(inputValue);
      }
      this.inputVisible = false;
      this.inputValue = "";
    },
    // 确认添加/编辑履历
    confirmARecord() {
      this.$refs["recordForm"].validate(valid => {
        if (valid) {
          this.dialogLoading = true;
          let addRecord = JSON.parse(JSON.stringify(this.addRecord));
          addRecord.startDt = this.addRecord.time[0];
          addRecord.endDt = this.addRecord.time[1];
          addRecord.djsId = this.djsId;
          delete addRecord.time;
          if (!this.isEditRecord) {
            this.recordTableData.unshift(addRecord);
          } else {
            addRecord.id = this.recordTableData[this.editRecordIndex].id;
            this.recordTableData.splice(this.editRecordIndex, 1, addRecord);
          }
          req
            .post("${portal}/assp/djsResume/v1/save", addRecord)
            .then(res => {
              if (res.status === 200) {
                this.dialogLoading = false;
                this.$message.success(res.data.data);
              }
            })
            .catch(() => {});
          this.dialogFormVisible = false;
        }
      });
    },
    addRecordList() {
      this.isEditRecord = false;
      this.addRecord = {
        company: "",
        position: "",
        startDt: "",
        endDt: "",
        content: "",
        time: []
      };
      this.dialogFormVisible = true;
    },
    editRecordList(row, index) {
      this.editRecordIndex = index;
      this.isEditRecord = true;
      this.addRecord = Object.assign(this.addRecord, row);
      this.addRecord.time = [row.startDt, row.endDt];
      this.dialogFormVisible = true;
    },
    removeRecordList(row, index) {
      this.$confirm("删除后不可恢复，请确认是否继续删除？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let url =
            window.context.portal + "/assp/djsResume/v1/remove?ids=" + row.id;
          req.remove(url).then(res => {
            if (res.data.status) {
              this.recordTableData.splice(index, 1);
              this.$message.success("删除成功");
            }
          });
        })
        .catch(() => {});
    },
    uploadPhotoAlbum() {
      let peopleList = [];
      if (this.photoAlbum.length > 0) {
        peopleList = this.photoAlbum.map(item => {
          return {
            businessId: this.djsId,
            businessType: "djsAlbum",
            attachmentName: item.filename || item.attachmentName,
            attachmentSize: item.size || item.attachmentSize,
            attachmentType: item.file
              ? item.file.file.type
              : item.attachmentType,
            attachmentUrl: item.fullPath || item.attachmentUrl,
            suffix: item.suffix
          };
        });
      } else {
        peopleList = [{ businessId: this.djsId }];
      }
      let url = window.context.portal + "/assp/attachment/v1/save";
      req.post(url, peopleList).then(res => {
        if (res.data.status) {
          // this.$message.success(res.data.message);
        }
      });
    },
    selfIntroductionSuccess(response, file, fileList) {
      console.log(file);
      this.selfIntroduction = [
        {
          uid: file.uid,
          djsId: this.djsId,
          attachmentName: file.filename || file.attachmentName,
          attachmentSize: file.size || file.attachmentSize,
          attachmentType: file.file ? file.file.file.type : file.attachmentType,
          attachmentUrl: file.fullPath || file.attachmentUrl,
          suffix: file.suffix,
          path: file.path
        }
      ];
      this.handleSave(
        {
          id: this.djsId,
          selfIntroduction: JSON.stringify(this.selfIntroduction)
        },
        1
      );
    },
    selfIntroductionRemove(file, fileList) {
      if (this.deleFile) {
        this.handleRemove(this.deleFile, file);
      } else {
        this.deleFile = file;
      }
    }
  }
};
