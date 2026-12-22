import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
const active = process.env.DISCOVER_CREDIT_TEST_PHASE;
const phase = name => active === name && process.env.SECURITY_TEST_SESSION ? test : test.skip;
export async function rpc(name, body = {}, ok = true) {
 const session = JSON.parse(readFileSync(process.env.SECURITY_TEST_SESSION,'utf8'));
 const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
 const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
 const response = await fetch(`${url}/rest/v1/rpc/${name}`, { method:'POST', headers:{ apikey:key, Authorization:`Bearer ${session.access_token}`, 'Content-Type':'application/json' }, body:JSON.stringify(body) });
 expect(response.ok).toBe(ok);
 return response.json();
}
const ids = Array.from({length:80},(_,i)=>`discover-qa-${i}`);
phase('pro')('Pro only debits eight of eighty results; repeats charge no radar credits', async()=>{
 const result = await rpc('consume_discover_businesses',{_place_ids:[...ids,ids[0]]});
 expect(result.credits.allowed).toEqual(ids.slice(0,8));
 expect(result.credits.packageCharged).toBe(8);
 expect(result.credits.addonCharged).toBe(0);
 expect(result.discover.remaining).toBe(7);
 const balance = await rpc('get_my_radar_credits');
 expect(balance.used).toBe(8);expect(balance.addonRemaining).toBe(20);
 const repeat=await rpc('consume_discover_businesses',{_place_ids:ids});
 expect(repeat.credits.allowed).toHaveLength(7);
 expect(repeat.credits.packageCharged+repeat.credits.addonCharged).toBe(0);
 const results=await Promise.all(Array.from({length:6},(_,i)=>rpc('consume_discover_businesses',{_place_ids:ids.map(id=>`${id}-parallel-${i}`)})));
 expect(results.map(r=>r.credits.allowed.length).sort((a,b)=>a-b)).toEqual([1,2,3,4,5,6]);
 expect(results.reduce((n,r)=>n+r.credits.packageCharged,0)).toBe(21);
 const exhausted=await rpc('consume_discover_businesses',{_place_ids:['discover-qa-no-view']},false);
 expect(exhausted.message).toContain('discover quota exhausted');
 expect((await rpc('get_my_radar_credits')).used).toBe(29);
});
phase('plus')('Pro Plus caps at twelve and preserves add-on credits',async()=>{
 const result=await rpc('consume_discover_businesses',{_place_ids:ids.map(id=>`${id}-plus`)});
 expect(result.credits.allowed).toHaveLength(12);expect(result.credits.packageCharged).toBe(12);
 expect(result.discover.remaining).toBe(11);
 expect((await rpc('get_my_radar_credits')).addonRemaining).toBe(20);
});
phase('empty')('zero radar credits rolls back Discover view and roam-credit debit',async()=>{
 const result=await rpc('consume_discover_businesses',{_place_ids:['discover-qa-empty']},false);
 expect(result.message).toContain('radar credits exhausted');
 const session=JSON.parse(readFileSync(process.env.SECURITY_TEST_SESSION,'utf8'));
 const response=await fetch(`${process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL}/rest/v1/user_credits?user_id=eq.${session.user_id}&select=roam_credits`,{headers:{apikey:process.env.SUPABASE_ANON_KEY||process.env.VITE_SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${session.access_token}`}});
 expect((await response.json())[0].roam_credits).toBe(1);
});
phase('radar')('Radar keeps its normal allowance and does not consume a Discover view', async()=>{
 const result=await rpc('consume_radar_businesses',{_place_ids:ids.map(id=>`${id}-radar`)});
 expect(result.allowed).toHaveLength(70);
 expect(result.packageCharged).toBe(50);
 expect(result.addonCharged).toBe(20);
 expect(result.blocked).toBe(10);
});
phase('staff')('staff Discover retains unlimited rights without radar debit', async()=>{
 const result=await rpc('consume_discover_businesses',{_place_ids:ids.map(id=>`${id}-staff`)});
 expect(result.credits.allowed).toHaveLength(80);
 expect(result.credits.unlimited).toBe(true);
 expect(result.credits.packageCharged+result.credits.addonCharged).toBe(0);
 expect(result.discover.remaining).toBe(9999);
});
