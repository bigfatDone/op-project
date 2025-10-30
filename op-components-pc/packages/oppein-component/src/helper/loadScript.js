export default async function loadScript(url) {
  const scriptElement = document.createElement('script')
  document.body.appendChild(scriptElement)
  scriptElement.src = url
  return new Promise((resolve, reject) => {
    scriptElement.addEventListener(
      'load',
      (e) => {
        removeScript()
        resolve(e)
      },
      false
    )
    scriptElement.addEventListener(
      'error',
      (e) => {
        removeScript()
        reject(e)
      },
      false
    )
  })

  function removeScript() {
    document.body.removeChild(scriptElement)
  }
}
