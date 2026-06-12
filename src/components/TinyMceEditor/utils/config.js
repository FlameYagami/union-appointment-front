// 插件功能备注
const pluginDescriptions = [
  { key: 'searchreplace', desc: '搜索与替换功能' },
  { key: 'autolink', desc: '自动将URL转换为链接' },
  { key: 'directionality', desc: '设置文本方向（左到右或右到左）' },
  { key: 'visualblocks', desc: '可视化块边界' },
  { key: 'visualchars', desc: '显示不可见字符（如空格、换行符等）' },
  { key: 'fullscreen', desc: '全屏模式' },
  { key: 'image', desc: '插入和编辑图片' },
  { key: 'link', desc: '插入和编辑超链接' },
  { key: 'code', desc: '查看和编辑HTML源代码' },
  { key: 'codesample', desc: '插入代码片段' },
  { key: 'table', desc: '插入和编辑表格' },
  { key: 'charmap', desc: '插入特殊字符' },
  { key: 'pagebreak', desc: '插入分页符' },
  { key: 'nonbreaking', desc: '插入不间断空格' },
  { key: 'insertdatetime', desc: '插入日期和时间' },
  { key: 'advlist', desc: '高级列表样式' },
  { key: 'lists', desc: '有序和无序列表' },
  { key: 'wordcount', desc: '字数统计' },
  { key: 'autosave', desc: '自动保存内容' },
  { key: 'autoresize', desc: '自动调整编辑器高度' }
];

// 工具栏按钮功能备注
const toolbarDescriptions = [
  { key: 'code', desc: '查看和编辑HTML源代码' },
  { key: 'removeformat', desc: '清除格式' },
  { isSeparator: true },
  { key: 'image', desc: '插入图片' },
  { key: 'table', desc: '插入表格' },
  { key: 'charmap', desc: '插入特殊字符' },
  { isSeparator: true },
  { key: 'forecolor', desc: '设置前景色' },
  { key: 'backcolor', desc: '设置背景色' },
  { key: 'bold', desc: '加粗' },
  { key: 'italic', desc: '斜体' },
  { key: 'underline', desc: '下划线' },
  { key: 'strikethrough', desc: '删除线' },
  { isSeparator: true },
  { key: 'subscript', desc: '下标' },
  { key: 'superscript', desc: '上标' },
  { isSeparator: true },
  { key: 'alignleft', desc: '左对齐' },
  { key: 'aligncenter', desc: '居中对齐' },
  { key: 'alignright', desc: '右对齐' },
  { key: 'alignjustify', desc: '两端对齐' },
  { key: 'outdent', desc: '减少缩进' },
  { key: 'indent', desc: '增加缩进' },
  { key: 'bullist', desc: '无序列表' },
  { key: 'numlist', desc: '有序列表' },
  { isSeparator: true },
  { key: 'fontselect', desc: '选择字体' },
  { key: 'fontsizeselect', desc: '选择字体大小' },
  { isSeparator: true },
  { key: 'styleselect', desc: '选择样式' },
  { isSeparator: true },
  { key: 'blockquote', desc: '引用块' },
  { key: 'hr', desc: '插入水平线' },
  { key: 'pagebreak', desc: '插入分页符' },
  { key: 'insertdatetime', desc: '插入日期和时间' },
  { isSeparator: true },
  { key: 'fullscreen', desc: '全屏模式' }
];

export const tinyMceFontFormats =
  '微软雅黑=Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif;苹果苹方=PingFang' +
  ' SC,Microsoft YaHei,sans-serif;宋体=simsun,serif;仿宋体=FangSong,serif;黑体=SimHei,sans-serif;Arial=arial,helvetica,sans-serif;Arial Black=arial black,avant garde;Book Antiqua=book antiqua,palatino;';

export const tinyMcePlugins = pluginDescriptions.map((item) => item.key).join(' ');
export const tinyMceToolbar = toolbarDescriptions.map((item) => (item.isSeparator ? '|' : item.key)).join(' ');
