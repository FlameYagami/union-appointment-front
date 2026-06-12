import request from '@/utils/network/request.js';

// 查询表单列表
export function listDynamicForm(query) {
  return request({
    url: '/fm-dynamic-form/page',
    method: 'get',
    params: query
  });
}

// 查询表单详细
export function getDynamicForm(query) {
  return request({
    url: '/fm-dynamic-form',
    method: 'get',
    params: query
  });
}

// 新增表单
export function addDynamicForm(data) {
  return request({
    url: '/fm-dynamic-form',
    method: 'post',
    data: data
  });
}

// 修改表单
export function updateDynamicForm(data) {
  return request({
    url: '/fm-dynamic-form',
    method: 'put',
    data: data
  });
}

// 删除表单
export function delDynamicForm(data) {
  return request({
    url: '/fm-dynamic-form',
    method: 'delete',
    data: data
  });
}

// 表单状态修改
export function changeDynamicFormStatus(id, formStatus) {
  const data = {
    id: id,
    formStatus: formStatus
  };
  return request({
    url: '/fm-dynamic-form/status/change',
    method: 'post',
    data: data
  });
}

// 表单标签查询
export function getDynamicFormLabel(query) {
  return request({
    url: '/fm-dynamic-form/label',
    method: 'get',
    params: query
  });
}

// 规则列表查询
export function getFormRuleList(query) {
  return request({
    url: '/fm-form-rule/list',
    method: 'get',
    params: query
  });
}

// 新增规则
export function addFormRule(data) {
  return request({
    url: '/fm-form-rule',
    method: 'post',
    data: data
  });
}

// 修改规则
export function updateFormRule(data) {
  return request({
    url: '/fm-form-rule',
    method: 'put',
    data: data
  });
}

// 规则查询详情
export function getFormRuleById(query) {
  return request({
    url: '/fm-form-rule',
    method: 'get',
    params: query
  });
}

// 规则状态修改
export function changeFormRuleStatus(id, ruleStatus) {
  const data = {
    id: id,
    ruleStatus: ruleStatus
  };
  return request({
    url: '/fm-form-rule/status/change',
    method: 'post',
    data: data
  });
}

// 删除表单
export function delFormRule(data) {
  return request({
    url: '/fm-form-rule',
    method: 'delete',
    data: data
  });
}
