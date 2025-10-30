export function handleBusinessPage(path, type) {
  let reg = /\$\[.*?\]/g;
  let businessPage = path;
  let match = businessPage.match(reg);
  if (match) {
    match.forEach(item => {
      let key = item.replace("$[", "").replace("]", "");
      businessPage = businessPage.replace(item, type);
    });
  }

  return businessPage;
}
