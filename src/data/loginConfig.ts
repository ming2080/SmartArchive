import type { LoginConfig } from '../types/archive';

/**
 * 登录页数据驱动：平台品牌、预填账号与校验口径统一抽到数据模块，
 * 视图只负责渲染与状态，改口径只改这一份配置。
 */
export const LOGIN_CONFIG: LoginConfig = {
  platformName: '档案智能管理平台',
  platformSubtitle: '数字档案馆安全访问与全宗管控中枢',
  securityNote: '三员独立安全审计系统保护中',
  defaultUsername: 'adimin',
  defaultPassword: 'admin123',
  authDelayMs: 600,
};

/**
 * 登录校验：账号去首尾空格后判空，密码判空，
 * 再与配置中的预置账号口令比对；通过返回空串，否则返回提示文案。
 */
export function validateLogin(username: string, password: string): string {
  const cleanUsername = username.trim();
  if (!cleanUsername) {
    return '请输入登录账号';
  }
  if (!password.trim()) {
    return '请输入登录密码';
  }
  if (
    cleanUsername !== LOGIN_CONFIG.defaultUsername ||
    password !== LOGIN_CONFIG.defaultPassword
  ) {
    return `账号或密码错误，仅允许账号 ${LOGIN_CONFIG.defaultUsername} 与密码 ${LOGIN_CONFIG.defaultPassword} 登录`;
  }
  return '';
}
