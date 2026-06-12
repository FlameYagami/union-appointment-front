import bigDecimal from 'js-big-decimal';

type BigDecimalInput = number | string | bigDecimal | BigDecimal;
type RoundingMode = keyof typeof bigDecimal.RoundingModes;

/**
 * BigDecimal 封装类，提供链式调用支持
 */
class BigDecimal {
  private value: bigDecimal;

  /**
   * 构造函数
   * @param value 初始值，可以是数字、字符串或另一个 BigDecimal 实例
   */
  constructor(value: BigDecimalInput) {
    this.value = this.normalizeInput(value);
  }

  // 私有方法：标准化输入值
  private normalizeInput(value: BigDecimalInput): bigDecimal {
    if (value instanceof BigDecimal) {
      return new bigDecimal(value.getValue().getValue());
    }
    if (value instanceof bigDecimal) {
      return new bigDecimal(value.getValue());
    }
    return new bigDecimal(value);
  }

  // 私有方法：获取操作数
  private getOperand(operand: BigDecimalInput): bigDecimal {
    return this.normalizeInput(operand);
  }

  /**
   * 获取内部 bigDecimal 值
   */
  getValue(): bigDecimal {
    return this.value;
  }

  /**
   * 加法
   * @param operand 加数
   */
  add(operand: BigDecimalInput): BigDecimal {
    this.value = this.value.add(this.getOperand(operand));
    return this;
  }

  /**
   * 减法
   * @param operand 减数
   */
  subtract(operand: BigDecimalInput): BigDecimal {
    this.value = this.value.subtract(this.getOperand(operand));
    return this;
  }

  /**
   * 乘法
   * @param operand 乘数
   */
  multiply(operand: BigDecimalInput): BigDecimal {
    this.value = this.value.multiply(this.getOperand(operand));
    return this;
  }

  /**
   * 除法（优化参数类型提示）
   * @param operand 除数
   * @param precision 精度（小数位数）
   * @param roundingMode 舍入模式(默认四舍五入)
   */
  divide(operand: BigDecimalInput, precision = 10, roundingMode: RoundingMode = 'HALF_UP'): BigDecimal {
    this.value = this.value.divide(this.getOperand(operand), precision, bigDecimal.RoundingModes[roundingMode]);
    return this;
  }

  /**
   * 取模
   * @param operand 模数
   */
  modulus(operand: BigDecimalInput): BigDecimal {
    this.value = this.value.modulus(this.getOperand(operand));
    return this;
  }

  /**
   * 取负值
   */
  negate(): BigDecimal {
    this.value = this.value.negate();
    return this;
  }

  /**
   * 绝对值
   */
  abs(): BigDecimal {
    this.value = this.value.abs();
    return this;
  }

  /**
   * 比较值
   * @param operand 比较值
   * @returns 1 (大于), 0 (等于), -1 (小于)
   */
  compareTo(operand: BigDecimalInput): number {
    return this.value.compareTo(this.getOperand(operand));
  }

  /**
   * 是否大于
   * @param operand 比较值
   */
  greaterThan(operand: BigDecimalInput): boolean {
    return this.compareTo(operand) > 0;
  }

  /**
   * 是否大于等于
   * @param operand 比较值
   */
  greaterThanOrEquals(operand: BigDecimalInput): boolean {
    return this.compareTo(operand) >= 0;
  }

  /**
   * 是否小于
   * @param operand 比较值
   */
  lessThan(operand: BigDecimalInput): boolean {
    return this.compareTo(operand) < 0;
  }

  /**
   * 是否小于等于
   * @param operand 比较值
   */
  lessThanOrEquals(operand: BigDecimalInput): boolean {
    return this.compareTo(operand) <= 0;
  }

  /**
   * 设置小数位数（优化类型提示）
   * @param precision 精度
   * @param roundingMode 舍入模式
   */
  setScale(precision: number, roundingMode: RoundingMode = 'HALF_UP'): BigDecimal {
    this.value = this.value.round(precision, bigDecimal.RoundingModes[roundingMode]);
    return this;
  }

  /**
   * 转换为字符串
   * @param plain 是否使用普通格式（无科学计数法）
   */
  toString(plain = true): string {
    return plain ? this.value.getValue() : this.value.getPrettyValue();
  }

  /**
   * 转换为数字
   */
  toNumber(): number {
    return parseFloat(this.value.getValue());
  }

  /**
   * 克隆对象
   */
  clone(): BigDecimal {
    return new BigDecimal(this.value);
  }

  // 值特征判断
  isPositive(): boolean {
    return this.value.compareTo(new bigDecimal(0)) > 0;
  }

  // 精度控制
  ceil(precision = 0): BigDecimal {
    return this.setScale(precision, 'CEILING');
  }

  floor(precision = 0): BigDecimal {
    return this.setScale(precision, 'FLOOR');
  }

  /**
   * 静态方法：创建 BigDecimal 实例
   * @param value 初始值
   */
  static of(value: BigDecimalInput): BigDecimal {
    return new BigDecimal(value);
  }
}

export const BigDecimalUtils = BigDecimal;
