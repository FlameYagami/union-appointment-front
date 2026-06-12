import bodyParser from 'body-parser';
import cors from 'cors';
import express from 'express';

import renderApi from '#file-server/code-generation/generation/api.js';
import renderForm from '#file-server/code-generation/generation/form.js';
import renderInfo from '#file-server/code-generation/generation/info.js';
import renderPage from '#file-server/code-generation/generation/page.js';
import { isFileExists } from '#file-server/utils/fileHelpers.js';

const render = {
  page: renderPage,
  api: renderApi,
  form: renderForm,
  info: renderInfo
};

const app = express();
const port = 9622;

app.use(bodyParser.json());
app.use(cors());

app.listen(port, () => {
  console.info(`Server started on port ${port}`);
});

// 使用静态资源托管 html,js,css,图片，音视频
app.use(express.static('public'));

//POST数据解析简化
app.use(
  express.urlencoded({
    extended: true
  })
);

app.post('/generation-code', async (req, res) => {
  const body = req.body;
  const filePaths = [];
  let result;
  const fileExists = [];

  /* 非覆盖生成 判断文件 文件存在 */
  for (const item of Object.values(body)) {
    const exists = await isFileExists(item.dir);
    if (!item.isCovered && exists) {
      fileExists.push(item.dir);
    }
  }
  if (!!fileExists.length) {
    res.send({
      code: 401,
      data: null,
      msg: `文件${fileExists.join(',\n')}已存在`
    });
    return;
  }

  try {
    for (const item of body) {
      console.info(`*******************************
* 生成类型: ${item.type}
* 生成路径: ${item.dir}
*******************************`);
      const result = await render[item.type](item.dir, item.data, item.isCovered);
      filePaths.push(result);
    }
    console.info('filePaths:', filePaths);
    if (filePaths[0]?.code) {
      res.send(filePaths[0]);
      return;
    }
    res.send({
      code: 200,
      msg: `生成"${Object.values(filePaths).join('\n')}"成功`
    });
  } catch (e) {
    console.error(e);
    result = {
      code: 400,
      data: null,
      msg: '生成失败'
    };
  }
});
