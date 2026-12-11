/*! VX-One DEX Quick Check \u00b7 Webflow embed build
 * Source: Dhan's "DEX Quick Check Web Form" (questions, scoring, result text and PDF unchanged).
 * Changes for the website: no Claude runtime, no internal/test views, public PDF download,
 * submissions sent to HubSpot (Forms API, EU data centre), GTM dataLayer events,
 * styles isolated in a shadow root so Webflow classes can't clash.
 *
 * Use in Webflow:
 *   <div id="vx-dex-quick-check"><\/div>
 *   <script>window.VXDexQuickCheckConfig={ hubspot:{ formGuid:"PASTE-FORM-ID" } };<\/script>
 *   <script src="https://YOUR-CLOUDFLARE-HOST/dex-quick-check.js" defer><\/script>
 */
(function(){
"use strict";
const PDF_BASE=(function(){ try{ const src=document.currentScript&&document.currentScript.src; if(src) return src.replace(/[^/]*$/,""); }catch(e){} return "https://cdn.jsdelivr.net/gh/elianankembo-333/vx1-calculators@main/"; })();
const DEFAULTS={
  mountId:"vx-dex-quick-check",
  privacyUrl:"/privacy-notice",          // TODO: live privacy notice URL
  contactUrl:"/contact",                 // "Talk to us" button
  readbackUrl:"https://bookings.cloud.microsoft/book/VXOneDEXReadback@vx-one.com/", // "Book a readback meeting" button on the result. Empty = no button
  contactEmail:"",                       // optional: shown in the PDF, e.g. "hello@vx-one.com"
  hubspot:{
    portalId:"148279725",
    formGuid:"",                         // TODO: Quick Check form ID. Empty = preview mode, nothing is sent
    endpoint:"https://api-eu1.hsforms.com", // EU data centre
    subscriptionTypeId:null,             // optional: HubSpot subscription type for "DEX insights" opt-in
    // HubSpot internal property names. Every field must exist on the HubSpot form (hidden fields are fine).
    // Set any entry to null to stop sending it.
    fields:{
      email:"email", firstname:"firstname", lastname:"lastname", company:"company", jobtitle:"jobtitle",
      band:"dex_employee_band", industry:"dex_industry",
      level:"dex_qc_level", levelName:"dex_qc_level_name", weakest:"dex_qc_weakest_area",
      answers:"dex_qc_answers", notSure:"dex_qc_not_sure_count", nextStep:"dex_qc_next_step",
      telemetry:"dex_qc_telemetry", partner:"dex_partner", updates:"dex_insights_opt_in",
      assessmentType:"dex_assessment_type",
      pillars:["dex_qc_visibility","dex_qc_experience","dex_qc_remediation","dex_qc_lifecycle","dex_qc_security","dex_qc_cost","dex_qc_governance"]
    }
  }
};
const USER=window.VXDexQuickCheckConfig||{};
const CONFIG=Object.assign({},DEFAULTS,USER,{hubspot:Object.assign({},DEFAULTS.hubspot,USER.hubspot||{},{fields:Object.assign({},DEFAULTS.hubspot.fields,(USER.hubspot||{}).fields||{})})});
let ROOT=null;
const $=id=>ROOT?ROOT.getElementById(id):null;
function track(event,data){ try{ (window.dataLayer=window.dataLayer||[]).push(Object.assign({event},data||{})); }catch(_){} }
const CSS=":host{display:block}\n[hidden]{display:none!important}\n\n/* Layout: sticky VX-One bar, view tabs (Form \u00b7 Internal \u00b7 Rules \u00b7 Tests), one 980px column.\n   Palette and type follow the VX-One portal tokens (light-only by choice, like the portal). */\n:host{\n  --navy:#00072c; --ink:#00072c; --ink2:#3a4254; --muted:#6b7280;\n  --line:#e4e7ec; --line2:#d0d5dd; --paper:#f3f3f7; --surface:#ffffff; --surface2:#fafafc;\n  --g3:#175a60; --g4:#228379; --g5:#2ead93; --g6:#39d6ad;\n  --greenbg:#e7f8f1; --orangebg:#fff4e5; --redsoft:#fdeef1; --bluebg:#eef1ff;\n  --warn:#b45309; --crit:#c93650; --cust:#4c5eab;\n  --sans:'Tahoma',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Arial,sans-serif;\n  --mono:ui-monospace,'Cascadia Code',Menlo,Consolas,monospace;\n  color-scheme:light;\n}\n*,*::before,*::after{box-sizing:border-box}\n.vxqc{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:14px;line-height:1.55}\n.vxqc-unused::before{content:\"\";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--navy)}\nh1,h2,h3,h4,p{margin:0}\nh1,h2,h3{text-wrap:balance}\nbutton,input,select,textarea{font:inherit;color:inherit}\n:focus-visible{outline:2px solid var(--g4);outline-offset:2px}\n.bar{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--navy);color:#fff}\n.bar-in{max-width:980px;margin:0 auto;display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-block:12px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n.mark{width:30px;height:25px;flex:none}\n.brand b{display:block;font-size:15px;letter-spacing:.01em}\n.brand span{font-size:11.5px;color:rgba(255,255,255,.65)}\n.bar-act{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.btn{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line2);background:var(--surface);color:var(--ink2);font-weight:600;font-size:13px;padding:8px 14px;border-radius:10px;cursor:pointer}\n.btn:hover{border-color:var(--g4);color:var(--g4)}\n.btn--primary{background:var(--g4);border-color:var(--g4);color:#fff}\n.btn--primary:hover{background:var(--g3);border-color:var(--g3);color:#fff}\n.btn--ghost{background:transparent;border-color:rgba(255,255,255,.35);color:#fff}\n.btn--ghost:hover{border-color:#fff;color:#fff}\n.btn[disabled]{opacity:.45;cursor:not-allowed}\n.bar select{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:10px;padding:7px 10px;font-size:13px}\n.bar select option{color:var(--ink)}\n.wrap{max-width:980px;margin:0 auto;padding-block:18px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:14px}\n.tabs{display:flex;gap:8px;flex-wrap:wrap}\n.tab{text-decoration:none;font-size:13px;font-weight:600;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--muted)}\n.tab:hover{border-color:var(--g4);color:var(--g4)}\n.tab[aria-current=\"page\"]{background:var(--navy);border-color:var(--navy);color:#fff}\n.tab .n{font-size:11px;margin-left:6px;padding:0 7px;border-radius:20px;background:var(--paper);color:var(--muted)}\n.tab[aria-current=\"page\"] .n{background:rgba(255,255,255,.2);color:#fff}\n.note-proto{font-size:12px;color:var(--muted)}\n.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;min-width:0}\n.card-h{padding:16px 20px 8px;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}\n.card-h h2{font-size:17px;color:var(--navy)}\n.card-h .sub{font-size:12.5px;color:var(--muted)}\n.pad{padding:8px 20px 20px;display:flex;flex-direction:column;gap:14px;min-width:0}\n.lab{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}\n.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}\n.field{display:flex;flex-direction:column;gap:5px;min-width:0}\n.field label{font-size:13px;font-weight:600;color:var(--ink2)}\n.field label .req{color:var(--crit);margin-left:2px}\n.field input,.field select,.field textarea{border:1px solid var(--line2);border-radius:9px;padding:9px 11px;background:var(--surface);width:100%}\n.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--g4)}\n.field .hint{font-size:12px;color:var(--muted)}\n.field .err{font-size:12px;color:var(--crit)}\n.field.bad input,.field.bad select{border-color:var(--crit);background:var(--redsoft)}\n.checks{display:flex;flex-direction:column;gap:8px}\n.check{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:var(--ink2)}\n.check input{margin-top:3px;width:16px;height:16px;accent-color:var(--g4);flex:none}\n.check.bad{color:var(--crit)}\n.q{border-top:1px solid var(--line);padding-top:14px;display:flex;flex-direction:column;gap:8px}\n.q:first-child{border-top:0;padding-top:0}\n.q legend{padding:0;font-weight:700;color:var(--navy);font-size:14.5px;display:flex;gap:10px;align-items:baseline}\n.q legend .pill{font-weight:700}\n.q fieldset{border:0;margin:0;padding:0;min-width:0}\n.opts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:8px}\n.opt{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer;background:var(--surface2);font-size:13px;min-width:0}\n.opt:hover{border-color:var(--g4)}\n.opt input{margin-top:3px;accent-color:var(--g4);flex:none}\n.opt .k{font-weight:700;color:var(--g3);flex:none}\n.opt:has(input:checked){border-color:var(--g4);background:var(--greenbg)}\n.opt.in{border-color:var(--g4);background:var(--greenbg)}\n.q.bad .opts{outline:2px solid var(--crit);outline-offset:4px;border-radius:10px}\n.pill{display:inline-flex;align-items:center;font-size:11.5px;font-weight:700;letter-spacing:.04em;padding:2px 9px;border-radius:999px;white-space:nowrap}\n.pill--go{background:var(--greenbg);color:var(--g3)}.pill--warn{background:var(--orangebg);color:var(--warn)}\n.pill--crit{background:var(--redsoft);color:var(--crit)}.pill--idle{background:var(--paper);color:var(--muted)}\n.pill--blue{background:var(--bluebg);color:var(--cust)}.pill--navy{background:var(--navy);color:#fff}\n.formfoot{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n.guide{border:1px solid var(--line);background:var(--surface2);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}\n.guide p{color:var(--ink2);font-size:13.5px;line-height:1.55;max-width:80ch;margin:0}\n.guide .lab{margin-bottom:2px}\n.lead{color:var(--ink2);font-size:13.5px;line-height:1.5;margin:-4px 0 0;max-width:80ch}\n.area-h{display:flex;flex-direction:column;gap:2px;padding-top:10px}\n.area-h .t{display:flex;align-items:baseline;gap:10px}\n.area-h .t .lab{white-space:nowrap;flex:none}\n@media (max-width:560px){ .area-h .t{flex-direction:column;align-items:flex-start;gap:2px} }\n.area-h .t b{color:var(--navy);font-size:15px}\n.area-h .d{color:var(--muted);font-size:13px}\n.q legend .qhint{display:block;font-weight:400;font-size:13px;color:var(--muted);margin-top:4px}\n.notes textarea{border:1px solid var(--line2);border-radius:9px;padding:9px 11px;background:var(--surface);width:100%;min-height:58px;resize:vertical}\n.notes label{font-size:13px;font-weight:600;color:var(--ink2)}\n\n.formfoot .msg{font-size:13px;color:var(--crit)}\n/* result */\n.result{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:0}\n.res-l{padding:22px;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:12px}\n.res-r{padding:22px;display:flex;flex-direction:column;gap:14px;min-width:0}\n.big{display:flex;align-items:baseline;gap:12px}\n.big .n{font-size:64px;line-height:1;font-weight:700;letter-spacing:-.04em;color:var(--navy);font-variant-numeric:tabular-nums}\n.big .nm{font-size:22px;font-weight:700;color:var(--g3)}\n.ladder{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;align-items:end}\n.rung{border-radius:9px 9px 0 0;padding:9px 9px;display:flex;flex-direction:column;gap:2px;font-size:11.5px;min-width:0}\n.rung b{font-size:20px;font-weight:400;line-height:1}\n.rung span{font-weight:700;overflow-wrap:anywhere}\n.rung--on{box-shadow:0 0 0 3px var(--surface),0 0 0 5px var(--navy)}\n.rung--future{background:var(--surface2)!important;color:var(--navy)!important;box-shadow:inset 0 0 0 1.5px var(--line2)}\n.rung--off{opacity:.45}\n.ladder-base{height:2px;background:var(--line2);margin-top:-6px}\n.callout{border:1px solid var(--line);background:var(--surface2);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}\n.callout b{color:var(--navy)}\n.cta{background:var(--navy);color:#fff;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}\n.cta p{color:rgba(255,255,255,.85);font-size:13.5px}\n.cta .btn{align-self:flex-start}\n.small{font-size:12.5px;color:var(--muted)}\n/* tables */\n.scroll{overflow-x:auto;min-width:0}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:left;padding:9px 12px;vertical-align:top;border-top:1px solid var(--line)}\nthead th{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);background:var(--surface2);border-top:0;white-space:nowrap}\ntd.num,th.num{font-variant-numeric:tabular-nums;text-align:center}\n.mono{font-family:var(--mono);font-size:12px}\n.kv{display:grid;grid-template-columns:minmax(120px,auto) 1fr;gap:6px 16px;font-size:13px}\n.kv dt{color:var(--muted)}.kv dd{margin:0;font-weight:600;color:var(--ink2);overflow-wrap:anywhere}\n.email{border:1px solid var(--line);border-radius:12px;overflow:hidden}\n.email-h{background:var(--surface2);padding:10px 14px;border-bottom:1px solid var(--line);font-size:12.5px;display:grid;grid-template-columns:70px 1fr;gap:4px 10px}\n.email-h dt{color:var(--muted)}.email-h dd{margin:0;color:var(--ink2);font-weight:600;overflow-wrap:anywhere}\n.email-b{padding:14px;white-space:pre-wrap;font-size:13.5px;color:var(--ink2)}\n.steps{display:flex;flex-direction:column;gap:10px;counter-reset:s}\n.step{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:start;padding:10px 12px;border:1px solid var(--line);border-radius:12px}\n.step .no{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:12.5px;background:var(--paper);color:var(--muted)}\n.step.done .no{background:var(--g4);color:#fff}\n.step b{color:var(--navy)}\n.step p{font-size:12.5px;color:var(--muted)}\n.empty{padding:26px 20px;text-align:center;color:var(--muted);font-size:13.5px}\n.rules{display:flex;flex-direction:column;gap:12px}\n.rules h3{font-size:14.5px;color:var(--navy)}\n.rules ul,.rules ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;color:var(--ink2);font-size:13.5px;max-width:78ch}\n.ph{background:var(--orangebg);color:var(--warn);padding:0 5px;border-radius:5px;font-weight:600}\n.ok{color:var(--g3);font-weight:700}.ko{color:var(--crit);font-weight:700}\n.nw{white-space:nowrap}\n/* pillar progress rows */\n.pp{display:flex;flex-direction:column}\n.pp-head{display:grid;grid-template-columns:minmax(180px,1fr) minmax(200px,1.6fr) 64px;gap:14px;padding:0 0 6px}\n.pp-head::after{content:\"\"}\n.pp-scale{display:grid;grid-template-columns:repeat(5,1fr);font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--muted)}\n.pp-scale span{text-align:center}\n.pp-row{border-top:1px solid var(--line)}\n.pp-row summary{list-style:none;display:grid;grid-template-columns:minmax(180px,1fr) minmax(200px,1.6fr) 64px;gap:14px;align-items:center;padding:10px 0;cursor:pointer}\n.pp-row summary::-webkit-details-marker{display:none}\n.pp-row summary:hover .pp-more{color:var(--g4)}\n.pp-name b{display:block;color:var(--navy);font-size:13.5px}\n.pp-name span{font-size:12px;color:var(--muted)}\n.pp-track{position:relative;height:26px}\n.pp-cells{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr)}\n.pp-cells i{border-left:1px dashed var(--line2)}\n.pp-cells i:last-child{border-right:1px dashed var(--line2)}\n.pp-fill{position:absolute;top:50%;left:0;height:6px;margin-top:-3px;border-radius:6px;background:var(--g5)}\n.pp-dot{position:absolute;top:50%;transform:translate(-50%,-50%);min-width:32px;height:22px;padding:0 5px;border-radius:11px;background:var(--g4);color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;box-shadow:0 0 0 3px var(--surface)}\n.pp-more{font-size:12px;font-weight:600;color:var(--muted);text-align:right}\n.pp-more::after{content:\" \u25be\"}\n.pp-row[open] .pp-more::after{content:\" \u25b4\"}\n.pp-body{padding:0 0 14px;display:flex;flex-direction:column;gap:6px;max-width:80ch}\n.pp-body p{font-size:13.5px;color:var(--ink2)}\n.pp-body b{color:var(--navy)}\n.pp-why{color:var(--muted)!important;font-style:italic}\n@media (max-width:760px){\n  .pp-head{display:none}\n  .pp-row summary{grid-template-columns:minmax(0,1fr) auto;gap:6px 10px}\n  .pp-track{grid-column:1/-1;grid-row:2}\n}\n.savewarn{border:1.5px solid var(--crit);background:var(--redsoft);color:var(--crit);border-radius:12px;padding:12px 14px;font-size:13.5px;line-height:1.5;margin-bottom:12px}\n.savewarn b{color:var(--crit)}\n.cta-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}\n.cta-row .btn{align-self:auto}\n.cta-msg{font-size:12.5px;color:rgba(255,255,255,.8)}\n.view[hidden]{display:none!important}\n@media (max-width:560px){ .bar{position:static} }\n@media (max-width:860px){ .opts{grid-template-columns:minmax(0,1fr)} }\n@media (max-width:760px){\n  .grid2{grid-template-columns:minmax(0,1fr)}\n  .result{grid-template-columns:minmax(0,1fr)}\n  .res-l{border-right:0;border-bottom:1px solid var(--line)}\n  .big .n{font-size:52px}\n  .rung span{display:none}\n  .step{grid-template-columns:28px 1fr}\n  .step > :last-child{grid-column:2}\n}\n@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n\n.vxqc{background:transparent}\n.vxqc .wrap{padding-top:0}\n#vxqc-view{display:flex;flex-direction:column;gap:14px;min-width:0}\na.btn{text-decoration:none}\n";
const LEVELS=["Reactive","Measured","Proactive","Experience-led","Autonomous"];
const LEVEL_DS=["Finds issues through tickets","Has a baseline, uses it to investigate","Fixes before employees report","XLAs, prevention, \u00a3 value","Self-healing and business-owned"];
const LV_COL=[["#0b3046","#fff"],["#175a60","#fff"],["#228379","#fff"],["#2ead93","#00072c"],["#39d6ad","#00072c"]];
const Q=[
 {p:"Visibility",q:"Every working day, your employees depend on their technology (devices, apps, networks etc) to get their work done. What's your current visibility of that experience?",o:["Only what people tell us, through tickets or complaints","Some monitoring, on some devices","An experience monitoring tool on most devices, mainly used when something breaks","An experience monitoring tool on nearly all devices, used to spot issues before employees notice"]},
 {p:"Experience",q:"How do you find out how employees feel about the technology they use?",h:"Choose the highest that applies. Each answer includes the ones before it: if you gather sentiment every six months (C), you may also run annual surveys (B).",o:["We don't measure it","An annual or occasional survey","IT sentiment surveys, half-yearly or more often","Continuous measurement against agreed experience targets"]},
 {p:"Remediation & Automation",q:"When an employee is (or is going to be) impacted by a known issue, what usually happens?",o:["It's fixed when someone raises a ticket","The service desk fixes it faster with scripts or knowledge articles","A dedicated team or set of IT personnel proactively finds and fixes issues before they're reported","Common issues are fixed automatically and pre-emptively, without anyone raising a ticket"]},
 {p:"Lifecycle & Change",q:"When you roll out a major change (new OS, app or device), how do you judge whether it went well?",o:["Go-live date and ticket volumes","User feedback, for some changes","Experience compared before and after every major change","Experience data decides whether a change proceeds, pauses or rolls back"]},
 {p:"Security & Compliance",q:"How well do you understand how security tools affect employees' devices?",o:["We assume all is well from the security console","We check when problems arise","Agent health is monitored continuously across devices","Agent health and performance impact are monitored continuously, and issues are fixed automatically"]},
 {p:"Cost & Sustainability",q:"Can you show the value of what you spend on the digital workplace?",o:["No","We reclaim unused licences, but can't put a value on experience","We know our cost per ticket and reclaim licences at least quarterly","We value experience improvements, and finance has validated it"]},
 {p:"Governance & Operating Model",q:"Who owns digital employee experience?",o:["No one in particular","Someone in IT, alongside other duties","A named owner and an executive sponsor, with experience KPIs reported to the CIO or equivalent","A written digital employee experience strategy, with experience KPIs on business scorecards outside IT"]}
];
const NS="Not sure";
const INDUSTRIES=["Accounting, tax and audit", "Agriculture, forestry and fishing", "Arts, sport and recreation", "Asset and wealth management", "Banking and payments", "Business services and outsourcing", "Central and local government", "Construction and engineering", "Consulting and other professional services", "Defence", "Education", "Energy and utilities", "Healthcare", "Hospitality, travel and leisure", "Insurance", "Legal services", "Manufacturing", "Marketing, advertising and PR", "Media, publishing and broadcasting", "Mining, oil and gas", "Pharmaceuticals and life sciences", "Real estate and property", "Retail and wholesale", "Social care", "Technology and IT services", "Telecommunications", "Transport and logistics", "Other (please specify)"]; /* A\u2013Z, Other last (Dhan, 10 Nov) */
const BANDS=["1\u2013249","250\u2013999","1,000\u20134,999","5,000\u20139,999","10,000 or more"];
const ROUTES={
 incomplete:"Answer all 7 questions",
 self:"Self-Assessment (21 questions) or a call",
 green:"Greenfield: DEX agent POV (30\u201345 days), then Rapid; or a workshop",
 rapid:"Rapid Assessment",
 full:"Full Assessment or Tiered service conversation"
};
/* Placeholders still to agree (amber in the page) */
const TBD={sla:"1 hour",reviewer:"[named reviewer]",respond:"[n] working days",crm:"[CRM]",band:"1,000\u20134,999",privacy:"[link to be added]"};

const PILLARS_ALL=Q.map(q=>q.p);
const AREA_DESC=["How well you can see employees' digital experience.", "How you measure and target employees' experience of technology.", "How issues are found and fixed, and how much is automated.", "How devices and changes are managed with experience in mind.", "How security is kept strong without slowing people down.", "How the value of better experience is shown, and waste removed.", "Who owns digital employee experience and how it is run."];
/* ======================= client-facing pillar context (DRAFT wording, 6 Nov 2026) =======================
   Plain-language summary of each pillar's levels, from the model's pillar tables (Word v2 section 5).
   No gates, thresholds or requirement IDs. Order matches the model's pillar order. */
const PILLAR_TEXT=[
 {why:"You can't fix what you can't see. Visibility is the foundation the other areas build on.",
  lv:["Problems surface through tickets and complaints; there is little device or app data to go on.",
      "Device data covers most of the estate and a baseline exists, used mainly to investigate tickets faster.",
      "App performance, stability and use are monitored, alerts reach a named team, and employee groups are defined.",
      "Experience is visible end to end, across devices, apps, network and cloud services, with baselines and targets for each employee group.",
      "Visibility is near real time everywhere, and business leaders use experience data in their own reviews."]},
 {why:"How employees actually feel about their technology, measured rather than assumed.",
  lv:["Employee experience is not measured, or only through occasional complaints.",
      "An overall experience score is baselined and employees are asked about IT at least once a year.",
      "Sentiment is gathered at least every six months and linked to device data, and the biggest detractors are reviewed every month.",
      "Experience level agreements with targets and owners sit alongside SLAs, and lost time is valued in \u00a3, staff time or another measure the organisation uses.",
      "Business units set their own experience targets, and when a drop in experience raises an alert or ticket, a fix or workflow runs automatically."]},
 {why:"How quickly issues get fixed, and how often they are fixed before anyone notices.",
  lv:["Issues are fixed one ticket at a time, after employees report them.",
      "The service desk uses device data in triage and has scripted fixes for common problems.",
      "A named team fixes issues before they are reported, and recurring problems get root-cause attention.",
      "Common issues are fixed automatically, and recurring issues are identified every month, each with a root cause investigation and a named owner.",
      "Most known issues fix themselves, and each fix is checked automatically."]},
 {why:"Whether new devices, apps and changes make work better or worse for employees.",
  lv:["Changes are judged by go-live dates and ticket volumes, and devices are refreshed on a fixed age cycle.",
      "Standard builds are in place and versions are reported from device data.",
      "Experience is compared before and after every major change, and device health informs refresh planning.",
      "A drop in experience can stop a change, and refresh is driven by device health by default.",
      "Every major change rolls out in rings, and each ring only goes ahead if experience hasn't dropped, whether the stop is a process step or automatic."]},
 {why:"Keeping devices secure without slowing people down.",
  lv:["Security status is assumed from the console, and the effect of security tools on devices is not known.",
      "Patch and agent status come from device data, and installed shadow IT is visible.",
      "Non-compliant devices are fixed or flagged to an owner, and the performance cost of security tools is measured.",
      "Security friction is reported alongside compliance, and unsanctioned SaaS and AI use is visible and governed.",
      "Compliance drift corrects itself, and security and digital employee experience teams share targets agreed with the business."]},
 {why:"Showing the value of better experience in \u00a3, and cutting waste in licences, devices and energy.",
  lv:["The value of experience improvements is not quantified.",
      "Unused software licences are reclaimed, and licence use is visible for the main paid apps.",
      "The cost of a ticket is known, and unused licences are reclaimed at least every quarter.",
      "Savings are tracked for each experience improvement, finance has validated the value model, and decisions to keep, repair, replace or re-specify devices use health and experience data.",
      "Licence reclaim is automated and experience value is built into business cases and budgets."]},
 {why:"Who owns digital employee experience, and whether it has a sponsor, a strategy and targets.",
  lv:["No one in particular owns digital employee experience.",
      "A named person is accountable for digital employee experience, and the data and tools behind it have owners.",
      "An executive sponsor, a documented digital employee experience strategy, a monthly review and a named owner for the experience platform are in place.",
      "Employee experience measures sit on the IT scorecard reviewed by the CIO or equivalent IT executive, and the strategy is tied to the technology strategy.",
      "Digital employee experience has dedicated leadership, its measures sit on business scorecards, and business functions own experience goals."]}
];
/* items: [{i, v, from}] \u2014 i = pillar index, v = level (whole or one decimal), from = optional "from your answers" line */
function pillarRows(items, decimals, cap){
  const fmt=v=>decimals?Number(v).toFixed(1):String(v);
  const pos=v=>((v-0.5)/5*100);
  return '<div class="pp">'+
   '<div class="pp-head"><span><\/span><div class="pp-scale">'+[1,2,3,4,5].map(l=>'<span>'+l+'<\/span>').join('')+'<\/div><\/div>'+
   items.map(({i,v,from,held})=>{
     const w=Math.floor(v+1e-9), t=PILLAR_TEXT[i], pct=Math.round((v-w)*100);
     const next=w<5?(w+1<=cap
        ?'<p><b>To reach Level '+(w+1)+' \u00b7 '+LEVELS[w]+':<\/b> '+esc(t.lv[w])+'<\/p>'
        :'<p><b>Level '+(w+1)+' \u00b7 '+LEVELS[w]+':<\/b> '+esc(t.lv[w])+' Self-reported answers can\'t confirm this level; an assessment with evidence can.<\/p>'):'';
     return '<details class="pp-row"><summary><div class="pp-name"><b>'+esc(PILLARS_ALL[i])+'<\/b><span>'+fmt(v)+' \u00b7 '+LEVELS[w-1]+(held?' \u00b7 held back by one answer':(decimals&&w<5&&pct>0?' \u00b7 '+pct+'% of the way to Level '+(w+1):''))+'<\/span><\/div>'+
       '<div class="pp-track" role="img" aria-label="'+esc(PILLARS_ALL[i])+' '+fmt(v)+' of 5"><div class="pp-cells"><i><\/i><i><\/i><i><\/i><i><\/i><i><\/i><\/div><span class="pp-fill" style="width:'+pos(v)+'%"><\/span><span class="pp-dot" style="left:'+pos(v)+'%">'+fmt(v)+'<\/span><\/div>'+
       '<span class="pp-more" aria-hidden="true">Details<\/span><\/summary>'+
       '<div class="pp-body"><p class="pp-why">'+esc(t.why)+'<\/p><p><b>Where you are:<\/b> '+esc(t.lv[w-1])+'<\/p>'+next+(from?'<p><b>From your answers:<\/b> '+esc(from)+'<\/p>':'')+'<\/div><\/details>';
   }).join('')+'<\/div>';
}

/* ======================= branded PDF export (VX-One template pages) ======================= */
const PDF_C={navy:[0,7,44],ink:[31,42,68],grey:[86,94,114],muted:[128,128,128],green:[2,205,142],teal:[34,131,121],pale:[234,249,243],line:[220,224,230]};
const pdfTxt=s=>String(s??"").replace(/\u2192/g," to ").replace(/[\u2264]/g,"<=").replace(/[\u2265]/g,">=").replace(/\u00a0/g," ");
function loadJsPDF(){
  if(window.jspdf&&window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  return new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload=()=>window.jspdf&&window.jspdf.jsPDF?ok(window.jspdf.jsPDF):ko(new Error("PDF library did not load")); s.onerror=()=>ko(new Error("PDF library could not be loaded")); document.head.appendChild(s); });
}
/* executive summary box at the top of the results page: fixed template sentences filled from the result (no AI) */
const PDF_LEVEL_SENT=[
 "Most issues are found through tickets and complaints, so problems are usually fixed after employees have already felt them.",
 "You have a baseline and use it to investigate issues, but most problems are still found after employees feel them.",
 "Your teams find and fix many issues before employees report them, but experience is not yet run against agreed targets.",
 "Experience is managed against agreed targets, recurring issues are prevented, and the value of improvements is shown in \u00a3.",
 "Experience is largely self-healing, and the business owns its experience goals."];
const pdfPoss=c=>{ c=String(c||"Your organisation").trim(); return /s$/i.test(c)?c+"\u2019":c+"\u2019s"; };
const pdfLc=t=>{ t=String(t); return /^[A-Z][A-Z0-9]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1); };
const pdfAnd=a=>a.length===7?"all seven areas":a.length<=1?(a[0]||""):a.length===2?a[0]+" and "+a[1]:a.slice(0,2).join(", ")+" and "+(a.length-2)+" other area"+(a.length>3?"s":"");
const pdfSelfAsm=t=>String(t).replace(/Self-Assessment/g,"Self Assessment"); /* PDF wording only; the on-screen text keeps its hyphen */
/* PDF: the data model is built here; dex-pdf.js (loaded from the same place as this file) draws the branded design */
function loadPdfDesign(){
  if(window.VXDexPdf) return Promise.resolve(window.VXDexPdf);
  return new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src=PDF_BASE+"dex-pdf.js";
    s.onload=()=>window.VXDexPdf?ok(window.VXDexPdf):ko(new Error("PDF design did not load")); s.onerror=()=>ko(new Error("PDF design could not be loaded")); document.head.appendChild(s); });
}
function quickCheckPdfModel(sub){
  const r=scoreAll(sub.ans), d=sub.d, L=r.level, mx=Math.max(...r.s), mn=Math.min(...r.s);
  const tops=Q.filter((q,i)=>r.s[i]===mx).map(q=>q.p), tie=r.weakest.length>1, c0=CTA[r.route];
  const ind=d.industry==="Other (please specify)"?d.industryOther:d.industry;
  const quote=t=>"“"+t+"”";
  const areas=Q.map((q,i)=>({i,name:q.p,level:r.s[i],levelText:r.s[i]+" · "+LEVELS[r.s[i]-1],orange:r.s[i]===1}));
  const areaCards=Q.map((q,i)=>{ const v=r.s[i], a=sub.ans[i], t=PILLAR_TEXT[i];
    return {i,name:q.p,level:v,levelText:"Level "+v+" · "+LEVELS[v-1],orange:v===1,where:t.lv[v-1],
      reachLabel:v<5?"To reach Level "+(v+1)+" · "+LEVELS[v]:"",
      reachText:v<5?t.lv[v]+(v+1>4?" Self-reported answers can’t confirm this level; an assessment with evidence can.":""):"",
      youSaid:a===NS?"You weren’t sure about this one. Finding out is a good first step.":quote(q.o[a]),
      stepUp:a!==NS&&v<4&&q.o[v]?quote(q.o[v]):""}; });
  /* where to focus: group areas by level, lowest first */
  const lv=[...new Set(r.s)].sort((x,y)=>x-y).slice(0,3), tags=["Now","Next","Then"];
  const cols=lv.map((l,k)=>({tag:tags[k],orange:l===1,
    title:k===lv.length-1&&k>0?"Build on your strength"+(r.s.filter(v=>v===l).length>1?"s":""):(k===0?"Lift":"Move")+" your Level "+l+" area"+(r.s.filter(v=>v===l).length>1?"s":""),
    range:l<5?"Level "+l+" → "+(l+1):"Level 5",areas:areas.filter(a=>a.level===l)}));
  const holdText=mn+" · "+LEVELS[mn-1];
  const nextStep=r.route==="self"||r.route==="green"||r.route==="rapid"||r.route==="full"?["Take the Self-Assessment","21 questions, about 15 minutes, a level for each of the seven areas"]:[c0[0],""];
  return {kind:"qc",title:"DEX Quick Check",footer:"VX-One · DEX Quick Check · indicative result",levels:LEVELS,
    cover1:"Results for "+(d.company||"your organisation"),
    cover2:[d.name,d.role,sub.at].filter(Boolean).join(" · "),
    result:{heading:"Your DEX Quick Check result",chips:[d.company,ind,d.band?d.band+" employees":""].filter(Boolean),
      value:String(L),levelName:LEVELS[L-1],levelDesc:LEVEL_DS[L-1]+".",ladder:L,
      note:"An indicative starting point from seven self-reported answers, not an assessed level. A quick check tops out at Level 4.",
      cards:[
        {icon:"card-star",label:"Strongest area"+(tops.length>1?"s":""),title:tops.length===7?"All seven areas":pdfAnd(tops),sub:(tops.length>1?"All ":"")+"Level "+mx+" · "+LEVELS[mx-1]},
        {icon:"card-flag",label:"Holding you back",orange:true,title:pdfAnd(r.weakest),sub:"Level "+holdText},
        {icon:"card-arrow",label:"Recommended next step",title:nextStep[0],sub:nextStep[1]}],
      summary:[[pdfPoss(d.company)+" digital employee experience sits at "],["Level "+L+" · "+LEVELS[L-1]+".",1],[" "+PDF_LEVEL_SENT[L-1]+" Because your overall level can’t be more than one level above your weakest area, "],["improving "+pdfAnd(r.weakest)+" is the quickest way to move up.",1]],
      areasTitle:"Your seven areas at a glance",areas},
    areasIntro:"One question per area, so each level is a starting point. The 21-question Self-Assessment gives a level to one decimal place for each area.",
    areaCards,
    focus:{cols,note:"Your overall level can’t be more than one level above your weakest area, so lifting the Level "+mn+" area"+(r.s.filter(v=>v===mn).length>1?"s":"")+" comes first."},
    cta:{eyebrow:c0[0],title:"Take the Self-Assessment",text:pdfSelfAsm(c0[1]).replace(/^The 21-question Self Assessment takes/,"It takes").replace(/\s*We\u2019ll email you an invitation.*$/,""),button:"Reply to your result email"}};
}
async function buildQuickCheckPdf(sub){
  const [jsPDF,design]=await Promise.all([loadJsPDF(),loadPdfDesign()]);
  const doc=await design.build(jsPDF,quickCheckPdfModel(sub),PDF_BASE);
  return doc.output("blob");
}
async function downloadPdf(sub,where){
  const btn=$("pdfbtn-"+where), msg=$("pdfmsg-"+where);
  const say=t=>{ if(msg) msg.textContent=t; };
  if(btn) btn.disabled=true; say("Preparing your PDF\u2026");
  try{
    const blob=await buildQuickCheckPdf(sub);
    const name="VX-One DEX Quick Check - "+String(sub.d.company||"results").replace(/[\\/:*?"<>|]/g,"").slice(0,80)+".pdf";
    const url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download=name; a.rel="noopener"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    say("Your PDF has downloaded."); track("dex_qc_pdf_download",{dex_level:scoreAll(sub.ans).level});
  }catch(e){
    say("The PDF couldn\u2019t be created. Check your connection and try again.");
    track("dex_qc_pdf_error",{dex_error:String((e&&e.message)||e)});
  }finally{ if(btn) btn.disabled=false; }
}
function score(a){ if(a===NS) return 1; const i=typeof a==="number"?a:-1; return i>=0?i+1:null; }
function scoreAll(ans){ // ans: array of 7 (index 0\u20133, "Not sure", or null)
  const s=ans.map(score), n=s.filter(v=>v!==null).length;
  const ns=ans.filter(a=>a===NS).length;
  const tele= ans[0]===null||ans[0]===undefined ? "" : ans[0]===NS ? "Unknown" : (s[0]<=2?"No, or patchy":"Yes");
  if(n<7) return {s,complete:false,level:null,median:null,weakest:[],ns,tele,route:"incomplete"};
  const sorted=[...s].sort((a,b)=>a-b), med=sorted[3], mn=sorted[0];
  const level=Math.min(med,mn+1);
  const weakest=Q.map((q,i)=>s[i]===mn?q.p:null).filter(Boolean);
  let route;
  if(ns>=3||ans[0]===NS) route="self"; else if(s[0]<=2) route="green"; else if(level<=2) route="rapid"; else route="full";
  return {s,complete:true,level,median:med,weakest,ns,tele,route};
}

const blank=()=>({d:{name:"",email:"",company:"",role:"",band:"",industry:"",industryOther:"",privacy:false,updates:false},ans:Array(7).fill(null),submitted:null,tried:false,review:[false,false,false,false,false],reviewer:"",reviewNote:"",path:null,test:false,saveMsg:"",delArm:null,filter:"all"});
let S=blank();
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ph=t=>'<span class="ph">'+esc(t)+'<\/span>';
const letter=i=>"ABCD"[i];

function errors(){
  const d=S.d, e={};
  if(!d.name.trim()) e.name="Enter your name.";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email="Enter a work email address, like name@company.com.";
  else if(/@(gmail\.com|googlemail\.com|yahoo\.[a-z.]{2,6}|ymail\.com|hotmail\.[a-z.]{2,6}|outlook\.[a-z.]{2,6}|live\.[a-z.]{2,6}|msn\.com|icloud\.com|me\.com|mac\.com|aol\.[a-z.]{2,6}|proton\.me|protonmail\.com|pm\.me|gmx\.[a-z.]{2,6}|mail\.com|yandex\.[a-z.]{2,6}|zoho\.com|zohomail\.com)$/i.test(d.email.trim())) e.email="Please use your work email address. Personal addresses such as Gmail aren't accepted.";
  if(!d.company.trim()) e.company="Enter your organisation's name.";
  if(!d.role.trim()) e.role="Enter your role.";
  if(!d.band) e.band="Choose the number of employees.";
  if(!d.industry) e.industry="Choose your industry.";
  if(d.industry==="Other (please specify)"&&!d.industryOther.trim()) e.industryOther="Type your industry.";
  if(!d.privacy) e.privacy="Tick to confirm you have read the privacy notice.";
  S.ans.forEach((a,i)=>{ if(a===null) e["q"+i]="Choose an answer."; });
  return e;
}

/* ======================= views ======================= */
function ladder(level,showFive){
  return '<div class="ladder" role="img" aria-label="Five levels; indicative level '+level+' '+LEVELS[level-1]+'">'+
   LEVELS.map((n,i)=>{ const l=i+1, h=56+i*16, on=l===level, fut=l>level;
     return '<div class="rung'+(on?' rung--on':'')+(fut?' rung--future':'')+(l===5&&!showFive?' rung--off':'')+'" style="height:'+h+'px;background:'+LV_COL[i][0]+';color:'+LV_COL[i][1]+'"><b>'+l+'<\/b><span>'+n+'<\/span><\/div>'; }).join('')+
   '<\/div><div class="ladder-base"><\/div>';
}
function weakMsg(r){
  const w=r.weakest[0], i=Q.findIndex(q=>q.p===w), a=S.submitted.ans[i];
  let next;
  if(a===NS) next="You weren't sure about this one. Finding out is a good first step.";
  else if(r.s[i]<4) next="A step up from here looks like: \u201c"+esc(Q[i].o[r.s[i]])+"\u201d.";
  else next="You chose the strongest answer here too.";
  const others=r.weakest.length>1?' <span class="small">(also: '+esc(r.weakest.slice(1).join(", "))+')<\/span>':'';
  return '<div class="callout"><span class="lab">Your weakest area<\/span><b>'+esc(w)+others+'<\/b><p style="color:var(--ink2);font-size:13.5px">'+next+'<\/p><\/div>';
}
const CTA={
 self:["Get a clearer picture","Several of your answers were \u201cNot sure\u201d. The 21-question Self-Assessment takes about 15 minutes and gives you a level for each of the seven areas. We\u2019ll email you an invitation, or you can book a readback meeting now."],
 green:["Go further","The 21-question Self-Assessment takes about 15 minutes and gives you a level for each of the seven areas. We\u2019ll email you an invitation, or you can book a readback meeting now."],
 rapid:["Go further","The 21-question Self-Assessment takes about 15 minutes and gives you a level for each of the seven areas. We\u2019ll email you an invitation, or you can book a readback meeting now."],
 full:["Go further","The 21-question Self-Assessment takes about 15 minutes and gives you a level for each of the seven areas. We\u2019ll email you an invitation, or you can book a readback meeting now."]
};
function viewForm(){
  if(S.submitted) return viewResult();
  const d=S.d, e=S.tried?errors():{};
  const f=(id,label,html,hint)=>'<div class="field'+(e[id]?' bad':'')+'"><label for="f-'+id+'">'+label+'<span class="req">*<\/span><\/label>'+html+(e[id]?'<span class="err">'+e[id]+'<\/span>':hint?'<span class="hint">'+hint+'<\/span>':'')+'<\/div>';
  const inp=(id,type,ac)=>'<input id="f-'+id+'" data-d="'+id+'" type="'+type+'" autocomplete="'+ac+'" value="'+esc(d[id])+'">';
  const sel=(id,list,ph0)=>'<select id="f-'+id+'" data-d="'+id+'"><option value="">'+ph0+'<\/option>'+list.map(x=>'<option'+(d[id]===x?' selected':'')+'>'+esc(x)+'<\/option>').join('')+'<\/select>';
  return '<div class="card"><div class="card-h"><h2>Where is your digital employee experience today?<\/h2><span class="sub">Seven questions \u00b7 about a minute<\/span><\/div><div class="pad">'+
   '<span class="lab">About you<\/span><p class="lead">Please complete every field. Your role helps us read the results: a CIO and a service desk lead often see things differently.<\/p><div class="grid2">'+
    f("name","Name",inp("name","text","name"))+f("email","Work email",inp("email","email","email"),"We send your result here.")+
    f("company","Organisation",inp("company","text","organization"))+f("role","Role",inp("role","text","organization-title"))+
    f("band","Number of employees",sel("band",BANDS,"Choose\u2026"))+f("industry","Industry",sel("industry",INDUSTRIES,"Choose your industry"))+
    (d.industry==="Other (please specify)"?f("industryOther","Your industry",inp("industryOther","text","off")):'')+
   '<\/div>'+
   '<div>'+
   Q.map((q,i)=>'<div class="area-h"><div class="t"><span class="lab">Area '+(i+1)+'<\/span><b>'+esc(q.p)+'<\/b><\/div><span class="d">'+esc(AREA_DESC[i])+'<\/span><\/div><div class="q'+(e["q"+i]?' bad':'')+'"><fieldset><legend><span class="small">'+(i+1)+'<\/span><span>'+esc(q.q)+(q.h?'<span class="qhint">'+esc(q.h)+'<\/span>':'')+'<\/span><\/legend>'+
     '<div class="opts">'+q.o.concat([NS]).map((o,k)=>{ const v=k<4?k:NS, ch=S.ans[i]===v;
       return '<label class="opt"><input type="radio" name="q'+i+'" id="q'+i+'-'+k+'" data-q="'+i+'" data-v="'+(k<4?k:"NS")+'"'+(ch?' checked':'')+'><span class="k">'+(k<4?letter(k):"E")+'<\/span><span>'+esc(o)+'<\/span><\/label>'; }).join('')+
     '<\/div>'+(e["q"+i]?'<span class="err" style="font-size:12px;color:var(--crit)">'+e["q"+i]+'<\/span>':'')+'<\/fieldset><\/div>').join('')+
   '<\/div>'+
   '<div class="guide"><span class="lab">What happens next<\/span>'+
    '<p>When you select See my result, your indicative overall level appears straight away, and you can download it as a PDF. We also email you a copy.<\/p>'+
    '<p>To go further, the VX-One DEX Self-Assessment (21 questions, about 15 minutes) gives a more accurate indicative level for each of the seven areas of the VX-One DEX Maturity Model.<\/p>'+
    '<p>A VX-One assessment then confirms your level using evidence from your own service desk and device data and, more importantly, shows what is holding you back.<\/p>'+
    '<p>We use your details to send your results and follow up about this assessment. We also keep your answers, without your name, to build a reference model of DEX maturity. Our <a href="'+esc(CONFIG.privacyUrl)+'" target="_blank" rel="noopener">privacy notice<\/a> explains how we use and keep your data.<\/p>'+'<\/div>'+
   '<div class="checks">'+
    '<label class="check'+(e.privacy?' bad':'')+'"><input type="checkbox" id="f-privacy" data-d="privacy"'+(d.privacy?' checked':'')+'><span>I have read the <a href="'+esc(CONFIG.privacyUrl)+'" target="_blank" rel="noopener">privacy notice<\/a>. VX-One keeps my answers to send my result and, without my name, to build its reference data.<span class="req" style="color:var(--crit)">*<\/span><\/span><\/label>'+
    '<label class="check"><input type="checkbox" id="f-updates" data-d="updates"'+(d.updates?' checked':'')+'><span>Send me occasional DEX insights from VX-One. You can unsubscribe at any time. (Optional)<\/span><\/label>'+
   '<\/div>'+
   '<div class="formfoot"><button class="btn btn--primary" id="submit" type="button">See my result<\/button>'+
    (S.tried&&Object.keys(e).length?'<span class="msg" role="alert">'+Object.keys(e).length+' item'+(Object.keys(e).length>1?'s':'')+' still need an answer. They are marked in red.<\/span>':'<span class="small">Your email comes first, then the result appears straight away.<\/span>')+
   '<\/div><\/div><\/div>';
}
function viewResult(){
  const r=scoreAll(S.submitted.ans), c=CTA[r.route];
  return '<div class="card"><div class="result">'+
   '<div class="res-l"><span class="lab">Your indicative level<\/span>'+
    '<div class="big"><span class="n">'+r.level+'<\/span><span class="nm">'+LEVELS[r.level-1]+'<\/span><\/div>'+
    '<p style="color:var(--ink2)">'+esc(LEVEL_DS[r.level-1])+'.<\/p>'+
    '<p class="small">An indicative starting point from seven self-reported answers, not an assessed level. A quick check tops out at Level 4.<\/p>'+
    '<p class="small">We\u2019re also emailing your result to <b>'+esc(S.submitted.d.email)+'<\/b>.<\/p>'+
   '<\/div>'+
   '<div class="res-r">'+ladder(r.level,false)+weakMsg(r)+
    '<div class="cta"><b>'+c[0]+'<\/b><p>'+c[1]+'<\/p><div class="cta-row">'+(CONFIG.readbackUrl?'<a class="btn btn--primary" id="readback-result" href="'+esc(CONFIG.readbackUrl)+'" target="_blank" rel="noopener">Book a readback meeting<\/a>':'')+'<button class="btn btn--ghost" type="button" id="pdfbtn-result" data-pdf="result">Download your result (PDF)<\/button><span class="cta-msg" id="pdfmsg-result" aria-live="polite"><\/span><\/div><\/div>'+
   '<\/div><\/div><\/div>'+
   '<div class="card"><div class="card-h"><h2>Your seven areas<\/h2><span class="sub">One question per area \u00b7 open an area to see what your level means and what the next one looks like<\/span><\/div><div class="pad">'+
    pillarRows(Q.map((q,i)=>{ const a=S.submitted.ans[i]; return {i,v:r.s[i],from:a===NS?"You weren't sure about this one. Finding out is a good first step.":"You said \u201c"+q.o[a]+"\u201d."+(r.s[i]<4?" A step up looks like: \u201c"+q.o[r.s[i]]+"\u201d.":"")}; }),false,4)+
    '<p class="small">Each area is scored from one answer, so treat these as a starting point. The 21-question Self-Assessment gives a level to one decimal place for each area.<\/p><\/div><\/div>'+
   '<div class="formfoot">'+'<button class="btn" type="button" id="edit">Change my answers<\/button><\/div>';
}

/* ---------- HubSpot ---------- */
function cookie(n){ const m=document.cookie.match(new RegExp("(?:^|; )"+n+"=([^;]*)")); return m?decodeURIComponent(m[1]):""; }
async function sendToHubSpot(sub){
  const hs=CONFIG.hubspot, F=hs.fields, r=scoreAll(sub.ans), d=sub.d;
  if(!hs.formGuid){ console.info("[DEX Quick Check] Preview mode: no HubSpot form ID set, nothing sent."); return; }
  const parts=d.name.trim().split(/\s+/), add=[];
  const put=(k,v)=>{ if(k&&v!==undefined&&v!==null&&v!=="") add.push({name:k,value:String(v)}); };
  put(F.email,d.email.trim()); put(F.firstname,parts[0]); put(F.lastname,parts.slice(1).join(" "));
  put(F.company,d.company.trim()); put(F.jobtitle,d.role.trim()); put(F.band,d.band);
  put(F.industry,d.industry==="Other (please specify)"?"Other: "+d.industryOther.trim():d.industry);
  put(F.level,r.level); put(F.levelName,LEVELS[r.level-1]); put(F.weakest,r.weakest.join("; "));
  put(F.answers,Q.map((q,i)=>q.p+": "+(sub.ans[i]===NS?"E (Not sure)":letter(sub.ans[i])+" ("+q.o[sub.ans[i]]+")")).join("\n"));
  put(F.notSure,r.ns); put(F.nextStep,ROUTES[r.route]); put(F.telemetry,r.tele);
  put(F.partner,new URLSearchParams(location.search).get("partner")||""); put(F.updates,d.updates?"true":"false");
  put(F.assessmentType,"Quick Check");
  (F.pillars||[]).forEach((k,i)=>put(k,r.s[i]));
  const body={fields:add,submittedAt:Date.now(),
    context:{hutk:cookie("hubspotutk")||undefined,pageUri:location.href,pageName:document.title},
    legalConsentOptions:{consent:{consentToProcess:true,
      text:"I have read the privacy notice. VX-One keeps my answers to send my result and, without my name, to build its reference data.",
      communications:hs.subscriptionTypeId?[{value:!!d.updates,subscriptionTypeId:+hs.subscriptionTypeId,text:"Send me occasional DEX insights from VX-One."}]:[]}}};
  const url=hs.endpoint.replace(/\/$/,"")+"/submissions/v3/integration/submit/"+hs.portalId+"/"+hs.formGuid;
  for(let attempt=0;attempt<2;attempt++){
    try{
      const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      if(res.ok){ track("dex_qc_hubspot_sent",{dex_level:r.level}); return; }
      const t=await res.text(); console.warn("[DEX Quick Check] HubSpot rejected the submission:",res.status,t);
      if(res.status<500){ track("dex_qc_hubspot_error",{dex_error:String(res.status)}); return; }
    }catch(e){ console.warn("[DEX Quick Check] HubSpot submission failed:",e); }
    await new Promise(ok=>setTimeout(ok,1500));
  }
  track("dex_qc_hubspot_error",{dex_error:"network"});
}

/* ---------- render and events ---------- */
let started=false;
function render(){ const v=$("vxqc-view"); if(v){ v.innerHTML=viewForm(); paintIncl(); } }
function paintIncl(){ ROOT.querySelectorAll('input[type=radio][data-q]').forEach(r=>{ const a=S.ans[+r.dataset.q], v=r.dataset.v; r.closest('.opt').classList.toggle('in', v!=="NS" && a!==null && a!==undefined && a!==NS && +v<a); }); }
function refocus(id){ render(); const n=$(id); if(n) n.focus(); }
function toTop(){ const host=ROOT.host; const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; host.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"}); }

function mount(){
  const host=document.getElementById(CONFIG.mountId);
  if(!host){ console.warn("[DEX Quick Check] No element with id \""+CONFIG.mountId+"\" on this page."); return; }
  if(host.shadowRoot) return;
  ROOT=host.attachShadow({mode:"open"});
  ROOT.innerHTML='<style>'+CSS+'<\/style><div class="vxqc"><div class="wrap"><section id="vxqc-view" aria-label="DEX Quick Check"><\/section><\/div><\/div>';
  ROOT.addEventListener("input",e=>{
    const t=e.target; if(!t.dataset||!t.dataset.d) return;
    S.d[t.dataset.d]=t.type==="checkbox"?t.checked:t.value;
    if(t.dataset.d==="industry"||S.tried) refocus(t.id);
  });
  ROOT.addEventListener("change",e=>{
    const t=e.target; if(!t.dataset||t.dataset.q===undefined) return;
    const i=+t.dataset.q; S.ans[i]=t.dataset.v==="NS"?NS:+t.dataset.v; paintIncl();
    if(!started){ started=true; track("dex_qc_start"); }
    track("dex_qc_question_answered",{dex_question:i+1,dex_area:Q[i].p});
    if(S.tried) refocus(t.id);
  });
  ROOT.addEventListener("click",e=>{
    const t=e.target.closest("button,a"); if(!t) return;
    if(t.id==="readback-result"){ track("dex_qc_readback_click",{dex_level:S.submitted?scoreAll(S.submitted.ans).level:""}); return; }
    if(t.id==="getintouch"){ track("dex_qc_talk_to_us"); return; }
    if(t.id==="submit"){
      S.tried=true; const er=errors();
      if(Object.keys(er).length){ render(); const f=ROOT.querySelector(".bad input,.bad select,.q.bad input"); if(f) f.focus(); track("dex_qc_validation_error",{dex_missing:Object.keys(er).length}); return; }
      S.submitted={d:{...S.d},ans:S.ans.slice(),at:new Date().toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})};
      const r=scoreAll(S.submitted.ans);
      track("dex_qc_email_submitted");
      track("dex_qc_result_shown",{dex_level:r.level,dex_level_name:LEVELS[r.level-1],dex_weakest:r.weakest.join(", ")});
      render(); toTop(); sendToHubSpot(S.submitted);
      return;
    }
    if(t.id==="edit"){ S.submitted=null; render(); toTop(); track("dex_qc_change_answers"); return; }
    if(t.dataset&&t.dataset.pdf&&S.submitted){ downloadPdf(S.submitted,t.dataset.pdf); }
  });
  render();
  track("dex_qc_loaded");
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mount); else mount();
})();
