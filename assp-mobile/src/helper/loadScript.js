export default function remoteLoad(url, isCallback) {
  const r = { createScript: null, removeScript: null };
  r.createScript = url2 => {
    const scriptElement = document.createElement("script");
    document.body.appendChild(scriptElement);
    const promise = new Promise((resolve, reject) => {
      scriptElement.addEventListener(
        "load",
        e => {
          r.removeScript(scriptElement);
          if (!isCallback) {
            resolve(e);
          }
        },
        false
      );
      scriptElement.addEventListener(
        "error",
        e => {
          r.removeScript(scriptElement);
          reject(e);
        },
        false
      );
      if (isCallback) {
        window.callback = () => {
          resolve();
          window.callback = null;
        };
      }
    });
    if (isCallback) {
      url2 += "&callback=callback";
    }
    scriptElement.src = url2;
    return promise;
  };
  r.removeScript = scriptElement => {
    document.body.removeChild(scriptElement);
  };
  return r.createScript(url);
}
