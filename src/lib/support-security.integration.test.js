import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
const sessionPath = process.env.SECURITY_TEST_SESSION;
const phase = process.env.SUPPORT_SECURITY_PHASE;
const run = name => sessionPath && phase === name ? test : test.skip;
const openId = '51f1a9c2-b05e-4e50-ae3e-ffda9038a2e6';
const closedId = 'b4d00b87-7349-4cd7-beb1-ab7853025a2a';
async function request(path, body, method) {
 const session=JSON.parse(readFileSync(sessionPath,'utf8'));
 const url=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL;
 const key=process.env.SUPABASE_ANON_KEY||process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
 const response=await fetch(`${url}/rest/v1/${path}`,{method:method||(body?'POST':'GET'),headers:{apikey:key,Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json',Prefer:'return=representation'},...(body?{body:JSON.stringify(body)}:{})});
 return {ok:response.ok,status:response.status,data:await response.json()};
}
function userId(){return JSON.parse(readFileSync(sessionPath,'utf8')).user_id;}
run('user')('direct fabricated access-log insert is denied',async()=>{
 const r=await request('access_logs',{user_id:userId(),action:'forged',ip_address:'8.8.8.8',created_at:'2099-01-01T00:00:00Z'});
 expect(r.ok).toBe(false);
});
run('user')('new support threads cannot choose an assigned moderator or initial staff status',async()=>{
 for (const extra of [{assigned_to:userId()},{status:'moderator'}]) {
  const r=await request('support_threads',{user_id:userId(),subject:'forged assignment',category:'usage',...extra});
  expect(r.ok).toBe(false);
 }
});
run('user')('server timestamps replace forged message dates while normal user messages work',async()=>{
 const start=Date.now();
 const r=await request('support_messages',{thread_id:openId,role:'user',author_id:userId(),content:'timestamp test',created_at:'2099-01-01T00:00:00Z'});
 expect(r.ok).toBe(true);
 expect(new Date(r.data[0].created_at).getTime()).toBeGreaterThanOrEqual(start-2000);
 expect(new Date(r.data[0].created_at).getTime()).toBeLessThan(Date.now()+2000);
});
run('user')('queue order ignores forged thread times on create and update',async()=>{
 const forged='2099-01-01T00:00:00Z';
 const made=await request('support_threads',{user_id:userId(),subject:'forged order',category:'usage',last_message_at:forged,created_at:forged});
 expect(made.ok).toBe(true);
 expect(new Date(made.data[0].last_message_at).getTime()).toBeLessThan(Date.now()+2000);
 const bumped=await request(`support_threads?id=eq.${made.data[0].id}`,{last_message_at:forged},'PATCH');
 expect(bumped.ok).toBe(true);
 expect(bumped.data[0].last_message_at).toBe(made.data[0].last_message_at);
});
run('user')('closed user threads reject escalation, direct reopening and new messages',async()=>{
 expect((await request('rpc/support_transition',{_thread_id:closedId,_action:'escalate'})).ok).toBe(false);
 expect((await request(`support_threads?id=eq.${closedId}`,{status:'escalated'},'PATCH')).ok).toBe(false);
 expect((await request('support_messages',{thread_id:closedId,role:'user',author_id:userId(),content:'reopen'})).ok).toBe(false);
});
run('user')('order summaries remain readable but provider references are denied',async()=>{
 const safe=await request('payment_orders?select=merchant_oid,status,tier,amount_try&merchant_oid=eq.security-23dec-test');
 expect(safe.ok).toBe(true);expect(safe.data).toHaveLength(1);
 expect((await request('payment_orders?select=provider_order_id')).ok).toBe(false);
});
run('staff')('current moderators read their assignments, but not payment provider references',async()=>{
 const assignments=await request('moderator_support_assignments?select=moderator_id,category');
 expect(assignments.ok).toBe(true);expect(assignments.data).toHaveLength(1);
 expect((await request('payment_orders?select=provider_order_id')).ok).toBe(false);
 expect((await request('payment_orders?select=merchant_oid,status')).ok).toBe(true);
});
run('staff')('concurrent closure creates exactly one system message and one notification',async()=>{
 const responses=await Promise.all(Array.from({length:4},()=>request('rpc/support_transition',{_thread_id:openId,_action:'close'})));
 expect(responses.every(r=>r.ok)).toBe(true);
 expect(responses.filter(r=>r.data.changed).length).toBe(1);
 const messages=await request(`support_messages?thread_id=eq.${openId}&role=eq.system&select=id,content`);
 expect(messages.data).toHaveLength(1);
 const alerts=await request(`user_notifications?thread_id=eq.${openId}&select=id`);
 expect(alerts.data).toHaveLength(1);
});
run('staff')('moderators cannot reply to or directly reopen closed chats',async()=>{
 expect((await request('rpc/support_transition',{_thread_id:closedId,_action:'reply',_text:'reopen'})).ok).toBe(false);
 expect((await request(`support_threads?id=eq.${closedId}`,{status:'moderator'},'PATCH')).ok).toBe(false);
 expect((await request('support_messages',{thread_id:closedId,role:'moderator',author_id:userId(),content:'reopen'})).ok).toBe(false);
 const msgs=await request(`support_messages?thread_id=eq.${closedId}&select=id`);
 expect(msgs.data).toEqual([]);
});
run('revoked')('former moderators cannot read retained assignments or run staff transitions',async()=>{
 const assignments=await request('moderator_support_assignments?select=moderator_id,category');
 expect(assignments.ok).toBe(true);expect(assignments.data).toEqual([]);
 expect((await request('rpc/support_transition',{_thread_id:openId,_action:'close'})).ok).toBe(false);
});
