import { Notification } from "element-ui";
import elementDate from "element-ui/lib/utils/date";

const Formulas = {
  elementDate: elementDate,
  d1900: new Date(Date.UTC(1900, 0, 1)),
  WEEK_STARTS: [
    undefined,
    0,
    1,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    1,
    2,
    3,
    4,
    5,
    6,
    0
  ],
  /**
   * 欧派项目自行开发的公式
   * @param {number} a 图纸质量
   * @param {number} b 设计师服务质量
   * @param {number} c 设计师服务态度
   * @param {number} d 现场展示效果
   */
  // 橱柜服务支持满意度计算
  cgfwzcmyd(a, b, c, d) {
    let aa = 0;
    let bb = 0;
    let cc = 0;
    let dd = 0;
    switch (a) {
      case 4:
        aa = 5;
        break;
      case 3:
        aa = 4;
        break;
      case 2:
        aa = 3;
        break;
      case 1:
        aa = 2;
        break;
      case 0:
        aa = 1;
        break;
    }
    switch (b) {
      case 5:
        bb = 5;
        break;
      case 4:
        bb = 4;
        break;
      case 3:
        bb = 3;
        break;
      case 2:
        bb = 2;
        break;
      case 1:
        bb = 1;
        break;
    }
    switch (c) {
      case 4:
        cc = 5;
        break;
      case 3:
        cc = 4;
        break;
      case 2:
        cc = 3;
        break;
      case 1:
        cc = 2;
        break;
      case 0:
        cc = 1;
        break;
    }
    switch (d) {
      case 7:
        dd = 5;
        break;
      case 6:
        dd = 4;
        break;
      case 5:
        dd = 3;
        break;
      case 3:
        dd = 2;
        break;
      case 2:
        dd = 1;
        break;
    }
    return Formulas.AVERAGE(aa, bb, cc, dd);
  },
  // 衣柜服务支持满意度计算
  ygfwzcmyd(a, b, c, d) {
    if (a >= 0 && b >= 0 && c >= 0 && d >= 0) {
      let result = ((a + c) * (5 / 3) + b * (5 / 4) + d) / 4;
      result = result.toFixed(2);
      if (result < 1) {
        result = 1;
      }
      return result;
    }
  },
  //橱柜-培训点将
  //点将结算费用计算:
  // 1、当“点将师管理部门”为“厨电百货经销部、厨电产品企划支部”，时，且“申请培训课程项目”选项值为“点对点类”时，点将结算费用=点将师牌价*实际合计服务天数；
  // 2、当“点将师管理部门”为“厨房培训部”，且“申请培训课程项目”选项值为“点对点类”时，点将结算费用=点将师牌价*实际合计服务天数*培训K值；
  //3、当申请培训课程项目选项值为其他项时，点将结算费用=点将师牌价*实际合计服务天数*区域培训人数系数；
  //参数说明:申请培训课程项目,点将师牌价,实际合计服务天数,K,区域培训人数系数，点将师管理部门；
  pxdjcgdjjsfyjs(sqpxkcxm, djspj, sjhjfwts, k, qypxrsxs, djsglbm) {
    let v;
    if ((djsglbm == "厨电百货经销部" || djsglbm === "厨电产品企划支部") && sqpxkcxm == "点对点类") {
      v = djspj * sjhjfwts;
    } else if (sqpxkcxm == "点对点类") { // 去掉djsglbm == "厨房培训部"，兼容历史流程
      v = djspj * sjhjfwts * k;
    } else {
      v = djspj * sjhjfwts * qypxrsxs;
    }
    if (!v) {
      v = 0;
    }
    return v;
  },
  //培训K值计算
  pxkzjs(lbpjfs, xypjfs) {
    if (lbpjfs && xypjfs) {
      let s = lbpjfs * 0.3 + xypjfs * 0.7;
      let e;
      if (s < 8.5) {
        e = 0.85;
      } else if (8.5 <= s && s < 9) {
        e = 0.95;
      } else if (9 <= s && s < 9.5) {
        e = 1;
      } else if (9.5 <= s && s < 9.8) {
        e = 1.1;
      } else if (s >= 9.8) {
        e = 1.2;
      }
    }
  },
  //预计服务天数：预计点将结束时间-预计点将开始时间+1（不用算到分钟），可编辑，只能小于、不能大于默认值，支持小数点后1位，只能为正数
  cgpxyjfwts(start, end) {
    if (start && end) {
      start = start.replace(/-/g, "/");
      end = end.replace(/-/g, "/");
      return Number(
        (new Date(new Date(end).toLocaleDateString()).getTime() -
          new Date(new Date(start).toLocaleDateString()).getTime()) /
          1000 /
          60 /
          60 /
          24 +
          1
      ).toFixed(1);
    }
  },
  //橱柜的点将结算费用计算(活动类型,点将师牌价,合计服务天数,参训人次系数N1,直播时长系数N2,观看人次系数N3)
  //若活动类型选项为X，点将结算费用为Y：当X=“区域类/大型专项类培训”时，Y=点将师牌价×合计服务天数×参训人次系数N1；当X=“视频直播培训”时，Y=点将师牌价×直播时长系数N2×观看人次系数N3；
  //当X=其他选项时，Y=点将师牌价*50%*（1+结果系数X）
  djjsfyjscg(
    hdlx,
    djspj,
    hjfwts,
    cxrcxs,
    zbscxs,
    gkrcxs,
    jgxs,
    cgmbwcxs,
    mdyxs,
    zc,
    xtlsb
  ) {
    if (zc === "独立工作室总监") {
      return xtlsb.reduce((prev, cur) => {
        return prev + cur.quotation_price * cur.day;
      }, 0);
    }
    jgxs = parseFloat(jgxs);
    let endv;
    if (hdlx == 9) {
      endv = djspj * hjfwts * cxrcxs;
    } else if (hdlx == 10) {
      endv = djspj * zbscxs * gkrcxs;
    } else {
      if (mdyxs) {
        endv = djspj * 0.5 * Formulas.accAdd(1, jgxs) * hjfwts;
      } else {
        endv = djspj * 0.5 * Formulas.accAdd(1, cgmbwcxs * 1) * hjfwts;
      }
    }
    if (!endv) {
      endv = 0;
    }
    return endv;
  },
  //培新点将衣柜
  //点将结算费用计算
  //根据点将师服务项目对应的计费类型（服务项目管理）判断：1、若为按项目，预计点将费用显示点将师牌价（跟服务天数无关）2、若为按天，根据“申请培训课程项目”选项值判断计算方式：
  //（1）选项值为点对点：点将结算费用=点将师牌价*实际合计服务天数（2）选项值为区域培训：点将结算费用=点将师牌价*实际合计服务天数*区域培训系数。
  //参数:1.计费类型2.点将师牌价3.服务培训课程项目4.实际合计服务天数5.区域培训系数
  djjsfyjs(jflx, djspj, fwpxkcxm, sjhjfwts, qypxxs) {
    let end;
    if (jflx == 1) {
      end = djspj;
    } else if (jflx == 2) {
      if (fwpxkcxm == "点对点") {
        end = djspj * sjhjfwts;
      } else if (fwpxkcxm == "区域类") {
        end = djspj * sjhjfwts * qypxxs;
      }
    }
    if (!end) {
      end = 0;
    }
    return end;
  },
  //预计点将费用计算(根据点将师服务项目对应的计费类型（服务项目管理）判断：1、若为按项目，预计点将费用显示点将师牌价（跟服务天数无关）2、若为按天，预计点将费用=点将师牌价*预计合计服务天数)
  //参数:1.计费类型2.点将师牌价3.合计服务天数
  yjdjfyjs(jflx, djspj, hjfwts) {
    let end;
    if (jflx == 1) {
      end = djspj;
    } else if (jflx == 2) {
      end = djspj * hjfwts;
    }
    if (!end) {
      end = 0;
    }
    return end;
  },
  /**
   * @description 木门培训点将 - 预计点将费用计算
   * 预计点将费用计算规则：
   * 点对点：点将师牌价*服务天数
   * 区域类：预计商场数3-9按点将师牌价*服务天数*1.2系数，10-19按点将师牌价*服务天数*1.3系数，20以上按点将师牌价*服务天数*1.5系数
   * 大型专项/样板打造：提示按实际收费标准实施（选择申请培训课程项目为样板打造、培训性质为大型转型类的，则显示按实际收费标准实施）
   * @date 2020-10-16
   * @param {string} pxxz 培训性质
   * @param {number} djspj 点将师牌价
   * @param {number} yjscs 预计商场数
   * @param {number | string} hjfwts 合计服务天数
   */
  mmyjdjfyjs(pxxz, djspj, yjscs, hjfwts) {
    const _hjfwts = Number(hjfwts) || 0;
    const _yjscs = Number(yjscs);
    let num = 0;
    if ((yjscs && Number.isNaN(_yjscs)) || (hjfwts && Number.isNaN(_hjfwts))) {
      return "暂无";
    }
    if (pxxz === "区域类") {
      // if (!yjscs) return "暂无";
      // if (yjscs >= 20) {
      //   num = 1.5 * _hjfwts * djspj;
      // } else if (yjscs >= 10 && yjscs <= 19) {
      //   num = 1.3 * _hjfwts * djspj;
      // } else {
      //   num = 1.2 * _hjfwts * djspj;
      // }
      // ID1093862 预计和实际点将费用的计算公式，无论 yjscs 值等于多少（ yjscs ≥3），均按1.2的系数公式规则
      num = 1.2 * _hjfwts * djspj;
    } else if (pxxz === "大型专项类" || pxxz === "样板打造类") {
      return "按实际费用计算";
    } else {
      num = djspj * _hjfwts;
    }
    if (Number.isNaN(num) || !num) {
      return "暂无";
    } else {
      return num.toFixed(2);
    }
  },
  //-预计服务天数计算
  yjfwts(start, end) {
    if (start && end) {
      start = start.replace(/-/g, "/");
      end = end.replace(/-/g, "/");
      let sHours = new Date(start).getHours();
      let eHours = new Date(end).getHours();
      let eMinutes = new Date(end).getMinutes();
      let eSeconds = new Date(end).getSeconds();

      //得到开始时间后一天凌晨0点
      let stime = new Date(
        new Date(new Date(start).toLocaleDateString()).getTime() +
          24 * 60 * 60 * 1000
      ).getTime();
      //得到结束时间当天的0点
      let etime = new Date(
        new Date(new Date(end).toLocaleDateString()).getTime()
      ).getTime();
      let day = (etime - stime) / 1000 / 60 / 60 / 24;

      //开始小时小于12点则加1天
      if (sHours < 12) {
        day = day + 1;
      } else {
        day = day + 0.5;
      }
      if (eHours == 12 && eMinutes == 0 && eSeconds == 0) {
        day = day + 0.5;
      } else if (eHours == 0 && eMinutes == 0 && eSeconds == 0) {
        day = day + 0;
      } else if (eHours < 12) {
        day = day + 0.5;
      } else {
        day = day + 1;
      }
      return day;
    }
  },
  //参训人次系数N1
  cxrcxsN: item => {
    if (item <= 100) {
      return 1.0;
    } else if (100 < item && item <= 300) {
      return 1.5;
    } else {
      return 2.0;
    }
  },
  //直播时长系数N2
  zbscxsN: item => {
    if (item <= 2) {
      return 0.5;
    } else {
      return 1.0;
    }
  },
  //观看人数系数N3
  gkrsxsN: item => {
    if (item <= 500) {
      return 1.0;
    } else if (500 < item && item <= 1000) {
      return 1.5;
    } else {
      return 2.0;
    }
  },
  //橱柜目标完成系数X1
  cgmbwcxsN: item => {
    if (item) {
      if (item < 0.8) {
        return 0.8;
      } else if (0.8 <= item && item < 0.9) {
        return 0.9;
      } else if (0.9 <= item && item < 1.1) {
        return 1;
      } else if (1.1 <= item && item < 1.2) {
        return 1.1;
      } else {
        return 1.2;
      }
    }
  },
  //满意度系数X2
  mydxsX: item => {
    if (item == 5) {
      return 1.1;
    } else if (item == 4) {
      return 1.05;
    } else if (item == 3) {
      return 1;
    } else if (item == 2) {
      return 0.95;
    } else if (item == 1) {
      return 0.9;
    } else {
      return 0;
    }
  },
  //合计服务天数
  djspjjs: (startTime, endTime) => {
    if (startTime && endTime) {
      startTime = startTime.replace(/-/g, "/");
      endTime = endTime.replace(/-/g, "/");
      const days =
        (new Date(endTime).getTime() - new Date(startTime).getTime()) /
          1000 /
          60 /
          60 /
          24 +
        1;
      return days.toFixed(1);
    }
  },

  //点将结算费用(活动类型,点将师牌价,合计服务天数,参训人次系数N1,直播时长系数N2,观看人次系数N3,结果系数X,橱柜目标完成系数X1,满意度系数X2)
  djjsfy: (
    hdlx,
    djspj,
    hjfwts,
    cxrcxs,
    zbscxs,
    gkrcxs,
    jgxs,
    cgmbwcxs,
    mdyxs,
    zc,
    xtlsb
  ) => {
    if (zc === "独立工作室总监") {
      const result = xtlsb.reduce((prev, cur) => {
        return prev + cur.quotation_price * cur.day;
      }, 0);
      return result;
    }
    jgxs = parseFloat(jgxs);
    let endv;
    if (hdlx == 9) {
      endv = djspj * hjfwts * cxrcxs;
    } else if (hdlx == 10) {
      endv = djspj * zbscxs * gkrcxs;
    } else {
      if (mdyxs) {
        endv = djspj * 0.5 * Formulas.accAdd(1, jgxs) * hjfwts;
      } else {
        endv = djspj * 0.5 * Formulas.accAdd(1, cgmbwcxs * 1) * hjfwts;
      }
    }
    if (!endv) {
      endv = 0;
    }
    return endv;
  },
  // 卫浴事业部
  /**
   * @description 卫浴-培训牌价系数
   * @date 2020-10-20
   * @param {*} pxlx 培训类型(1、点对点，2、区域培训，3、专项培训（如区域会议、老板班培训），4、新商场帮扶，5、其他)
   * @param {*} cxscs 参训商场树
   */
  wypxpjxs(pxlx, cxscs) {
    const cxscsNum = Number.isNaN(Number(cxscs)) ? 0 : Number(cxscs);
    if (pxlx == "点对点") {
      if (cxscsNum >= 2 && cxscsNum < 5) {
        return 1.2;
      } else {
        return 1;
      }
    } else if (pxlx == "区域培训") {
      if (cxscsNum >= 5 && cxscsNum < 10) {
        return 1.3;
      } else if (cxscsNum >= 10) {
        return 1.5;
      } else {
        return 1;
      }
    } else {
      return 1;
    }
  },
  /**
   * @description 根据活动类型选择系统自动填写（当“活动类型”选择区域联动时，系数为1.2，其他活动类型均为1）
   * @date 2020-10-21
   * @param {*} type 活动类型(1、区域联动，2、安度店面活动，3、新店开业活动，4、联盟活动，5、新商场扶持)
   */
  wxhdpjxs(type) {
    if (type == "区域联动") {
      return 1.2;
    } else {
      return 1;
    }
  },
  //小数点相加精度丢失问题函数

  //加法函数，用来得到精确的加法结果
  //说明：javascript的加法结果会有误差，在两个浮点数相加的时候会比较明显。这个函数返回较为精确的加法结果。
  //调用：accAdd(arg1,arg2)
  //返回值：arg1加上arg2的精确结果
  accAdd: (arg1, arg2) => {
    let r1, r2, m;
    try {
      r1 = arg1.toString().split(".")[1].length;
    } catch (e) {
      r1 = 0;
    }
    try {
      r2 = arg2.toString().split(".")[1].length;
    } catch (e) {
      r2 = 0;
    }
    m = Math.pow(10, Math.max(r1, r2));
    return (arg1 * m + arg2 * m) / m;
  },
  /**
   * 数学公式
   */
  ABS: number => {
    number = Formulas.parseNumber(number);
    return Math.abs(number);
  },
  AVERAGE: (...number) => {
    let avg = 0;
    number.forEach(item => {
      avg += Formulas.parseNumber(item);
    });
    if (number.length === 0) return 0;
    return avg / number.length;
  },
  AVERAGESUB: obj => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.AVERAGE(...array);
  },
  CEILING: (number, significance) => {
    number = Formulas.parseNumber(number);
    significance = Formulas.ABS(significance);
    if (significance === 0) {
      return 0;
    }
    let precision = -Math.floor(Math.log(significance) / Math.log(10));
    if (number > 0) {
      return Formulas.ROUND(
        Math.ceil(number / significance) * significance,
        precision
      );
    } else {
      return Formulas.ROUND(
        Math.floor(number / significance) * significance,
        precision
      );
    }
  },
  COUNT: (...args) => {
    return args.length;
  },
  COUNTSUB: obj => {
    let array = obj.data;
    return array.length;
  },
  COUNTIF: (list, condition) => {
    if (!condition.startsWith(">") && !condition.startsWith("<")) {
      if (isNaN(condition)) {
        condition = "==='" + condition + "'";
      } else {
        condition = "===" + condition;
      }
    }
    let i = 0;
    list.forEach(item => {
      if (eval("item" + condition)) {
        i++;
      }
    });
    return i;
  },
  COUNTIFSUB: (obj, condition) => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.COUNTIF(array, condition);
  },
  FIXED: (decimal, digits) => {
    decimal = Formulas.parseNumber(decimal);
    digits = Formulas.parseNumber(digits);
    return Number(decimal).toFixed(digits);
  },
  FLOOR: (number, significance) => {
    number = Formulas.parseNumber(number);
    significance = Formulas.ABS(significance);

    if (significance === 0) {
      return 0;
    }
    let precision = -Math.floor(Math.log(significance) / Math.log(10));
    if (number > 0) {
      return Formulas.ROUND(
        Math.floor(number / significance) * significance,
        precision
      );
    } else {
      return Formulas.ROUND(
        Math.ceil(number / significance) * significance,
        precision
      );
    }
  },
  INT: number => {
    number = Formulas.parseNumber(number);
    return parseInt(number);
  },
  LARGE: (array, index) => {
    index = Formulas.parseNumber(index);
    return array.sort(function(a, b) {
      return b - a;
    })[index - 1];
  },
  LARGESUB: (obj, index) => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.LARGE(array, index);
  },
  LOG: (number, base) => {
    number = Formulas.parseNumber(number);
    base = Formulas.parseNumber(base);
    if (base === 0) return 0;
    return Math.log(number) / Math.log(base);
  },
  MAX: (...args) => {
    args = Formulas.parseNumberArray(args);
    return Math.max(...args);
  },
  MAXSUB: obj => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.MAX(...array);
  },
  MIN: (...args) => {
    args = Formulas.parseNumberArray(args);
    return Math.min(...args);
  },
  MINSUB: obj => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.MIN(array);
  },
  MOD: (dividend, divisor) => {
    dividend = Formulas.parseNumber(dividend);
    divisor = Formulas.parseNumber(divisor);
    let modules = Math.abs(dividend % divisor);
    return divisor > 0 ? modules : -modules;
  },
  POWER: (number, power) => {
    number = Formulas.parseNumber(number);
    power = Formulas.parseNumber(power);
    return Math.pow(number, power);
  },
  PRODUCT: (...args) => {
    let total = 1;
    args.forEach(item => {
      item = Formulas.parseNumber(item);
      total *= item;
    });
    return args.length === 0 ? 0 : total;
  },
  PRODUCTSUB: obj => {
    let array = Formulas.getArrayByPath(obj);
    Formulas.PRODUCT(...array);
  },
  RAND: () => {
    return Math.random();
  },
  ROUND: (number, digit) => {
    return Math.round(number * 10 ** digit) / 10 ** digit;
  },
  SMALL: (array, index) => {
    array = Formulas.parseNumberArray(array);
    return array.sort(function(a, b) {
      return a - b;
    })[index - 1];
  },
  SMALLSUB: (obj, index) => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.SMALL(array, index);
  },
  SQRT: number => {
    number = Formulas.parseNumber(number);
    return Math.sqrt(number);
  },
  SUM: (...args) => {
    let num = 0;
    args.forEach(item => {
      item = Formulas.parseNumber(item);
      num += item;
    });
    return num;
  },
  SUMSUB: obj => {
    let array = Formulas.getArrayByPath(obj);
    return Formulas.SUM(...array);
  },
  SUMPRODUCT: (...arrays) => {
    if (!arrays) return 0;
    let min = Number.MAX_VALUE;
    let total = 0;
    arrays.forEach(array => {
      if (array.length < min) {
        min = array.length;
      }
    });
    for (let i = 0; i < min; i++) {
      let p = 1;
      for (let j = 0; j < arrays.length; j++) {
        p *= Formulas.parseNumber(arrays[j][i]);
      }
      total += p;
    }
    return total;
  },
  SUMPRODUCTSUB: (...arrays) => {
    if (!arrays) return 0;
    let newArrays = [];
    arrays.forEach(obj => {
      newArrays.push(Formulas.getArrayByPath(obj));
    });
    return Formulas.SUMPRODUCT(...newArrays);
  },
  /**
   * 文本函数
   * @param args
   * @returns {string}
   * @constructor
   */
  CONCATENATE: (...args) => {
    let str = "";
    args.forEach(item => {
      if (item) {
        str += item;
      }
    });
    return str;
  },
  CHAR: number => {
    number = Formulas.parseNumber(number);
    return String.fromCharCode(number);
  },
  EXACT: (str1, str2) => {
    return str1 === str2;
  },
  ISEMPTY: str => {
    return str ? true : false;
  },
  LEFT: (str, number) => {
    number = Formulas.parseNumber(number);
    return str.substr(str, number);
  },
  LEN: str => {
    return str.length;
  },
  LOWER: str => {
    return str.toLowerCase();
  },
  MID: (str, start, length) => {
    return str.substr(start, start + length);
  },
  REPLACE: (str, start, length, newStr) => {
    return str.replace(str.substr(start, start + length), newStr);
  },
  REPT: (str, count) => {
    let result = "";
    for (let i = 0; i < Formulas.parseNumber(count); i++) {
      result += str;
    }
    return result;
  },
  RIGHT: (str, length) => {
    return str.substr(str.length - length, str.length);
  },
  //逻辑函数
  AND: (...args) => {
    let result = true;
    args.forEach(arg => {
      if (!arg) {
        result = false;
      }
    });
    return result;
  },
  FALSE: () => {
    return false;
  },
  IF: (arg, then_value, otherwise_value) => {
    return arg ? then_value : otherwise_value;
  },
  NOT: arg => {
    return !arg;
  },
  OR: (...args) => {
    let result = false;
    args.forEach(arg => {
      if (arg) {
        result = true;
      }
    });
    return result;
  },
  TRUE: () => {
    return true;
  },
  XOR: (...args) => {
    let count = 0;
    args.forEach(arg => {
      if (!arg) {
        count++;
      }
    });
    return count !== args.length && count !== 0;
  },
  //时间函数
  DATE: timestamp => {
    let date = Formulas.parseDate(timestamp);
    return date;
  },
  DATEDELTA: (string, days) => {
    let timestamp = new Date(string).getTime();
    timestamp += days * 86400000;
    return Formulas.DATE(timestamp);
  },
  DAY: timestamp => {
    let date = Formulas.DATE(timestamp);
    return date.getDate();
  },
  DAYS: (startDate, endDate) => {
    let startDay = Formulas.serial(startDate);
    let endDay = Formulas.serial(endDate);
    return endDay - startDay;
  },
  DAYS360: (startDate, endDate, method) => {
    let sm = startDate.getMonth();
    let em = endDate.getMonth();
    let sd, ed;

    if (method) {
      sd = startDate.getDate() === 31 ? 30 : startDate.getDate();
      ed = endDate.getDate() === 31 ? 30 : endDate.getDate();
    } else {
      let smd = new Date(startDate.getFullYear(), sm + 1, 0).getDate();
      let emd = new Date(endDate.getFullYear(), em + 1, 0).getDate();
      sd = startDate.getDate() === smd ? 30 : startDate.getDate();
      if (endDate.getDate() === emd) {
        if (sd < 30) {
          em++;
          ed = 1;
        } else {
          ed = 30;
        }
      } else {
        ed = endDate.getDate();
      }
    }

    return (
      360 * (endDate.getFullYear() - startDate.getFullYear()) +
      30 * (em - sm) +
      (ed - sd)
    );
  },
  HOUR: timestamp => {
    let date = Formulas.DATE(timestamp);
    return date.getHours();
  },
  ISOWEEKNUM: date => {
    date.setHours(0, 0, 0);
    date.setDate(date.getDate() + 4 - (date.getDay() || 7));
    let yearStart = new Date(date.getFullYear(), 0, 1);
    return Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
  },
  MINUTE: timestamp => {
    let date = Formulas.DATE(timestamp);
    return date.getMinutes();
  },
  MONTH: timestamp => {
    let date = Formulas.DATE(timestamp);
    return date.getMonth() + 1;
  },
  NOW: () => {
    return new Date();
  },
  SECOND: timestamp => {
    let date = Formulas.DATE(timestamp);
    return date.getSeconds();
  },
  SYSTIME: () => {
    //todo
  },
  TIME: (hour, minute, second) => {
    hour = Formulas.parseNumber(hour);
    minute = Formulas.parseNumber(minute);
    second = Formulas.parseNumber(second);
    hour = hour < 0 ? 0 : hour;
    minute = minute < 0 ? 0 : minute;
    second = second < 0 ? 0 : second;
    return (3600 * hour + 60 * minute + second) / 86400;
  },
  TIMESTAMP: date => {
    date = new Date(date);
    return date.getTime();
  },
  TODAY: () => {
    return new Date().toLocaleDateString();
  },
  WEEKNUM: (date, returnType) => {
    if (returnType === undefined) {
      returnType = 1;
    }
    if (returnType === 21) return Formulas.ISOWEEKNUM(date);
    let week_start = Formulas.WEEK_STARTS[returnType];
    let jan = new Date(date.getFullYear(), 0, 1);
    let inc = jan.getDay() < week_start ? 1 : 0;
    jan -= Math.abs(jan.getDay() - week_start) * 24 * 60 * 60 * 1000;

    return Math.floor((date - jan) / (1000 * 60 * 60 * 24) / 7 + 1) + inc;
  },
  YEAR: timestamp => {
    let date = Formulas.DATE(timestamp);
    return date.getFullYear();
  },

  UUID: () => {
    function u4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
    return (
      u4() +
      u4() +
      "-" +
      u4() +
      "-" +
      u4() +
      "-" +
      u4() +
      "-" +
      u4() +
      u4() +
      u4()
    );
  },
  /**
   * 异常统一处理
   * @param {*} err
   * @param {*} typeName
   */
  throwErr(err, typeName) {
    Notification.error({
      title: typeName + "公式运算错误",
      message: err
    });
    throw err;
  },
  /**
   * 类型判断
   * @param {*} value
   * @param {*} type
   */
  typeofType(value, type) {
    if (value !== "" && typeof value != type) {
      throw "传入参数必须是" + type + "类型";
    }
  },
  parseNumber(number) {
    number = parseFloat(number);
    if (isNaN(number)) return 0;
    return number;
  },
  parseNumberArray(array) {
    return array.map(item => {
      return Formulas.parseNumber(item);
    });
  },
  parseDate(timestamp) {
    timestamp = Formulas.parseNumber(timestamp);
    return new Date(timestamp);
  },
  getArrayByPath(obj) {
    let array = [];
    obj.data.forEach(item => {
      array.push(Formulas.parseNumber(item[obj.path]));
    });
    return array;
  },
  serial(date) {
    let addOn = date > -2203891200000 ? 2 : 1;
    return Math.ceil((date - Formulas.d1900) / 86400000) + addOn;
  }
};

Formulas.install = Vue => {
  Vue.prototype.$Formulas = Formulas;
};

export default Formulas;
