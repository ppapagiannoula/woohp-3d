import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Phone} from '../src/firmware/phone.js';
import {read,write} from '../src/firmware/storage.js';
test('phone pagination and clearing',()=>{const p=new Phone();for(let i=0;i<8;i++)p.receive(i===7);assert.equal(p.items[0].source,'INCOMING CALL');p.move(1);assert.equal(p.offset,3);p.move(10);assert.equal(p.offset,6);p.clear();assert.equal(p.items.length,0);assert.equal(p.offset,0);});
test('storage tolerates malformed values',()=>{const m=new Map();globalThis.localStorage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};m.set('broken','{');assert.deepEqual(read('broken',[]),[]);write('x',[1]);assert.deepEqual(read('x',[]),[1]);});
