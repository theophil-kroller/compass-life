import test from 'node:test';
import assert from 'node:assert/strict';
import {editorKey,createEditDraftGuard} from '../client/src/edit-draft-guard-v57716.js';
const shadowed=(name)=>({id:{tagName:'INPUT',value:'record-id'},getAttribute:k=>k==='id'?name:null,dataset:{id:'entity-1'},querySelectorAll:()=>[]});
test('non-editor form with named id input does not interrupt render',()=>{
 for(const name of ['pj92-food-detail-form','fc189-manual-form','gift58-form','dream743-form',null])assert.equal(editorKey(shadowed(name)), '');
});
test('protected form identity is the DOM attribute, not hidden record ID',()=>{
 assert.equal(editorKey(shadowed('task-edit-form')), 'task-edit-form|entity-1|');
 assert.equal(editorKey(shadowed('uko228-note-a')), 'uko228-note-a|entity-1|');
});
test('non-string or missing form identities are ignored',()=>{
 for(const form of [null,{}, {id:123}, {id:{}}, {id:null}, {id:[]}])assert.equal(editorKey(form),'');
});
test('guard permits render lifecycle with shadowed non-editor form',()=>{
 const form=shadowed('pj92-food-detail-form');const state={};const root={ownerDocument:{activeElement:{tagName:'INPUT',closest:()=>form}},querySelectorAll:()=>[form]};
 const g=createEditDraftGuard({root,getState:()=>state,getContext:()=>({}),persist:async()=>{}});
 assert.equal(g.shouldDefer(true),false);const focus=g.beforeRender();assert.equal(focus,null);g.afterRender(focus);assert.deepEqual(g.pending(),[]);
});
