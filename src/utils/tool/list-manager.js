import { $lodash } from '@/plugin/tool.js';

class ListManager {
  state = reactive({
    list: []
  });
  /** 最大数量限制 */
  maxLimit = 10;
  /** 初始列表 */
  initDefaultList = [];
  /** 列表数据映射 */
  listMap = new Map();
  /** 列表数据映射key */
  itemKeyAlias = undefined;
  /** 列表超出限制的回调 */
  limitExceededCallback = null;

  constructor({ initList = [], maxLimit = 10, itemKeyAlias, limitExceededCallback }) {
    this.initDefaultList = $lodash.cloneDeep(initList);
    if (maxLimit >= 0) {
      this.maxLimit = maxLimit;
    } else {
      console.error(`【ListManager:Error】maxLimit参数值必须大于0！`);
    }
    this.itemKeyAlias = itemKeyAlias;
    this.limitExceededCallback = limitExceededCallback;
    this.reset();
  }

  get reactiveState() {
    return toRefs(this.state);
  }

  get listLength() {
    return this.state.list.length;
  }

  /**
   * 新增数据
   */
  addItem(data) {
    if (this.state.list.length >= this.maxLimit) {
      if (this.limitExceededCallback instanceof Function) {
        this.limitExceededCallback(this.maxLimit);
      }
      return;
    }
    this.state.list.push(data);
    const itemKey = this.itemKeyAlias ? data[this.itemKeyAlias] : this.listLength - 1;
    if (this.listMap.has(itemKey)) {
      console.warn(`【ListManager:Warn】listMap键值 ${itemKey} 已存在, 请勿重复添加！`);
    }
    this.listMap.set(itemKey, data);
  }

  removeItem(item) {
    const index = this.state.list.indexOf(item);
    if (index > -1) {
      this.state.list.splice(index, 1);
      this.listMap.delete(this.itemKeyAlias ? item[this.itemKeyAlias] : index);
    }
  }

  clear() {
    this.state.list = [];
    this.listMap.clear();
  }

  reset(resetList = this.initDefaultList) {
    if (resetList.length > this.maxLimit) {
      console.warn(`【ListManager:Warn】resetList参数长度maxLimit, 超出限制的数据会丢失！`);
    }
    this.state.list = resetList.slice(0, this.maxLimit).map((item, index) => {
      const itemKey = this.itemKeyAlias ? item[this.itemKeyAlias] : index;
      if (this.listMap.has(itemKey)) {
        console.warn(`【ListManager:Warn】listMap键值 ${itemKey} 已存在, 请勿重复添加！`);
      }
      this.listMap.set(itemKey, item);
      return item;
    });
  }
}

export default ListManager;
