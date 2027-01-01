import { verifyEcosystemSnapshot } from '../mcp/ecosystem-integrity.mjs';
const md = value => String(value).replace(/[\\\[\]<>]/g,'\\$&').replace(/[\r\n]/g,' ');
export function ecosystemIndexMarkdown(snapshot) {
  const index=verifyEcosystemSnapshot(snapshot), summary=index.summary();
  const lines=['# Marionette ecosystem','','Website-authored discovery: '+summary.packageCount+' libraries/tools and '+summary.guideCount+' integration guides. Verify package APIs against installed and upstream docs. Packages may appear under more than one category; the total counts unique packages. Recorded runnable checks qualify only their example, not every integration.','','[Machine-readable catalog](/ecosystem/catalog.json) · [Corpus revision](/ecosystem/revision.json)'];
  for(const category of summary.categories){
    lines.push('', '## '+md(category.name),'');
    let offset=0;
    do {
      const page=index.search({category:category.id,offset,limit:20});
      for(const row of page.results){
        const guide=row.guide,run=guide?.runnableExample;
        const label=run ? (run.verification.kind==='browser-tested-example'?'recorded browser demo':'runnable example (unverified)') : 'no recorded runnable example';
        lines.push('- '+md(row.name)+' — '+md(row.description)+(guide?' — [guide]('+guide.markdownUrl+')':'')+
          (run?' · ['+label+']('+run.runUrl+')':' · '+label));
      }
      offset=page.nextOffset;
    }while(offset!==null);
  }
  return lines.join('\n')+'\n';
}
