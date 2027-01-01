// Website-owned catalog. Query helpers are independent of Node, MCP and installed versions.
import { tokenize } from '../mcp/search.mjs';
import { categoryMemberships, validCategoryMemberships } from './ecosystem-categories.mjs';
const copy = value => JSON.parse(JSON.stringify(value));
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GUIDE_ROUTE = /^\/ecosystem\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/;
const DIGEST = /^[a-f0-9]{64}$/;
const MAX_LIMIT = 20, MAX_OFFSET = 100_000, MAX_GUIDE = 12_000;
const text = (value, limit = 2000) => typeof value === 'string' && !!value.trim() && value.length <= limit;
const stringList = list => Array.isArray(list) && list.length <= 100 && list.every(v => text(v, 300));
function validUrl(value) {
  if (!text(value, 1000) || /[\s\\]/.test(value)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return !/(?:^|\/)\.{1,2}(?:\/|$)/.test(value.split(/[?#]/)[0]) && !/%(?:2e|2f|5c)/i.test(value);
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; }
  catch { return false; }
}
const link = v => v && text(v.label, 300) && validUrl(v.url);
const sitePath = v => typeof v === 'string' && v.startsWith('/ecosystem/') && validUrl(v) && !/[%?#]/.test(v) && !v.split('/').some(part => part === '.' || part === '..');
function requireValid(condition, detail) {
  if (!condition) throw new Error('Invalid ecosystem catalog: ' + detail);
}
function uniqueMap(items, field, detail) {
  const map = new Map();
  for (const item of items) {
    requireValid(typeof item[field] === 'string' && ID.test(item[field]), detail);
    requireValid(!map.has(item[field]), 'duplicate ' + detail);
    map.set(item[field], item);
  }
  return map;
}
function validateRunnable(example, recipe) {
  if (example === undefined) return;
  requireValid(example && example.schemaVersion === 1 && example.runUrl === recipe.detailUrl + 'run/' &&
    text(example.title,300) &&
    Array.isArray(example.sourceFiles) && example.sourceFiles.length > 0 && example.sourceFiles.length <= 20 &&
    example.sourceFiles.every(file => text(file.name,128) && !/[\\/]/.test(file.name) && sitePath(file.url) && DIGEST.test(file.sha256)) &&
    new Set(example.sourceFiles.map(file => file.name)).size === example.sourceFiles.length &&
    sitePath(example.notices?.url) && DIGEST.test(example.notices?.sha256), 'runnable example source/routes');
  const v = example.verification;
  requireValid(v && ['browser-tested-example','unverified'].includes(v.kind), 'runnable example evidence');
  if (v.kind === 'browser-tested-example') {
    requireValid(text(v.browser,128) && (text(v.runtimeText,2000) || (v.declaredSourceDependencies && Object.entries(v.declaredSourceDependencies).length>0 && Object.entries(v.declaredSourceDependencies).every(([n,ver])=>text(n,128)&&text(ver,128)))) && text(v.scopeText,3000) &&
      text(v.recordedChecks,4000) && v.recordedChecks.startsWith('PASS ') && text(v.limit,3000) && DIGEST.test(v.runTreeSha256) && DIGEST.test(v.sourceSetSha256) && DIGEST.test(v.qualificationReceiptSha256) && DIGEST.test(v.qualificationRecordSha256) &&
      (v.buildText === undefined || text(v.buildText,1000)) &&
      (v.qualificationReceiptSha256 === undefined || DIGEST.test(v.qualificationReceiptSha256)) &&
      (v.qualificationScope === undefined || text(v.qualificationScope,2000)), 'browser example evidence');
  }
}
function packageMetadata(row) {
  const { id, name, category, mode, description, ownership, evidence, install, url, source, license, terms, caveat, cleanup, example } = row;
  return { id,name,category,...(row.categories ? {categories:row.categories} : {}),mode,description,ownership,directoryEvidence:evidence,
    ...(install ? { install } : {}), url,source,license,terms,
    ...(caveat ? { caveat } : {}), ...(cleanup ? { cleanup } : {}), ...(example ? { example } : {}) };
}
function metadata(recipe, category, library) {
  const { id,title,packageId,detailUrl,markdownUrl,evidence,versions,documentation,limits,source,runnableExample } = recipe;
  return { id,title,packageId,category,detailUrl,markdownUrl,evidence, ...(versions ? { versions } : {}),
    documentation,limits, ...(source ? { source } : {}), ...(library ? { library } : {}),
    ...(runnableExample ? { runnableExample } : {}) };
}
function searchGuide(guide) {
  const { id,title,detailUrl,markdownUrl,evidence,runnableExample } = guide;
  return { id,title,detailUrl,markdownUrl,evidence,...(runnableExample ? { runnableExample: { runUrl:runnableExample.runUrl, verification:{kind:runnableExample.verification.kind} } } : {}) };
}

export function createEcosystemIndex(sourceCatalog, sourceMarkdown) {
  const catalog = copy(sourceCatalog), guides = copy(sourceMarkdown);
  requireValid(catalog.schemaVersion === 1 && ['categories','entries','recipes','details'].every(key => Array.isArray(catalog[key])), 'schema');
  requireValid(Array.isArray(guides), 'Markdown array');
  const categories=uniqueMap(catalog.categories,'id','category id'), packages=uniqueMap(catalog.entries,'id','package id');
  const recipes=uniqueMap(catalog.recipes,'id','guide id'),details=uniqueMap(catalog.details,'recipeId','detail id');
  requireValid(!categories.has('application-guides') && [...categories.values()].every(cat => text(cat.name,128)), 'reserved/invalid category');
  const guideByPackage=new Map(), markdownByUrl=new Map(), guideById=new Map(), routes=new Set();
  for (const row of packages.values()) {
    requireValid(validCategoryMemberships(row, id => categories.has(id)) && text(row.name,300) && text(row.description) && text(row.license) &&
      Object.hasOwn(catalog.modes ?? {},row.mode) && Object.hasOwn(catalog.ownershipKinds ?? {},row.ownership) &&
      Object.hasOwn(catalog.evidenceKinds ?? {},row.evidence?.kind) && link(row.evidence) &&
      /^\d{4}-\d{2}-\d{2}$/.test(row.evidence.checked) && !Number.isNaN(Date.parse(row.evidence.checked)) &&
      [row.url,row.source,row.terms].every(validUrl) && (!row.example || link(row.example)) &&
      (row.evidence.kind !== 'example' || row.example) &&
      (!['imperative','web-component','bridge'].includes(row.mode) || text(row.cleanup)) &&
      (row.keywords === undefined || stringList(row.keywords)) && (row.install === undefined || text(row.install)) &&
      (row.caveat === undefined || text(row.caveat)) && !row.lifecycle, 'package evidence, links or category');
  }
  for (const recipe of recipes.values()) {
    const detail=details.get(recipe.id);
    requireValid(text(recipe.title,300) && ['browser-tested-subset','upstream-documented','marionette-docs'].includes(recipe.evidence) &&
      Array.isArray(recipe.documentation) && recipe.documentation.length <= 30 && recipe.documentation.every(link) &&
      text(recipe.limits,6000) && (recipe.keywords === undefined || stringList(recipe.keywords)) &&
      (!recipe.source || link(recipe.source)), 'guide evidence/links');
    if (recipe.versions !== undefined) requireValid(recipe.versions && typeof recipe.versions === 'object' && !Array.isArray(recipe.versions) &&
      Object.keys(recipe.versions).length > 0 && Object.keys(recipe.versions).length <= 30 &&
      Object.entries(recipe.versions).every(([name,version]) => text(name,128) && text(version,128)), 'guide versions');
    if (recipe.evidence === 'browser-tested-subset') requireValid(!!recipe.versions, 'tested subset versions');
    requireValid(GUIDE_ROUTE.test(recipe.detailUrl) && recipe.markdownUrl === recipe.detailUrl+'guide.md' &&
      detail?.packageId === recipe.packageId && detail?.url === recipe.detailUrl && detail?.markdownUrl === recipe.markdownUrl &&
      !routes.has(recipe.markdownUrl), 'guide routes');
    routes.add(recipe.markdownUrl);
    requireValid((!packages.has(recipe.id) || recipe.packageId === recipe.id) && (recipe.packageId === null || packages.has(recipe.packageId)), 'guide id shadows another package: '+recipe.id);
    if (recipe.packageId) {
      requireValid(!guideByPackage.has(recipe.packageId), 'multiple guides for package');
      guideByPackage.set(recipe.packageId,recipe.id);
    }
    validateRunnable(recipe.runnableExample,recipe);
    const row=recipe.packageId ? packages.get(recipe.packageId) : undefined;
    guideById.set(recipe.id,metadata(recipe,row?.category ?? 'application-guides',row && packageMetadata(row)));
  }
  requireValid(details.size === recipes.size, 'orphan detail');
  {
    for (const record of guides) {
      requireValid(routes.has(record.url) && !markdownByUrl.has(record.url) &&
        typeof record.body === 'string' && record.body.length > 0 && record.body.length <= MAX_GUIDE &&
        DIGEST.test(record.sha256), 'guide Markdown or digest: '+record.url);
      markdownByUrl.set(record.url,record);
    }
    requireValid(markdownByUrl.size === recipes.size, 'missing guide Markdown');
  }
  const rows=[];
  for (const row of packages.values()) {
    const recipeId=guideByPackage.get(row.id),guide=guideById.get(recipeId);
    rows.push({ ...packageMetadata(row),kind:'library',...(guide ? {guide:searchGuide(guide)} : {}),
      keywords:[...(row.keywords ?? []),...(recipes.get(recipeId)?.keywords ?? []),guide?.title ?? ''] });
  }
  for (const recipe of recipes.values()) if (recipe.packageId === null) rows.push({
    id:recipe.id,kind:'application-guide',name:recipe.title,category:'application-guides',description:recipe.title,url:recipe.detailUrl,
    guide:searchGuide(guideById.get(recipe.id)),keywords:recipe.keywords ?? []
  });
  if (rows.some(row=>row.kind==='application-guide')) categories.set('application-guides',{id:'application-guides',name:'Application guides'});
  const summary=()=>copy({schemaVersion:catalog.schemaVersion,packageCount:packages.size,guideCount:recipes.size,
    runnableCount:[...recipes.values()].filter(recipe=>!!recipe.runnableExample).length,
    categories:[...categories.values()].map(({id,name})=>({id,name,count:rows.filter(row=>categoryMemberships(row).includes(id)).length})),
    catalogUrl:'/ecosystem/catalog.json',revisionUrl:'/ecosystem/revision.json',directoryUrl:'/ecosystem/'});
  // Pre-tokenize once per snapshot, not on each query.
  const prepared=rows.map(row=>{
    const title=(row.name+' '+row.id+' '+(row.guide?.id ?? '')+' '+(row.guide?.title ?? '')).toLowerCase();
    return { row,title,titleWords:tokenize(title),restWords:tokenize(row.description+' '+row.keywords.join(' ')) };
  });
  function search({query='',category,offset=0,limit=10}={}) {
    if (typeof query!=='string'||query.length>200||!Number.isInteger(offset)||offset<0||offset>MAX_OFFSET||!Number.isInteger(limit)||limit<1||limit>MAX_LIMIT) throw new Error('Invalid ecosystem search. Use 0–200 characters, offset 0–100000 and limit 1–20.');
    if(category!==undefined&&!categories.has(category))throw new Error('Unknown ecosystem category. Valid ids: '+[...categories.keys()].join(', '));
    const q=query.trim().toLowerCase(),terms=tokenize(q),ranking=[];
    if(q&&!terms.length)return {query,...(category!==undefined?{category}:{}),total:0,offset,nextOffset:null,results:[]};
    for(const {row,title,titleWords,restWords} of prepared) {
      if(category!==undefined&&!categoryMemberships(row).includes(category))continue;
      const titleMatches=terms.filter(t=>titleWords.some(w=>w.startsWith(t)));
      const otherMatches=terms.filter(t=>!titleMatches.includes(t)&&restWords.some(w=>w.startsWith(t)));
      const score=!q?1:(row.id===q||row.name.toLowerCase()===q||row.guide?.id===q?100:0)+(title.includes(q)?20:0)+titleMatches.length*5+otherMatches.length;
      if(score)ranking.push({row,score,matchedTerms:[...titleMatches,...otherMatches]});
    }
    ranking.sort((a,b)=>b.score-a.score||a.row.id.localeCompare(b.row.id,'en'));
    return copy({query,...(category!==undefined?{category}:{}),total:ranking.length,offset,
      nextOffset:offset+limit<ranking.length?offset+limit:null,
      results:ranking.slice(offset,offset+limit).map(({row:{keywords,...row},matchedTerms})=>({...row,matchedTerms}))});
  }
  function guide(id) {
    const found=typeof id==='string'&&ID.test(id)&&guideById.get(id);
    if(!found)throw new Error('Unknown ecosystem guide. Use the exact guide.id returned by search_ecosystem.');
    const record=markdownByUrl.get(found.markdownUrl);
    return copy({...found,...(record?{markdown:record.body,sha256:record.sha256}:{})});
  }
  return {summary,search,guide};
}
