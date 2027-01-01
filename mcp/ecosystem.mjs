import * as z from 'zod/v4';
import { verifyEcosystemSnapshot } from './ecosystem-integrity.mjs';
const siteOrigin='https://marionettejs.com';
const absolute=url=>typeof url==='string'&&url.startsWith('/')?siteOrigin+url:url;
const linkedLink=link=>({...link,url:absolute(link.url)});
const linkedRunnable=run=>({...run,runUrl:absolute(run.runUrl),
  ...(run.sourceFiles?{sourceFiles:run.sourceFiles.map(linkedLink)}:{}),
  ...(run.notices?{notices:linkedLink(run.notices)}:{})});
const linkedLibrary=row=>({...row,url:absolute(row.url),...(row.source?{source:absolute(row.source)}:{}),
  ...(row.terms?{terms:absolute(row.terms)}:{}),
  ...(row.directoryEvidence?{directoryEvidence:linkedLink(row.directoryEvidence)}:{}),
  ...(row.example?{example:linkedLink(row.example)}:{})});
const linkedGuide=guide=>({...guide,detailUrl:absolute(guide.detailUrl),markdownUrl:absolute(guide.markdownUrl),
  ...(guide.documentation?{documentation:guide.documentation.map(linkedLink)}:{}),
  ...(guide.source?{source:linkedLink(guide.source)}:{}),
  ...(guide.library?{library:linkedLibrary(guide.library)}:{}),
  ...(guide.runnableExample?{runnableExample:linkedRunnable(guide.runnableExample)}:{})});
const linkedSearch=search=>({...search,results:search.results.map(row=>({
  ...linkedLibrary(row),...(row.guide?{guide:linkedGuide(row.guide)}:{})
}))});
const annotations={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const revisionInput=z.string().regex(/^[a-f0-9]{64}$/);
const searchInput=z.object({query:z.string().max(200).default(''),category:z.string().min(1).max(64).optional(),
  offset:z.number().int().min(0).max(100_000).default(0),limit:z.number().int().min(1).max(20).default(10),
  expectedCorpusSha256:revisionInput.optional()}).strict();
const guideInput=z.object({id:z.string().min(1).max(128),expectedCorpusSha256:revisionInput}).strict();

export function createEcosystemSupport(snapshot) {
  const index=verifyEcosystemSnapshot(snapshot);
  const {provenance}=snapshot, directory=index.summary();
  const summary={provenance,...directory,siteOrigin,catalogUrl:absolute(directory.catalogUrl),
    revisionUrl:absolute(directory.revisionUrl),directoryUrl:absolute(directory.directoryUrl),
    indexUrl:absolute('/ecosystem/index.md'),
    note:'Website-authored directory and integration guides. Independent of installed Marionette package versions. Category filters include secondary memberships; category counts can overlap while unfiltered entries remain unique. Directory evidence, guide evidence and runnable-example checks are separate; none establishes general compatibility.',
    search:'Use search_ecosystem with optional query/category/offset/limit. Initial page may omit expectedCorpusSha256; subsequent pages and get_ecosystem_guide require the exact result provenance.corpusSha256. Use guide.id, not package aliases. Relative Markdown links resolve against guide.markdownUrl.',
  };
  const checkRevision=(expected,required)=>{
    if(required&&!expected)throw new Error('Ecosystem revision required. Use the corpusSha256 from initial discovery.');
    if(expected&&expected!==provenance.corpusSha256)throw new Error('Ecosystem revision mismatch. Restart discovery against marionette://ecosystem; no fallback was used.');
  };
  const result=handler=>async args=>{
    try{const data={provenance,siteOrigin,...handler(args)};
      return {content:[{type:'text',text:JSON.stringify(data)}],structuredContent:data};}
    catch(error){return {isError:true,content:[{type:'text',text:error.message}]};}
  };
  return {summary,register(server){
    server.registerResource('ecosystem','marionette://ecosystem',{title:'Marionette ecosystem directory and guide index',mimeType:'application/json'},
      async uri=>({contents:[{uri:uri.href,mimeType:'application/json',text:JSON.stringify(summary)}]}));
    server.registerTool('search_ecosystem',{
      description:'Search website-authored library and application-guide metadata, with evidence and recorded runnable availability. Paginate using nextOffset and expectedCorpusSha256. No package version or live URL fetch.',
      inputSchema:searchInput,annotations,
    },result(({expectedCorpusSha256, ...args})=>{checkRevision(expectedCorpusSha256,args.offset>0);return linkedSearch(index.search(args));}));
    server.registerTool('get_ecosystem_guide',{
      description:'Read a complete site-authored guide by canonical guide.id and expectedCorpusSha256 from search. Exact Markdown, digest and recorded evidence/limits; no example execution or package-version compatibility claim.',
      inputSchema:guideInput,annotations,
    },result(({id,expectedCorpusSha256})=>{checkRevision(expectedCorpusSha256,true);return {guide:linkedGuide(index.guide(id))};}));
  }};
}
