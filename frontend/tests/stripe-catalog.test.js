import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogFromStripe, keyMode, stripeClient} from '../server/stripe-catalog.js';
import handler from '../api/shop.js';

const price=(id,amount=3500)=>({id:'price_'+id,active:true,type:'one_time',unit_amount:amount,currency:'usd',product:'prod_'+id,custom_unit_amount:null});
const product=(id,extra={})=>({id:'prod_'+id,active:true,livemode:false,name:id,description:'Hand engraved',images:['https://example.com/'+id+'.webp'],default_price:price(id),...extra});
const link=(id,extra={})=>({id:'plink_'+id,active:true,livemode:false,restrictions:{completed_sessions:{limit:1,count:0}},optional_items:[],url:'https://buy.stripe.com/test_'+id,...extra});
const item=(id,extra={})=>({price:price(id),quantity:1,...extra});
function fake({products=[],links=[],lines={},sessions={},prices={}}) {
  return {async list(path,query={}) {
    if(path==='/products')return products;
    if(path==='/payment_links')return links;
    if(path==='/checkout/sessions')return sessions[query.payment_link]||[];
    const id=path.match(/^\/payment_links\/(plink_[A-Za-z0-9]+)\/line_items$/)?.[1];
    if(id)return lines[id]||[];
    throw new Error('Unexpected request: '+path);
  },async get(path){return prices[path];}};
}
test('four dashboard products appear, including those without checkout; link price is authoritative',async()=>{
  const products=['Dylan','Hendrix','Fronds','Biggie'].map(id=>product(id));
  const result=await catalogFromStripe(fake({products,links:[link('a'),link('b')],lines:{
    plink_a:[item('Dylan',{price:price('Dylan',4500)})],plink_b:[item('Hendrix')]
  }}),'test');
  assert.equal(result.length,4);
  assert.deepEqual(result.map(p=>p.status),['available','available','unavailable','unavailable']);
  assert.equal(result[0].price.amount,45);
  assert.equal(result[0].checkoutUrl,'https://buy.stripe.com/test_a');
  assert.equal(result[2].checkoutUrl,null);
});
test('active duplicate, bundle, uncapped, adjustable, recurring and unsafe checkout links cannot sell',async()=>{
  const products=['a','b','c','d','e','f','g'].map(id=>product(id));
  const links=[link('a'),link('a2'),link('bundle'),link('c',{restrictions:null}),link('d'),link('e'),link('f',{url:'https://evil.example/test_f'}),link('g')];
  const lines={plink_a:[item('a')],plink_a2:[item('a')],plink_bundle:[item('b'),item('g')],plink_c:[item('c')],plink_d:[item('d',{adjustable_quantity:{enabled:true}})],plink_e:[item('e',{price:{...price('e'),type:'recurring'}})],plink_f:[item('f')],plink_g:[item('g')]};
  const result=await catalogFromStripe(fake({products,links,lines}),'test');
  assert.ok(result.every(p=>p.status==='unavailable'&&p.checkoutUrl===null));
});
test('paid inactive link => sold; inactive without payments => unavailable; offline metadata sold works',async()=>{
  const products=[product('a'),product('b'),product('c',{metadata:{status:'SOLD'}})];
  const links=[link('a',{active:false,restrictions:{completed_sessions:{limit:1,count:1}}}),link('b',{active:false}),link('c')];
  const result=await catalogFromStripe(fake({products,links,lines:{plink_a:[item('a')],plink_b:[item('b')],plink_c:[item('c')]},sessions:{plink_a:[{status:'complete',payment_status:'paid',customer_details:{email:'private@example.com'}}]}}),'test');
  assert.deepEqual(result.map(p=>p.status),['sold','unavailable','sold']);
  assert.ok(!JSON.stringify(result).includes('private@example.com'));
});
test('historical paid link blocks another active link on the same unique item',async()=>{
  const result=await catalogFromStripe(fake({products:[product('a')],links:[link('a',{active:false}),link('new')],lines:{plink_a:[item('a')],plink_new:[item('a')]},sessions:{plink_a:[{status:'complete',payment_status:'paid'}]}}),'test');
  assert.equal(result[0].status,'sold');
});
test('optional products in an active bundle block their separate checkout',async()=>{
  const result=await catalogFromStripe(fake({products:[product('a'),product('b')],links:[link('a',{optional_items:[{price:'price_b'}]}),link('b')],lines:{plink_a:[item('a')],plink_b:[item('b')]},prices:{'/prices/price_b':price('b')}}),'test');
  assert.ok(result.every(p=>p.status==='unavailable'));
});
test('test/live mismatch and archived products are not returned',async()=>{
  const result=await catalogFromStripe(fake({products:[product('a'),product('b',{livemode:true}),product('c',{active:false})]}),'test');
  assert.deepEqual(result.map(p=>p.id),['prod_a']);
  assert.equal(keyMode('rk_live_AAA'),'live');
  assert.equal(keyMode('sk_test_AAA'),'test');
  assert.equal(keyMode('pk_live_AAA'),null);
});
test('Stripe client fetches all pages using cursor and never sends key in URL',async()=>{
  const calls=[];
  const client=stripeClient('rk_test_fake',async(url,opts)=>{
    calls.push({url,opts});
    const cursor=new URL(url).searchParams.get('starting_after');
    return {ok:true,json:async()=>cursor?{data:[{id:'prod_b'}],has_more:false}:{data:[{id:'prod_a'}],has_more:true}};
  });
  assert.deepEqual(await client.list('/products'),[{id:'prod_a'},{id:'prod_b'}]);
  assert.equal(calls.length,2);
  assert.equal(calls[0].opts.headers.Authorization,'Bearer rk_test_fake');
  assert.ok(calls.every(call=>!call.url.includes('rk_test_fake')));
});
test('handler returns safe errors and no secret when not configured',async()=>{
  const original=process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_SECRET_KEY;
  try{
    const headers={};let body;
    const res={setHeader(k,v){headers[k]=v;},end(v){body=JSON.parse(v);}};
    await handler({method:'GET'},res);
    assert.equal(res.statusCode,503);assert.equal(body.error,'not_configured');assert.equal(headers['Cache-Control'],'no-store');
    await handler({method:'POST'},res);
    assert.equal(res.statusCode,405);
  }finally{if(original!==undefined)process.env.STRIPE_SECRET_KEY=original;}
});
