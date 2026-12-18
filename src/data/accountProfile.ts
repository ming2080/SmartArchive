import type { AccountProfile } from '../types/archive';

/**
 * 当前登录用户资料：顶栏用户徽标与我的账户页个人横幅共用同一份，
 * 不再两处手写姓名与角色。零违规天数以原始数值保存，
 * 展示时千分位格式化由 formatZeroViolationDays 推导。
 */
export const currentAccountProfile: AccountProfile = {
  name: '张建国',
  role: '安全保密员',
  roleGroup: '安全鉴权组',
  employeeNo: 'SEC-20260982',
  department: '档案馆安全保密处',
  certificate: '国密UKey令牌双因子激活',
  zeroViolationDays: 1280,
};

/** 头像字取姓名首字 */
export function accountAvatarChar(profile: AccountProfile): string {
  return profile.name.slice(0, 1);
}

/** 零违规天数千分位展示，如 1,280 天 */
export function formatZeroViolationDays(profile: AccountProfile): string {
  return `${profile.zeroViolationDays.toLocaleString('zh-CN')} 天`;
}
