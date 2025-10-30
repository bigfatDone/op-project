const formFunction = [
  {
    label: '默认弹出选人窗口',
    desc: '',
    value: `_this.customNextUser = true;
`,
  },
  {
    label: '添加选人弹窗的额外提示',
    desc: '',
    value: `_this.customNextUserDialogMessage = '';
`,
  },
  {
    label: '禁止选择回到本节点',
    desc: '',
    value: `_this.rejectConfig.disableRejectMode = true;
`,
  },
  {
    label: '默认驳回到本节点',
    desc: '',
    value: `_this.rejectConfig.skipHistoryNode = true;
`,
  },
  {
    label: '默认驳回重新提交',
    desc: '',
    value: `_this.rejectConfig.skipHistoryNode = false;
`,
  },
]
export default formFunction
