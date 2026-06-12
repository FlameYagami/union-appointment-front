export default {
  '**/*.{js,ts,vue}': ['eslint --fix', 'prettier --write'],
  '**/*.{css,scss,less,vue}': ['stylelint --fix'],
  '**/*.{json,md,yml}': ['prettier --write']
};
