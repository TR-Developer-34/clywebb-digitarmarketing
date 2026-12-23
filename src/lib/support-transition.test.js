import { expect,test } from 'bun:test';
import { supportTransitionSchema } from './support-transition';
test('idempotent closure is successful but cannot authorize another notification',()=>{
 expect(supportTransitionSchema.parse({ok:true,changed:false}).changed).toBe(false);
});
test('only committed successful transitions are accepted',()=>{
 expect(()=>supportTransitionSchema.parse({ok:false,changed:true})).toThrow();
 expect(()=>supportTransitionSchema.parse({ok:true})).toThrow();
});
