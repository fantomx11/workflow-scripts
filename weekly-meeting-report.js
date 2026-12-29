var q=Object.defineProperty;var W=(p,c,d)=>c in p?q(p,c,{enumerable:!0,configurable:!0,writable:!0,value:d}):p[c]=d;var o=(p,c,d)=>W(p,typeof c!="symbol"?c+"":c,d);(function(){"use strict";const p=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,"").replace(/(?:^\w|[A-Z]|\b\w)/g,(e,r)=>r===0?e.toLowerCase():e.toUpperCase()).replace(/\s+/g,"");function c(t){const r=[...t.querySelectorAll("th")].map(n=>{var s;return((s=n.textContent)==null?void 0:s.trim())||""});return n=>{if(typeof n=="number")return r[n]||"";const s=r.findIndex(i=>i.toLowerCase()===n.toLowerCase());return s!==-1?r[s]:""}}const d={HEADER:".rgHeaderWrapper thead tr",ROWS:"tr.rgRow, tr.rgAltRow",PAGER:".rgNumPart .rgCurrentPage"};function I(t,e){var r;return{[p(e)]:((r=t.textContent)==null?void 0:r.trim())||""}}class P{constructor(e={}){o(this,"selectors");o(this,"rowMapper");o(this,"results",[]);o(this,"win");o(this,"doc");this.selectors={...d,...e.SELECTORS},this.rowMapper=e.rowMapper||{},this.win=e.contextWindow||window,this.doc=this.win.document}async scrape(){var r,n,s;this.results=[];let e=null;try{e=(s=(n=(r=this.win.Sys)==null?void 0:r.WebForms)==null?void 0:n.PageRequestManager)==null?void 0:s.getInstance()}catch{console.warn("PageRequestManager not found. Operating in single-page mode.")}return new Promise(i=>{const a=this;function g(){const O=a.doc.querySelector(a.selectors.HEADER);if(!O){console.error("Header not found"),x();return}const H=c(O),j=[...a.doc.querySelectorAll(a.selectors.ROWS)].map(C=>{const L=[...C.querySelectorAll("td")];return L.length?L.reduce((M,_,F)=>{const T=H(F),U=a.rowMapper[T]||I;return{...M,...U(_,T)}},{}):null}).filter(C=>!!C);a.results.push(...j),console.log(`Scraped page. Current total items: ${a.results.length}`);const S=a.doc.querySelector(a.selectors.PAGER),v=S==null?void 0:S.nextElementSibling;v&&v.tagName==="A"?(console.log("Advancing to next grid matrix page..."),v.click()):(console.log("🏁 Reached the last data view page."),x())}function y(){setTimeout(g,100)}function x(){e&&e.remove_endRequest(y),i(a.results)}e&&(e.remove_endRequest(y),e.add_endRequest(y)),g()})}}const D={"Accounts Receivable":1,"Invoice Pending":2,"Completed without Paperwork":3,"Work In Progress":4,"Estimate Pending":5},b=class b{constructor(e){o(this,"jobNumber","");o(this,"customer","");o(this,"jobStatus","");o(this,"insuranceCarrier","");o(this,"referredBy","");o(this,"tags","");o(this,"estimator","");o(this,"supervisor","");o(this,"invoicedSubtotal",0);o(this,"balanceOwing",0);o(this,"dateEstimateApproved",null);o(this,"dateOfCos",null);Object.assign(this,e),b.list.push(this)}static init(){this.list=[]}static getJobsFor(e){return this.list.filter(r=>r.reporter===e).sort((r,n)=>r.statusLevel!==n.statusLevel?r.statusLevel-n.statusLevel:r.customer.localeCompare(n.customer))}static getReporterList(){return[...new Set(this.list.map(e=>e.reporter))]}get reporter(){return this.tags.toLocaleUpperCase().includes("LITIGATION")?"Litigation":this.jobStatus==="Accounts Receivable"||this.jobStatus==="Invoice Pending"||this.jobStatus==="Completed without Paperwork"?"Accounts Receivable":this.dateEstimateApproved===null&&this.estimator!==""?this.estimator:this.supervisor!==""?this.supervisor:this.estimator||"Unknown"}get sortSection(){return this.reporter==="Litigation"?0:this.reporter==="Accounts Receivable"?1:this.reporter===this.supervisor?2:3}get isComplete(){return this.dateOfCos!==null}get isPaidInFull(){return this.invoicedSubtotal>0&&this.balanceOwing<=0}get statusLevel(){return D[this.jobStatus]??99}};o(b,"list",[]);let m=b;const f=class f{constructor(e){o(this,"reporter");this.reporter=e,f.list.push(this)}static init(){this.list=[]}static createAll(){m.getReporterList().sort((e,r)=>e.localeCompare(r)).forEach(e=>new f(e))}get jobs(){return m.getJobsFor(this.reporter)}get owing(){return this.jobs.reduce((e,r)=>e+r.balanceOwing,0)}get invoiced(){return this.jobs.reduce((e,r)=>e+r.invoicedSubtotal,0)}get sortSection(){return Math.max(...this.jobs.map(e=>e.sortSection))}};o(f,"list",[]);let h=f;const N=window.App=window.App||{},w={HEADER_COLOR:"#bfbfbf",HIGHLIGHT_COLOR:"#ffaaaa",FONT_SIZE_DATA:"7pt",FONT_SIZE_HEADER:"8pt"},l={formatCurrency:t=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(t||0),formatTodaysDate:()=>{const t=new Date,e=t.getDate();return`${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][t.getMonth()]}-${e}`},escapeHtml:t=>{const e=document.createElement("div");return e.textContent=t??"",e.innerHTML}},A=t=>{var r;const e=parseFloat(((r=t.textContent)==null?void 0:r.replace(/[^0-9.-]+/g,""))||"");return isNaN(e)?0:e},R=t=>{var n;const e=((n=t.textContent)==null?void 0:n.replace(/\u00a0/g," ").trim())||"";if(!e)return null;const r=new Date(e);return isNaN(r.getTime())?null:r},u=t=>{var e;return((e=t.textContent)==null?void 0:e.replace(/\u00a0/g," ").trim())||""},k={"Job Number":t=>({jobNumber:u(t)}),Customer:t=>({customer:u(t)}),"Job Status":t=>({jobStatus:u(t)}),"Insurance Carrier":t=>({insuranceCarrier:u(t)}),"Referred By":t=>({referredBy:u(t)}),Tags:t=>({tags:u(t)}),Estimator:t=>({estimator:u(t)}),Supervisor:t=>({supervisor:u(t)}),"Invoiced Subtotal":t=>({invoicedSubtotal:A(t)}),"Balance Owing":t=>({balanceOwing:A(t)}),"Date Estimate Approved":t=>({dateEstimateApproved:R(t)}),"Date of COS":t=>({dateOfCos:R(t)})};class E{static renderDocument(e){const r=`Weekly meeting for ${l.formatTodaysDate()}`,n=e.map(s=>this.renderSection(s)).join(`
`);return`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${l.escapeHtml(r)}</title>
  <style>
    @page { size: letter landscape; margin: 0.5in; }
    body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 20px; color: #000; }
    .toolbar {
      position: sticky; top: 0; background: #1a73e8; color: #fff;
      padding: 10px 16px; margin: -20px -20px 20px -20px;
      display: flex; justify-content: space-between; align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.15);
    }
    .toolbar button {
      background: #fff; color: #1a73e8; border: none; padding: 6px 14px;
      font-weight: bold; border-radius: 4px; cursor: pointer;
    }
    @media print {
      body { padding: 0; }
      .toolbar { display: none; }
    }
    .reporter-section { margin-bottom: 18px; }
    h1 { font-size: 14pt; margin: 12px 0 2px 0; break-after: avoid; page-break-after: avoid; }
    .summary { font-style: italic; font-size: 9pt; margin: 0 0 6px 0; break-after: avoid; page-break-after: avoid; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th, td { border: 1px solid #000; padding: 2.2pt; overflow-wrap: break-word; word-wrap: break-word; }
    th { background-color: ${w.HEADER_COLOR}; font-size: ${w.FONT_SIZE_HEADER}; font-weight: bold; text-align: center; }
    td { font-size: ${w.FONT_SIZE_DATA}; vertical-align: top; }
    td.currency { text-align: right; white-space: nowrap; }
    tr.paid-in-full td { background-color: ${w.HIGHLIGHT_COLOR}; }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${l.escapeHtml(r)}</strong> (${e.length} sections)</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  ${n}
</body>
</html>`}static renderSection(e){const r=this.COLUMNS.map(s=>`<th style="width: ${s.width};">${l.escapeHtml(s.name)}</th>`).join(""),n=e.jobs.map(s=>{const i=s.isPaidInFull?' class="paid-in-full"':"",a=this.COLUMNS.map(g=>g.currency?`<td class="currency">${l.formatCurrency(s[g.prop])}</td>`:`<td>${l.escapeHtml(String(s[g.prop]??""))}</td>`).join("");return`<tr${i}>${a}</tr>`}).join(`
`);return`
      <section class="reporter-section">
        <h1>${l.escapeHtml(e.reporter)}</h1>
        <p class="summary">Total Invoiced: ${l.formatCurrency(e.invoiced)} | Total Owing: ${l.formatCurrency(e.owing)}</p>
        <table>
          <thead><tr>${r}</tr></thead>
          <tbody>${n}</tbody>
        </table>
      </section>
    `}}o(E,"COLUMNS",[{name:"Job Number",width:"0.9in",prop:"jobNumber",currency:!1},{name:"Customer",width:"2.0in",prop:"customer",currency:!1},{name:"Status",width:"1.4in",prop:"jobStatus",currency:!1},{name:"Carrier",width:"1.0in",prop:"insuranceCarrier",currency:!1},{name:"Referred",width:"1.04in",prop:"referredBy",currency:!1},{name:"Invoiced",width:"0.7in",prop:"invoicedSubtotal",currency:!0},{name:"Balance",width:"0.7in",prop:"balanceOwing",currency:!0}]);async function $(){const t=window.open("","_blank");if(!t){alert("Pop-up blocked! Please allow pop-ups for this site to view the printout.");return}t.document.write('<p style="font-family: sans-serif; padding: 20px;">Scraping RadGrid pages...</p>');try{const e=new P({rowMapper:k});N.weeklyReportScraper=e;const r=await e.scrape();if(!(r!=null&&r.length)){t.close(),alert("No rows found on this page.");return}m.init(),h.init(),r.forEach(i=>new m(i)),h.createAll();const n=h.list.sort((i,a)=>i.sortSection===a.sortSection?i.reporter.localeCompare(a.reporter):i.sortSection-a.sortSection),s=E.renderDocument(n);t.document.open(),t.document.write(s),t.document.close()}catch(e){t.close(),alert("Report Error: "+((e==null?void 0:e.message)||e)),console.error(e)}}$()})();
