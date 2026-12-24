import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveInventory,stripeCheckout,priceLabel} from '../src/commerce.js';
const real={id:'sample',status:'available',priceCents:3500,stripePaymentLink:'https://buy.stripe.com/abcdefghijk'};
test('valid hosted checkout and cents formatting',()=>{assert.equal(stripeCheckout(real).url,real.stripePaymentLink);assert.equal(priceLabel(3500),'$35.00')});
test('test link clearly identified',()=>{assert.equal(stripeCheckout({...real,stripePaymentLink:'https://buy.stripe.com/test_abcdefghijk'}).test,true)});
test('sold draft invalid or missing price cannot buy',()=>{for(const item of [{...real,status:'sold'},{...real,status:'draft'},{...real,priceCents:0},{...real,priceCents:3.5},{...real,priceCents:undefined}])assert.equal(stripeCheckout(item),null)});
test('reject phishing, non-HTTPS and placeholder links',()=>{for(const url of ['https://buy.stripe.com.evil.test/abcdefghijk','http://buy.stripe.com/abcdefghijk','https://user@buy.stripe.com/abcdefghijk','https://buy.stripe.com/REPLACE_WITH_REAL_LINK','javascript:alert(1)'])assert.equal(stripeCheckout({...real,stripePaymentLink:url}),null)});
test('resolve only confirmed inventory and inherit artwork',()=>{const art=[{id:'fronds',title:'Fern Fronds',material:'Glass',alt:'Engraving'}];const result=resolveInventory([{...real,artId:'fronds'},{...real,id:'draft',status:'draft',artId:'fronds'},{...real,id:'bad',artId:'unknown'}],art);assert.equal(result.length,1);assert.equal(result[0].photo,'/assets/fronds.webp');assert.equal(result[0].title,'Fern Fronds')});
