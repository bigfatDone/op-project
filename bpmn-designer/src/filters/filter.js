export const modelStatus = (status) => {
  const statusList = {
    DRAFT: '草稿',
    WAIT_PUBLISH: '待发布',
    PUBLISHED: '已发布',
    STOP: '停用',
  };
  if (statusList[status]) return statusList[status];
  return status;
};

export const modelStatusInfoType = (status) => {
  const statusList = {
    DRAFT: 'info',
    WAIT_PUBLISH: 'info',
    PUBLISHED: 'success',
    STOP: 'danger',
  };
  if (statusList[status]) return statusList[status];
  return status;
};
