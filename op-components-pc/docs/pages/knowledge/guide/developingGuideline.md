---
title: 开发规范及约定
autoSort: 70
---

# 开发规范及约定

功能开发、页面开发或组件开发时请务必遵循本项目开发流程及开发约定。否则可能导致编译或测试不通过等情况。如认为有不妥之处，可以讨论并修正。以下将详细解释本项目的开发约定规范及开发流程。

## 一、命名规范

> 最重要的一致性规则是命名管理. 命名的风格能让我们在不需要去查找类型声明的条件下快速地了解某个名字代表的含义: 类型, 变量, 函数, 常量, 宏, 等等, 甚至. 我们大脑中的模式匹配引擎非常依赖这些命名规则.
> 命名规则具有一定随意性, 但相比按个人喜好命名, 一致性更重要, 所以无论你认为它们是否重要, 规则总归是规则.

#### 1. 通用命名规范
>
> - 函数命名, 变量命名, 文件命名要有描述性; 少用缩写.
> - 尽可能使用描述性的命名, 别心疼空间, 毕竟相比之下让代码易于新读者理解更重要.
> - 不要用只有项目开发者能理解的缩写, 也不要通过砍掉几个字母来缩写单词.

**可接受的命名：**

``` javascript
priceCountReader      // 没有缩写.
numErrors             // “num” 是普遍的惯例。
numDnsConnections     // 大多数人知道“DNS”代表什么。
```

**不可接受的命名：**

``` javascript
n                     // 无意义的。
nErr                  // 模棱两可的缩写.
nCompConns            // 模棱两可的缩写.
wgcConnections        // 只有你的团队知道这代表什么.
pcReader              // 很多东西可以缩写为 “pc”.
cstmrId               // 删除单词内部字母.
kSecondsPerDay        // 使用非英文单词.
```

#### 2. 文件、文件夹命名

> - 文件或文件夹名要全部小写, 用连字符 `-` 分隔单词, `./src/components/` 目录下的组件文件除外。
> - `./src/components/`, `./src/views/` 目录下的组件文件（index.vue除外）和组件文件上一层文件夹, vue 入口文件,使用 `UpperCamelCase` 大驼峰命名组件文件以 `vue` 为后缀命名。

本项目约定使用连字符 - 对单词进行分割

**可接受的文件、文件夹命名：**

``` javascript
my-beautiful-girlfriend.jpg     // 图片文件。
store                           // 文件夹一个单词能表达意思，就不要画蛇添足。
module-example                  // 一个单词不能表达意思，用连字符 - 对单词进行分割。
HeaderBar.vue                   // ./src/components/ 目录下组件命名
index.vue                       // ./src/pages/ 目录下 vue 文件命名
```

#### 3、标识符命名

> 标识符指代码中用来标识变量、函数、类、方法或属性的字符序列。标识符与字符串不同之处在于字符串是数据，而标识符是代码的一部分。

##### 3.1 使用 `UpperCamelCase` 大驼峰命名的标识符

- 类：`class`，包括 `Class`, `interface`, `record`, and `typedef`
- 枚举：`Enum`，一般应该是单数名词。

##### 3.2 使用 `lowerCamelCase` 小驼峰命名的标识符

- 方法：`Method`
- 参数：`Parameter`
- 局部变量：`Local variable`
- 非常量字段：`Non-constant field`

##### 3.3 常量 `Constant` 命名

- 常量：`Constant` 名称使用 `CONSTANT_CASE`：所有大写字母，单词之间用下划线 `_` 分隔。

每个常量都是 `@const` 静态属性或一个模块局部常量声明，但并非所有 `@const` 静态属性和模块局部常量都是常量。
在选择定义一个字段为常量之前，请考虑该字段是否真的是一个永恒不变的常量。
例如，如果一个实例的可观察状态是可以改变的，那么它几乎肯定不是一个常量。仅仅意图从不改变对象通常是不够的。

- 局部别名：`Local aliases`，别名命名视情况而定，重要的是能清楚描述被引用的对象所表达的含义。

通常别名命名只选取被引用的对象（类、函数、模块）其最后的方法名， 别名必须是 `const`。

**可接受的别名命名：**：

```
const MyClass = goog.require('some.package.MyClass');
const NsMyClass = goog.require('other.ns.MyClass');
const googAsserts = goog.require('goog.asserts');
const testingAsserts = goog.require('goog.testing.asserts');
const than80columns = goog.require('pretend.this.is.longer.than80columns');
const {clear, forEach, map} = goog.require('goog.array');
/** @suppress {extraRequire} Initializes MyFramework. */
goog.require('my.framework.initialization');
```

**不可接受的别名命名：**：

```
const randomName = goog.require('something.else'); // 名字必须匹配

const {clear, forEach, map} = // 不要断行
    goog.require('goog.array');

function someFunction() {
  const alias = goog.require('my.long.name.alias'); // 必须在顶部
  // …
}
goog.
```

##### 3.4 模板产生 `Template parameter` 命名

- 模板参数名称应该是简洁，单字或单字母标识符，并且必须是全部大写字母，例如TYPE或THIS

## 二、源文件风格规范
>
> - Source file style
> - 源文件的编写风格我们使用 `xx-lint` 校验插件对相应代码进行代码风格及规范校验。

- 所有源文件使用 `UTF-8` 编码。
- 所有源文件使用`2个英文半角空格`缩进
- js 文件使用 `airbnb-base` 标准规范，使用 `Eslint` 进行检测，本项详细内容请查看 [Eslint/airbnb 标准规范](#eslintstandard)。
有关 `airbnb` 请查阅 [airbnb-base](https://github.com/airbnb/javascript)、[airbnb 中文](https://segmentfault.com/a/1190000013040555)
- css 文件使用 postcss 工具进行处理，因此可以配置符合项目的样式文件编写规范，本项详细内容请查看 [Postcss](#postcss)。
有关 `postcss` 请查阅 [postcss](https://www.ibm.com/developerworks/cn/web/1604-postcss-css/index.html)
- vue 文件使用 `eslint-plugin-vue` 进行处理，可以直接处理 vue 文件并检查模板里的语法错误，
有关 `eslint-plugin-vue` 请查看 [eslint-plugin-vue](https://github.com/vuejs/eslint-plugin-vue)
- 使用 ES6 语法及特性编写 JavaScript 代码

## 三、Eslint 和 airbnb 标准规范 <span id='eslintstandard'></span>

> `Eslint` 是 JavaScript 中目前比较流行的插件化的静态代码检测工具，通过使用它可以保证高质量的代码，尽量减少和提早发现一些错误。
使用eslint可以在工程中保证一致的代码风格，特别是当工程变得越来越大、越来越多的人参与进来时，需要加强一些最佳实践。

> `airbnb` 是 `Eslint` 如何对代码进行检测的规范标准，在 `Eslint` 的配置文件 `./.eslintrc.js` 中进行配置。

本项目在遵循 `airbnb` JavaScript 标准的基础上做适当调整，完整的 `Eslint` `规则配置`列表查看[Eslint 规则配置](https://github.com/AlloyTeam/eslint-config-alloy/blob/master/index.js). 调整规则如下：

> 之定义规则配置请查看 `./.eslintrc.js` 文件 `rules` 配置项。

`Eslint` 规则在开发过程中会根据实际情况做出调整。

## 四、代码注释规范

> 好的注释可以提高代码的可读性和可维护性，从而提高代码质量。

#### 4.1 目的与原则

> 我们写注释，是为了给代码的读者（包括我们自己，也可能包括机器，如 jsdoc）看，
帮助读者阅读理解代码并进行维护。

#### 目的

- 提高代码的可读性，从而提高代码的可维护性。

#### 原则

- 如无必要，勿增注释 ( As short as possible )
- 如有必要，尽量详尽 ( As long as necessary )

#### 4.2 注释规范

> 理解注释的目的和原则，制定并遵循一份注释规约，以保证注释的可读性和一致性

- 单行注释使用 `//`
- 多行注释使用 /** ... */, 而不是多行的 //
- 注释内容和注释符之间需要有一个空格，以增加可读性。
- 使用特殊注释标记.
- 文档类注释.

#### 4.2.1 单行注释使用 `//`

注释应单独一行写在被注释对象的上方，不要追加在某条语句的后面：

```
// bad
const active = true; // is current tab

// good
// is current tab
const active = true;
```

注释行的上方需要有一个空行（除非注释行上方是一个块的顶部），以增加可读性：

```
// bad
function getType() {
  console.log('fetching type...');
  // set the default type to 'no type'
  const type = this.type || 'no type';
  return type;
}

// good
function getType() {
  console.log('fetching type...');

  // set the default type to 'no type'
  const type = this.type || 'no type';
  return type;
}

// good
// 注释行上面是一个块的顶部时不需要空行
function getType() {
  // set the default type to 'no type'
  const type = this.type || 'no type';
  return type;
}
```

#### 4.2.2 多行注释使用 /** ... */, 而不是多行的 //

```
// bad
// make() returns a new element
// based on the passed in tag name
function make(tag) {
  // ...

  return element;
}

// good
/**
 * make() returns a new element
 * based on the passed-in tag name
 */
function make(tag) {
  // ...

  return element;
}
```

#### 4.2.3 注释内容和注释符之间需要有一个空格，以增加可读性

``` javascript
// bad
//is current tab
const active = true;

// good
// is current tab
const active = true;

// bad
/**
 *make() returns a new element
 *based on the passed-in tag name
 */
function make(tag) {
  // ...

  return element;
}

// good
/**
 * make() returns a new element
 * based on the passed-in tag name
 */
function make(tag) {
  // ...

  return element;
}
```

#### 4.2.4 使用特殊注释标记

> 有时我们发现某个可能的 bug，但因为一些原因还没法修复；或者某个地方还有一些待完成的功能，这时我们需要使用相应的特殊标记注释来告知
未来的自己或合作者。

常用的特殊标记有两种：

- // FIXME: 说明问题是什么
- // TODO: 说明还要做什么或者问题的解决方案

```
class Calculator extends Abacus {
  constructor() {
 super();

 // FIXME: shouldn’t use a global here
 total = 0;

 // TODO: total should be configurable by an options param
 this.total = 0;
  }
}
```

#### 4.2.5 文档类注释

> 如函数、类、文件、事件等，使用 jsdoc 规范。例如：

```
/**
 * Book类，代表一个书本.
 * @constructor
 * @param {string} title - 书本的标题.
 * @param {string} author - 书本的作者.
 */
function Book(title, author) {
  this.title=title;
  this.author=author;
}

Book.prototype={
  /**
   * 获取书本的标题
   * @returns {string|*}
   */
  getTitle:function(){
   return this.title;
  },

  /**
   * 设置书本的页数
   * @param pageNum {number} 页数
   */
  setPageNum:function(pageNum){
   this.pageNum=pageNum;
  }
};
```
