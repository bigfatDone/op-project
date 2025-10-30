export default function asyncLoadJs(url, isNewLoad) {
  return new Promise((resolve, reject) => {
    const hasLoaded = document.querySelector(`script[src="${url}"]`);
    if (hasLoaded && isNewLoad) {
      hasLoaded.parentNode.removeChild(hasLoaded);
    }
    if (hasLoaded && !isNewLoad) {
      resolve();
      return;
    }
    let script = document.createElement("script");
    script.type = "text/javascript";
    script.src = url;
    document.body.appendChild(script);
    script.onload = () => {
      resolve();
    };
    script.onerror = () => {
      reject();
    };
  });
}
