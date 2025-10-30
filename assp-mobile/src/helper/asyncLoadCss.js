export default function asyncLoadCss(url) {
  return new Promise((resolve, reject) => {
    const hasLoaded = document.querySelector(`link[href="${url}"]`);
    if (hasLoaded) {
      resolve();
      return;
    }
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    document.body.appendChild(link);
    link.onload = () => {
      resolve();
    };
    link.onerror = () => {
      reject();
    };
  });
}
