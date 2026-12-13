import { test, expect } from 'bun:test';
import { canUseTheme, permittedTheme } from './theme-access';
import { handlesCategory, validSupportCategory } from './support-categories';
test('Free cannot select paid themes', () => { expect(canUseTheme('free','mars')).toBe(false); expect(canUseTheme('free','space')).toBe(false); });
test('Pro gets emerald but not space', () => { expect(canUseTheme('pro','mars')).toBe(true); expect(canUseTheme('pro','space')).toBe(false); });
test('Pro Plus gets all themes', () => { for (const t of ['white','navy','mars','space']) expect(canUseTheme('proPlus',t)).toBe(true); });
test('Dark mode remains free', () => expect(canUseTheme('free','navy')).toBe(true));
test('Saved paid theme is rejected after downgrade', () => { expect(permittedTheme('free','space')).toBe('navy'); expect(permittedTheme('pro','space')).toBe('mars'); });
test('Ocean requires Pro and Aurora requires Pro Plus', () => {
  expect(canUseTheme('free', 'ocean')).toBe(false);
  expect(canUseTheme('pro', 'ocean')).toBe(true);
  expect(canUseTheme('pro', 'aurora')).toBe(false);
  expect(canUseTheme('proPlus', 'aurora')).toBe(true);
});
test('Moderator can move to another category when needed', () => { expect(handlesCategory(false,true,'package','package')).toBe(true); expect(handlesCategory(false,true,'package','addon')).toBe(true); });
test('Unassigned moderator may assist but regular users cannot', () => { expect(handlesCategory(false,true,null,'other')).toBe(true); expect(handlesCategory(false,false,'usage','usage')).toBe(false); });
test('Admin handles all categories', () => expect(handlesCategory(true,false,null,'usage')).toBe(true));
test('Unknown support category is rejected', () => expect(validSupportCategory('anything')).toBe(false));
