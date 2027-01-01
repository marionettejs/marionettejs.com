import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogJson, ecosystem, validateEntries } from '../content/ecosystem.mjs';
import { ecosystemDetailMarkdown } from '../content/ecosystem-details.mjs';
import { categoryMemberships, validCategoryMemberships } from '../content/ecosystem-categories.mjs';
import { createEcosystemSnapshot, verifyEcosystemSnapshot } from '../mcp/ecosystem-integrity.mjs';

const copy=structuredClone;
const snapshot=()=>createEcosystemSnapshot(catalogJson,ecosystemDetailMarkdown);
const traverse=(index,args={})=>{
  const ids=[]; let offset=0,total;
  do {const page=index.search({...args,offset,limit:5});total??=page.total;assert.equal(page.total,total);ids.push(...page.results.map(row=>row.id));offset=page.nextOffset;} while(offset!==null);
  assert.equal(ids.length,total);assert.equal(ids.length,new Set(ids).size);return ids;
};

test('category membership is additive, primary-first, unique and validated at both boundaries',()=>{
  const old={category:'data'};
  assert.deepEqual(categoryMemberships(old),['data']);
  const known=id=>['data','routing','rendering','core'].includes(id);
  assert.equal(validCategoryMemberships(old,known),true);
  assert.equal(validCategoryMemberships({category:'data',categories:['data','routing']},known),true);
  for(const categories of [['data','data'],['routing','data'],['data','unknown'],['data','core'],['data'],[],null,'data routing']){
    assert.equal(validCategoryMemberships({category:'data',categories},known),false);
    const c=copy(catalogJson),row=c.entries.find(r=>r.id==='backbone');row.categories=categories;
    assert.throws(()=>validateEntries(c.entries),/category/);
    assert.throws(()=>createEcosystemSnapshot(c,ecosystemDetailMarkdown),/category/);
  }
  const legacy=copy(catalogJson);for(const row of legacy.entries)delete row.categories;
  const index=verifyEcosystemSnapshot(createEcosystemSnapshot(legacy,ecosystemDetailMarkdown));
  assert.equal(index.search({category:'routing',query:'Backbone'}).total,0);
  assert.equal(index.search({category:'data',query:'Backbone'}).results[0].id,'backbone');
});

test('MCP index filters secondary categories but All and each page sequence stay unique',()=>{
  const index=verifyEcosystemSnapshot(snapshot()),all=traverse(index);
  assert.equal(all.length,catalogJson.entries.length+catalogJson.recipes.filter(r=>r.packageId===null).length);
  for(const cat of index.summary().categories){
    const expected=cat.id==='application-guides'?catalogJson.recipes.filter(r=>r.packageId===null).map(r=>r.id):
      catalogJson.entries.filter(r=>categoryMemberships(r).includes(cat.id)).map(r=>r.id);
    const actual=traverse(index,{category:cat.id});
    assert.equal(actual.length,cat.count);assert.deepEqual(actual.sort(),expected.sort());
  }
  for(const [id,categories] of [['backbone',['data','routing']],['jquery',['rendering','utilities','interaction']]]){
    for(const category of categories){
      const result=index.search({category,query:id}).results.find(r=>r.id===id);
      assert.ok(result,category);assert.deepEqual(result.categories,categories);assert.equal(result.category,categories[0]);
      assert.equal(result.guide.id,id);
    }
    assert.deepEqual(index.guide(id).library.categories,categories);
  }
});

test('static markup has one primary card per visible package, valid secondary discovery anchors and facet counts',()=>{
  const body=ecosystem.body,visible=catalogJson.entries.filter(r=>!['marionette','mnjs-adapters'].includes(r.id));
  const cards=[...body.matchAll(/data-ecosystem-id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(cards.length,visible.length);assert.equal(cards.length,new Set(cards).size);
  for(const cat of catalogJson.categories.filter(c=>c.id!=='core')){
    const section=body.match(new RegExp('id="category-'+cat.id+'"[\\s\\S]*?<\\/section>'))[0];
    for(const row of visible.filter(r=>categoryMemberships(r).includes(cat.id))){
      if(row.category===cat.id)assert.ok(section.includes('data-ecosystem-id="'+row.id+'"'));
      else {
        assert.ok(!section.includes('data-ecosystem-id="'+row.id+'"'));
        assert.ok(section.includes('href="/ecosystem/'+row.id+'/"'),cat.id+' '+row.id);
      }
    }
    const nav=body.match(new RegExp('data-ecosystem-category="'+cat.id+'"[\\s\\S]*?<\\/a>'))[0];
    assert.ok(nav.includes('ecosystem-category-count">'+visible.filter(r=>categoryMemberships(r).includes(cat.id)).length+'<'));
  }
});
