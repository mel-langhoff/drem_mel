import test from 'node:test';
import assert from 'node:assert/strict';
import {formEndpoint, inquiryData, submitInquiry} from '../src/contact-form.js';
const values={name:'Mel', email:'mel@example.test', inquiry:'Commission', message:'Portrait', medium:'Glass', budget:'$35', deadline:'2027-01-30', reference:'https://example.com/ref', order:'ignore-me'};
test('valid public form ID only',()=>{
  assert.equal(formEndpoint('abcd1234'),'https://formspree.io/f/abcd1234');
  assert.equal(formEndpoint('https://evil.example'),null);
  assert.equal(formEndpoint(''),null);
});
test('commission details sent only with commission inquiries',()=>{
  const commission=inquiryData(values);
  assert.equal(commission.medium,'Glass');
  assert.equal(commission.reference,'https://example.com/ref');
  assert.equal(commission.order,undefined);
  const general=inquiryData({...values,inquiry:'General inquiry'});
  assert.equal(general.reference,undefined);
  assert.equal(general.budget,undefined);
});
test('missing configuration prevents transmission',async()=>{
  let called=false;
  const r=await submitInquiry('',values,async()=>{called=true;});
  assert.equal(called,false);assert.equal(r.code,'not_configured');
});
test('submits JSON to correct endpoint and recognizes successful response',async()=>{
  const r=await submitInquiry('abcd1234',values,async(url,opts)=>{
    assert.equal(url,'https://formspree.io/f/abcd1234');
    assert.equal(opts.method,'POST');
    assert.equal(JSON.parse(opts.body).email,values.email);
    assert.equal(opts.headers.Accept,'application/json');
    return {ok:true};
  });
  assert.equal(r.ok,true);
});
test('failed or limited request is not treated as successful',async()=>{
  assert.deepEqual(await submitInquiry('abcd1234',values,async()=>({ok:false,status:429})),{ok:false,code:'rate_limit'});
  assert.deepEqual(await submitInquiry('abcd1234',values,async()=>{throw Error('offline')}),{ok:false,code:'connection'});
  assert.equal((await submitInquiry('abcd1234',{...values,message:''})).code,'invalid');
});
