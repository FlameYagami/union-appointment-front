import * as components from '@element-plus/icons-vue';

const elementPlusIconNameList = Object.keys(components);

function isPascalCase(str) {
  const pascalCaseRegex = /^[A-Z][a-zA-Z]*$/;
  return pascalCaseRegex.test(str);
}

function toPascalCase(str) {
  return str
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^[a-z]/, (char) => char.toUpperCase());
}
export function isElementPlusIcon(iconName) {
  const str = !isPascalCase(iconName) ? toPascalCase(iconName) : iconName;
  return elementPlusIconNameList.includes(str);
}

export default {
  install: (app) => {
    for (const key in components) {
      const componentConfig = components[key];
      app.component(componentConfig.name, componentConfig);
    }
  }
};
