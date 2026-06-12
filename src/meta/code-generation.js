import UltMeta, { Meta } from 'ult-meta';

class TemplateOpt extends UltMeta {
  PAGE = new Meta('page', '表格');
  INFO = new Meta('info', '详情');
  FORM = new Meta('form', '表单');
  API = new Meta('api', 'API');
}

export const TEMPLATE_OPT = new TemplateOpt();

class FormType extends UltMeta {
  /** 文本框 */
  INPUT = new Meta('10', 'input');
  /** 数字框 */
  NUMBER = new Meta('11', 'number');
  /** 文本域 */
  TEXTAREA = new Meta('12', 'textarea');
  SELECT = new Meta('20', 'select');
  /** 单选框 */
  RADIO = new Meta('21', 'radio');
  /** 复选框 */
  CHECKBOX = new Meta('22', 'checkbox');
  /** 日期控件 */
  DATETIME = new Meta('30', 'datetime');
  /** 上传控件 */
  FILE_UPLOAD = new Meta('40', 'fileUpload');
  /** 图片上传控件 */
  IMAGE_UPLOAD = new Meta('41', 'imageUpload');
  /** 富文本域 */
  EDITOR = new Meta('50', 'editor');
}

export const FORM_TYPE = new FormType();
