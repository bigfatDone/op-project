import pako from 'pako'
let Utf8ArrayToStr = function (array) {
  // 数据流转化为字符串, 兼容汉字
  let out = '',
    i = 0,
    len = array.length,
    char1,
    char2,
    char3,
    char4
  while (i < len) {
    char1 = array[i++]
    // 当单个字节时, 最大值 '01111111', 最小值 '00000000' 右移四位 07, 00
    // 当两个字节时, 最大值 '11011111', 最小值 '11000000' 右移四位 13, 12
    // 当三个字节时, 最大值 '11101111', 最小值 '11100000' 右移四位 14, 14
    if (char1 >> 4 <= 7) {
      out += String.fromCharCode(char1)
    } else if (char1 >> 4 == 12 || char1 >> 4 == 13) {
      char2 = array[i++]
      out += String.fromCharCode(((char1 & 0x1f) << 6) | (char2 & 0x3f))
    } else if (char1 >> 4 == 14) {
      char2 = array[i++]
      char3 = array[i++]
      char4 = ((char1 & 0x0f) << 12) | ((char2 & 0x3f) << 6)
      out += String.fromCharCode(char4 | ((char3 & 0x3f) << 0))
    }
  }
  return out
}

// 一个是加密：window.btoa()，一个是解密：window.atob()
function decode(encodedData) {
  // Decode base64 (convert ascii to binary)
  let strData = window.atob(encodedData)

  // Convert binary string to character-number array
  let charData = strData.split('').map(function (x) {
    return x.charCodeAt(0)
  })

  // Turn number array into byte-array
  let binData = new Uint8Array(charData)

  // Pako magic
  let data = pako.ungzip(binData)

  // Convert gunzipped byteArray back to ascii string:
  let decodeData = Utf8ArrayToStr(data)
  return decodeData
}

function encode(data) {
  // Convert ascii string to byte-array
  // let strData = data
  // let charData = strData.split('').map(function (x) {
  //   return x.charCodeAt(0)
  // })
  let binData = new TextEncoder().encode(data)

  // Pako magic
  let data2 = pako.gzip(binData)

  // Convert gunzipped byteArray back to ascii string:
  let strData2 = String.fromCharCode.apply(null, new Uint16Array(data2))
  return window.btoa(strData2)
}

export { decode, encode }
