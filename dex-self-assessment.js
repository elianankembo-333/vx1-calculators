/*! VX-One DEX Self-Assessment \u00b7 Webflow embed build
 * Source: Dhan's "DEX Self-Assessment Web Form" (questions, scoring, gates and result wording unchanged).
 * Changes for the website: no Claude runtime, no internal/review/test views, no internal action library,
 * submissions sent to HubSpot (Forms API, EU data centre), GTM dataLayer events,
 * styles isolated in a shadow root so Webflow classes can't clash.
 *
 * Use in Webflow (on the hidden, noindex Self-Assessment page):
 *   <div id="vx-dex-self-assessment"><\/div>
 *   <script>window.VXDexSelfAssessmentConfig={ hubspot:{ formGuid:"PASTE-FORM-ID" } };<\/script>
 *   <script src="https://YOUR-HOST/dex-self-assessment.js" defer><\/script>
 */
(function(){
"use strict";
const DEFAULTS={
  mountId:"vx-dex-self-assessment",
  privacyUrl:"/privacy-notice",          // TODO: live privacy notice URL
  turnaround:"5 working days",           // shown to the visitor for Dhan's reviewed report
  hubspot:{
    portalId:"148279725",
    formGuid:"",                         // TODO: Self-Assessment form ID. Empty = preview mode, nothing is sent
    endpoint:"https://api-eu1.hsforms.com", // EU data centre
    subscriptionTypeId:null,
    // HubSpot internal property names. Every field must exist on the HubSpot form (hidden fields are fine).
    fields:{
      email:"email", firstname:"firstname", lastname:"lastname", company:"company", jobtitle:"jobtitle",
      band:"dex_employee_band", industry:"dex_industry",
      level:"dex_sa_level", levelName:"dex_sa_level_name", weakest:"dex_sa_weakest_area", median:"dex_sa_median",
      answers:"dex_sa_answers", notes:"dex_sa_notes", notSure:"dex_sa_not_sure_count", nextStep:"dex_sa_next_step",
      partner:"dex_partner", updates:"dex_insights_opt_in", assessmentType:"dex_assessment_type",
      pillars:["dex_sa_visibility","dex_sa_experience","dex_sa_remediation","dex_sa_lifecycle","dex_sa_security","dex_sa_cost","dex_sa_governance"]
    }
  }
};
const USER=window.VXDexSelfAssessmentConfig||{};
const CONFIG=Object.assign({},DEFAULTS,USER,{hubspot:Object.assign({},DEFAULTS.hubspot,USER.hubspot||{},{fields:Object.assign({},DEFAULTS.hubspot.fields,(USER.hubspot||{}).fields||{})})});
let ROOT=null;
function track(event,data){ try{ (window.dataLayer=window.dataLayer||[]).push(Object.assign({event},data||{})); }catch(_){} }
const CSS=":host{display:block}\n[hidden]{display:none!important}\n\n/* Layout: sticky VX-One bar, view tabs (Form \u00b7 Processing \u00b7 Client report \u00b7 Rules \u00b7 Tests), one 1040px column.\n   Palette and type follow the VX-One portal tokens (light-only by choice, like the portal). */\n:host{\n  --navy:#00072c; --ink:#00072c; --ink2:#3a4254; --muted:#6b7280;\n  --line:#e4e7ec; --line2:#d0d5dd; --paper:#f3f3f7; --surface:#ffffff; --surface2:#fafafc;\n  --g3:#175a60; --g4:#228379; --g5:#2ead93; --g6:#39d6ad;\n  --greenbg:#e7f8f1; --orangebg:#fff4e5; --redsoft:#fdeef1; --bluebg:#eef1ff;\n  --warn:#b45309; --crit:#c93650; --cust:#4c5eab; --internal:#7a2e8e; --internalbg:#f6ecf9;\n  --sans:'Tahoma',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Arial,sans-serif;\n  --mono:ui-monospace,'Cascadia Code',Menlo,Consolas,monospace;\n  color-scheme:light;\n}\n*,*::before,*::after{box-sizing:border-box} .vxsa{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:14px;line-height:1.55}\n.vxsa-unused::before{content:\"\";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--navy)}\nh1,h2,h3,h4,p{margin:0}\nh1,h2,h3{text-wrap:balance}\nbutton,input,select,textarea{font:inherit;color:inherit}\n:focus-visible{outline:2px solid var(--g4);outline-offset:2px}\n.bar{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--navy);color:#fff}\n.bar-in{max-width:1040px;margin:0 auto;display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-block:12px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n.mark{width:30px;height:25px;flex:none}\n.brand b{display:block;font-size:15px}\n.brand span{font-size:11.5px;color:rgba(255,255,255,.65)}\n.bar-act{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.btn{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line2);background:var(--surface);color:var(--ink2);font-weight:600;font-size:13px;padding:8px 14px;border-radius:10px;cursor:pointer;text-decoration:none}\n.btn:hover{border-color:var(--g4);color:var(--g4)}\n.btn--primary{background:var(--g4);border-color:var(--g4);color:#fff}\n.btn--primary:hover{background:var(--g3);border-color:var(--g3);color:#fff}\n.btn--ghost{background:transparent;border-color:rgba(255,255,255,.35);color:#fff}\n.btn--ghost:hover{border-color:#fff;color:#fff}\n.btn[disabled]{opacity:.45;cursor:not-allowed}\n.bar select{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:10px;padding:7px 10px;font-size:13px;max-width:100%}\n.bar select option{color:var(--ink)}\n.wrap{max-width:1040px;margin:0 auto;padding-block:18px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:14px}\n.tabs{display:flex;gap:8px;flex-wrap:wrap}\n.tab{text-decoration:none;font-size:13px;font-weight:600;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--muted)}\n.tab:hover{border-color:var(--g4);color:var(--g4)}\n.tab[aria-current=\"page\"]{background:var(--navy);border-color:var(--navy);color:#fff}\n.tab .n{font-size:11px;margin-left:6px;padding:0 7px;border-radius:20px;background:var(--paper);color:var(--muted)}\n.tab[aria-current=\"page\"] .n{background:rgba(255,255,255,.2);color:#fff}\n.note-proto{font-size:12px;color:var(--muted)}\n.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;min-width:0}\n.card--internal{border-color:#e3c8ec}\n.card-h{padding:16px 20px 8px;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}\n.card-h h2{font-size:17px;color:var(--navy)}\n.card-h .sub{font-size:12.5px;color:var(--muted)}\n.card-h .push{margin-left:auto}\n.pad{padding:8px 20px 20px;display:flex;flex-direction:column;gap:14px;min-width:0}\n.lab{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}\n.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}\n.field{display:flex;flex-direction:column;gap:5px;min-width:0}\n.field label{font-size:13px;font-weight:600;color:var(--ink2)}\n.req{color:var(--crit);margin-left:2px}\n.field input,.field select,.field textarea{border:1px solid var(--line2);border-radius:9px;padding:9px 11px;background:var(--surface);width:100%}\n.field .hint{font-size:12px;color:var(--muted)}\n.err{font-size:12px;color:var(--crit)}\n.field.bad input,.field.bad select{border-color:var(--crit);background:var(--redsoft)}\n.checks{display:flex;flex-direction:column;gap:8px}\n.check{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:var(--ink2)}\n.check input{margin-top:3px;width:16px;height:16px;accent-color:var(--g4);flex:none}\n.check.bad{color:var(--crit)}\n.pillar-h{display:flex;align-items:center;gap:10px;padding-top:6px}\n.guide{border:1px solid var(--line);background:var(--surface2);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}\n.guide p{color:var(--ink2);font-size:13.5px;line-height:1.55;max-width:80ch;margin:0}\n.guide .lab{margin-bottom:2px}\n.lead{color:var(--ink2);font-size:13.5px;line-height:1.5;margin:-4px 0 0;max-width:80ch}\n.area-h{display:flex;flex-direction:column;gap:2px;padding-top:10px}\n.area-h .t{display:flex;align-items:baseline;gap:10px}\n.area-h .t b{color:var(--navy);font-size:15px}\n.area-h .d{color:var(--muted);font-size:13px}\n.notes textarea{border:1px solid var(--line2);border-radius:9px;padding:9px 11px;background:var(--surface);width:100%;min-height:58px;resize:vertical}\n.notes label{font-size:13px;font-weight:600;color:var(--ink2)}\n\n.pillar-h b{color:var(--navy);font-size:15px}\n.q{border-top:1px solid var(--line);padding-top:12px}\n.q fieldset{border:0;margin:0;padding:0;min-width:0}\n.q legend{padding:0;font-weight:700;color:var(--navy);font-size:14px}\n.q legend .qn{color:var(--muted);font-weight:600;margin-right:8px}\n.q legend .qhint{display:block;font-weight:400;font-size:13px;color:var(--muted);margin-top:4px}\n.opts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:8px}\n.opt{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer;background:var(--surface2);font-size:13px;min-width:0}\n.opt:hover{border-color:var(--g4)}\n.opt input{margin-top:3px;accent-color:var(--g4);flex:none}\n.opt .k{font-weight:700;color:var(--g3);flex:none}\n.opt:has(input:checked){border-color:var(--g4);background:var(--greenbg)}\n.opt.in{border-color:var(--g4);background:var(--greenbg)}\n.q.bad .opts{outline:2px solid var(--crit);outline-offset:4px;border-radius:10px}\n.pill{display:inline-flex;align-items:center;font-size:11.5px;font-weight:700;letter-spacing:.03em;padding:2px 9px;border-radius:999px;white-space:nowrap}\n.pill--go{background:var(--greenbg);color:var(--g3)}.pill--warn{background:var(--orangebg);color:var(--warn)}\n.pill--crit{background:var(--redsoft);color:var(--crit)}.pill--idle{background:var(--paper);color:var(--muted)}\n.pill--navy{background:var(--navy);color:#fff}.pill--int{background:var(--internalbg);color:var(--internal)}\n.formfoot{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n.formfoot .msg{font-size:13px;color:var(--crit)}\n.small{font-size:12.5px;color:var(--muted)}\n.ack{padding:28px 22px;display:flex;flex-direction:column;gap:10px;max-width:62ch}\n.ack h2{font-size:22px;color:var(--navy)}\n.ack p{color:var(--ink2)}\n.pipe{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}\n.pipe div{padding:9px 10px;border-radius:10px;background:var(--paper);color:var(--muted);font-size:12.5px;font-weight:700;display:flex;flex-direction:column;gap:2px;min-width:0}\n.pipe div span{font-weight:400;font-size:11.5px}\n.pipe .on{background:var(--navy);color:#fff}\n.pipe .done{background:var(--greenbg);color:var(--g3)}\n.scroll{overflow-x:auto;min-width:0}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:left;padding:9px 12px;vertical-align:top;border-top:1px solid var(--line)}\nthead th{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);background:var(--surface2);border-top:0;white-space:nowrap}\n.num{font-variant-numeric:tabular-nums;text-align:center}\n.mono{font-family:var(--mono);font-size:12px}\n.nw{white-space:nowrap}\n.lv{display:inline-grid;place-items:center;min-width:38px;height:26px;padding:0 5px;border-radius:7px;font-weight:700;font-size:12.5px;font-variant-numeric:tabular-nums}\n.lv1{background:var(--redsoft);color:var(--crit)}.lv2{background:var(--orangebg);color:var(--warn)}.lv3{background:var(--greenbg);color:var(--g3)}.lv4{background:var(--g4);color:#fff}.lv5{background:var(--navy);color:#fff}\n.kv{display:grid;grid-template-columns:minmax(130px,auto) 1fr;gap:6px 16px;font-size:13px}\n.kv dt{color:var(--muted)}.kv dd{margin:0;font-weight:600;color:var(--ink2);overflow-wrap:anywhere}\n.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}\n.tile{border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}\n.tile .n{font-size:26px;font-weight:700;color:var(--navy);font-variant-numeric:tabular-nums;line-height:1.15}\n.tile .t{font-size:12px;color:var(--muted)}\n.kvi{border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}\n.kvi b{color:var(--navy)}\n.kvi .seed{font-size:13px;color:var(--ink2);background:var(--surface2);border-radius:8px;padding:8px 10px}\n.kvi .meta{display:flex;gap:6px;flex-wrap:wrap}\n.list{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:5px;color:var(--ink2);font-size:13.5px;max-width:80ch}\n.gate{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-top:1px dashed var(--line2);padding-top:12px}\n.locked{padding:22px;text-align:center;color:var(--muted);font-size:13.5px;border:1.5px dashed var(--line2);border-radius:12px}\n.empty{padding:26px 20px;text-align:center;color:var(--muted);font-size:13.5px}\n/* client report */\n.report{display:flex;flex-direction:column;gap:16px;padding:22px}\n.rep-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:20px;align-items:start}\n.big{display:flex;align-items:baseline;gap:12px}\n.big .n{font-size:60px;line-height:1;font-weight:700;letter-spacing:-.04em;color:var(--navy);font-variant-numeric:tabular-nums}\n.big .nm{font-size:21px;font-weight:700;color:var(--g3)}\n.track{position:relative;height:28px}\n.track .cells{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr)}\n.track .cells i{border-left:1px dashed var(--line2)}\n.track .cells i:last-child{border-right:1px dashed var(--line2)}\n.track .fill{position:absolute;top:50%;height:6px;margin-top:-3px;border-radius:6px;background:var(--g5);left:0}\n.track .dot{position:absolute;top:50%;transform:translate(-50%,-50%);min-width:34px;height:22px;border-radius:11px;background:var(--g4);color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;padding:0 5px;box-shadow:0 0 0 3px var(--surface)}\n.scale{display:grid;grid-template-columns:repeat(5,1fr);font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}\n.scale span{text-align:center}\n.prow{display:grid;grid-template-columns:190px minmax(200px,1fr);gap:14px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}\n.prow b{color:var(--navy);font-size:13.5px;display:block}\n.prow .say{font-size:12px;color:var(--muted)}\n.points{display:flex;flex-direction:column;gap:10px}\n.point{border-left:3px solid var(--g4);padding:4px 0 4px 12px}\n.point b{color:var(--navy)}\n.point p{font-size:13.5px;color:var(--ink2)}\n.cta{background:var(--navy);color:#fff;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:6px}\n.cta p{color:rgba(255,255,255,.85);font-size:13.5px}\n.rules{display:flex;flex-direction:column;gap:12px}\n.rules h3{font-size:14.5px;color:var(--navy)}\n.rules ul,.rules ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;color:var(--ink2);font-size:13.5px;max-width:80ch}\n.ph{background:var(--orangebg);color:var(--warn);padding:0 5px;border-radius:5px;font-weight:600}\n.result{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr)}\n.res-l{padding:22px;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:12px}\n.res-r{padding:22px;display:flex;flex-direction:column;gap:14px;min-width:0}\n.ladder{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;align-items:end}\n.rung{border-radius:9px 9px 0 0;padding:9px;display:flex;flex-direction:column;gap:2px;font-size:11.5px;min-width:0}\n.rung b{font-size:20px;font-weight:400;line-height:1}\n.rung span{font-weight:700;overflow-wrap:anywhere}\n.rung--on{box-shadow:0 0 0 3px var(--surface),0 0 0 5px var(--navy)}\n.rung--future{background:var(--surface2)!important;color:var(--navy)!important;box-shadow:inset 0 0 0 1.5px var(--line2)}\n.rung--off{opacity:.45}\n.ladder-base{height:2px;background:var(--line2);margin-top:-6px}\n.callout{border:1px solid var(--line);background:var(--surface2);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}\n.callout b{color:var(--navy)}\n@media (max-width:760px){ .result{grid-template-columns:minmax(0,1fr)} .res-l{border-right:0;border-bottom:1px solid var(--line)} .rung span{display:none} }\n/* pillar progress rows */\n.pp{display:flex;flex-direction:column}\n.pp-head{display:grid;grid-template-columns:minmax(180px,1fr) minmax(200px,1.6fr) 64px;gap:14px;padding:0 0 6px}\n.pp-head::after{content:\"\"}\n.pp-scale{display:grid;grid-template-columns:repeat(5,1fr);font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--muted)}\n.pp-scale span{text-align:center}\n.pp-row{border-top:1px solid var(--line)}\n.pp-row summary{list-style:none;display:grid;grid-template-columns:minmax(180px,1fr) minmax(200px,1.6fr) 64px;gap:14px;align-items:center;padding:10px 0;cursor:pointer}\n.pp-row summary::-webkit-details-marker{display:none}\n.pp-row summary:hover .pp-more{color:var(--g4)}\n.pp-name b{display:block;color:var(--navy);font-size:13.5px}\n.pp-name span{font-size:12px;color:var(--muted)}\n.pp-track{position:relative;height:26px}\n.pp-cells{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr)}\n.pp-cells i{border-left:1px dashed var(--line2)}\n.pp-cells i:last-child{border-right:1px dashed var(--line2)}\n.pp-fill{position:absolute;top:50%;left:0;height:6px;margin-top:-3px;border-radius:6px;background:var(--g5)}\n.pp-dot{position:absolute;top:50%;transform:translate(-50%,-50%);min-width:32px;height:22px;padding:0 5px;border-radius:11px;background:var(--g4);color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;box-shadow:0 0 0 3px var(--surface)}\n.pp-more{font-size:12px;font-weight:600;color:var(--muted);text-align:right}\n.pp-more::after{content:\" \u25be\"}\n.pp-row[open] .pp-more::after{content:\" \u25b4\"}\n.pp-body{padding:0 0 14px;display:flex;flex-direction:column;gap:6px;max-width:80ch}\n.pp-body p{font-size:13.5px;color:var(--ink2)}\n.pp-body b{color:var(--navy)}\n.pp-why{color:var(--muted)!important;font-style:italic}\n@media (max-width:760px){\n  .pp-head{display:none}\n  .pp-row summary{grid-template-columns:minmax(0,1fr) auto;gap:6px 10px}\n  .pp-track{grid-column:1/-1;grid-row:2}\n}\n.savewarn{border:1.5px solid var(--crit);background:var(--redsoft);color:var(--crit);border-radius:12px;padding:12px 14px;font-size:13.5px;line-height:1.5;margin-bottom:12px}\n.savewarn b{color:var(--crit)}\n.cta-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}\n.cta-row .btn{align-self:auto}\n.cta-msg{font-size:12.5px;color:rgba(255,255,255,.8)}\n.view[hidden]{display:none!important}\n@media (max-width:860px){\n  .opts{grid-template-columns:minmax(0,1fr)}\n  .pipe{grid-template-columns:repeat(2,minmax(0,1fr))}\n  .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}\n  .rep-top{grid-template-columns:minmax(0,1fr)}\n  .prow{grid-template-columns:minmax(0,1fr)}\n}\n@media (max-width:560px){ .bar{position:static} }\n@media (max-width:560px){ .grid2{grid-template-columns:minmax(0,1fr)} .big .n{font-size:48px} }\n@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n\n.vxsa{background:transparent}\n.vxsa .wrap{padding-top:0}\n#vxsa-view{display:flex;flex-direction:column;gap:14px;min-width:0}\na.btn{text-decoration:none}\n";
const LEVELS=["Reactive","Measured","Proactive","Experience-led","Autonomous"];
const AREA_DESC=["How well you can see employees' digital experience.", "How you measure and target employees' experience of technology.", "How issues are found and fixed, and how much is automated.", "How devices and changes are managed with experience in mind.", "How security is kept strong without slowing people down.", "How the value of better experience is shown, and waste removed.", "Who owns digital employee experience and how it is run."];
const PILLARS=["Visibility","Experience","Remediation & Automation","Lifecycle & Change","Security & Compliance","Cost & Sustainability","Governance & Operating Model"];
const PK=["VIS","EXP","REM","LCM","SEC","CST","GOV"];
const Q=[
 ["How do you usually find out about widespread end-user issues?",["From complaints or escalations","From ticket volumes","From monitoring alerts","From telemetry, before users notice"]],
 ["What share of your managed devices report experience telemetry?",["Under 60%","60\u201379%","80\u201394%","95% or more"]],
 ["Do you have experience baselines for groups of employees (e.g. office, remote, frontline)?",["No groups defined","Groups defined, no baselines","Baselines for some groups","Baselines and targets for all groups"]],
 ["How often do you measure employee sentiment about IT?",["Never","Annually","Half-yearly or quarterly","Monthly or more often"]],
 ["Do you have Experience Level Agreements (XLAs)?",["No","Discussed but not defined","Defined for one or two services","Three or more, with targets, owners and monthly reporting"]],
 ["Can you quantify productive time lost to IT issues?",["No","A rough estimate","Measured monthly","Measured monthly, against a target"]],
 ["Of the issues your tools detect, what share are fixed automatically, with no ticket and no person involved?",["None","Under 5%","5\u201319%","20% or more"]],
 ["Is there a team with time set aside to fix issues before employees report them?",["No; we work from tickets","Individuals, when time allows","A named team with a weekly backlog","A named team with protected time, reporting results monthly"]],
 ["How are recurring issues handled?",["Resolved each time they happen","Some problem records raised","Root cause found for the top issues","Top issues permanently fixed and tracked"]],
 ["Do you compare employee experience before and after major changes?",["Never","For some major changes","For every major change","For every major change, and a drop can stop or roll back the change"]],
 ["How are device refresh decisions made?",["Fixed age cycle","Age plus complaints","Partly on device health data","Mostly on device health data"]],
 ["Thinking of your operating system and your 10 most-used business apps, roughly what share of your devices are on current versions or no more than one release behind on them all?",["Under 70%","70\u201384%","85\u201394%","95% or more"],"For example, Windows 11 26H2 (current) or 25H2 (one behind) both count; 24H2 and Windows 10 do not."],
 ["Do you measure the performance impact of security tools on devices?",["No","Only when there's a problem","At least quarterly","Continuously, against agreed targets"]],
 ["How do you know security agents are healthy on every device?",["We assume so from the console","Periodic manual checks","Continuous device data","Continuous device data with automatic fixes"]],
 ["Can you see unsanctioned apps and AI tools in use?",["No","Installed apps only","Installed apps, SaaS and AI tools","All of these, governed by a policy"]],
 ["Can you show the \u00a3 value of employee experience improvements?",["No","Anecdotally","Per initiative","Yes, validated by finance"]],
 ["Do you reclaim unused software licences?",["Never","Ad hoc, or only at annual true-up or renewal","At least quarterly","Automatically"],"A true-up or renewal counts only if unused licences are removed or reassigned before it."],
 ["Do you measure the energy use of your laptops and desktops?",["No","Power policies only","Estimated per device","Reported against targets"]],
 ["Where are employee experience KPIs reported?",["Nowhere","IT operations reports","The CIO's (or equivalent IT executive's) scorecard","Business scorecards"]],
 ["Who owns digital employee experience?",["No one","A named individual","A named owner and an executive sponsor","A dedicated team and leader"]],
 ["Is there a written strategy for digital employee experience, and is it linked to your wider strategy?",["No","In draft, or goals without targets","Yes, with targets, not yet linked to our wider strategy","Yes, each objective linked to our technology or business strategy"]]
];
/* gate question per pillar (0-based question index) and its cap for answers A\u2013D; Not sure applies the A cap */
const GATE=[{q:1,cap:[1,2,3,4]},{q:3,cap:[2,2,4,4]},{q:7,cap:[2,2,4,4]},{q:9,cap:[2,2,3,4]},{q:13,cap:[1,1,2,4]},{q:16,cap:[1,2,3,4]},{q:19,cap:[1,2,4,4]}];
const NS="Not sure";
const INDUSTRIES=["Accounting, tax and audit", "Agriculture, forestry and fishing", "Arts, sport and recreation", "Asset and wealth management", "Banking and payments", "Business services and outsourcing", "Central and local government", "Construction and engineering", "Consulting and other professional services", "Defence", "Education", "Energy and utilities", "Healthcare", "Hospitality, travel and leisure", "Insurance", "Legal services", "Manufacturing", "Marketing, advertising and PR", "Media, publishing and broadcasting", "Mining, oil and gas", "Pharmaceuticals and life sciences", "Real estate and property", "Retail and wholesale", "Social care", "Technology and IT services", "Telecommunications", "Transport and logistics", "Other (please specify)"]; /* A\u2013Z, Other last (Dhan, 10 Nov) */
const BANDS=["1\u2013249","250\u2013999","1,000\u20134,999","5,000\u20139,999","10,000 or more"];
const PILLARS_ALL=PILLARS;
const LEVEL_DS=["Finds issues through tickets","Has a baseline, uses it to investigate","Fixes before employees report","XLAs, prevention, \u00a3 value","Self-healing and business-owned"];
const LV_COL=[["#0b3046","#fff"],["#175a60","#fff"],["#228379","#fff"],["#2ead93","#00072c"],["#39d6ad","#00072c"]];
function ladder(level){
  return '<div class="ladder" role="img" aria-label="Five levels; indicative level '+level+' '+LEVELS[level-1]+'">'+
   LEVELS.map((n,i)=>{ const l=i+1, h=56+i*16, on=l===level, fut=l>level;
     return '<div class="rung'+(on?' rung--on':'')+(fut?' rung--future':'')+(l===5?' rung--off':'')+'" style="height:'+h+'px;background:'+LV_COL[i][0]+';color:'+LV_COL[i][1]+'"><b>'+l+'<\/b><span>'+n+'<\/span><\/div>'; }).join('')+
   '<\/div><div class="ladder-base"><\/div>';
}
function fromLine(r,ans,i){
  let worst=null; [0,1,2].forEach(k=>{ const qi=i*3+k, v=r.s[qi]; if(v!==null&&(worst===null||v<r.s[worst])) worst=qi; });
  if(worst===null) return "";
  const a=ans[worst];
  if(a===NS) return "You weren't sure about Q"+(worst+1)+" ("+Q[worst][0].replace(/\?$/,"").toLowerCase()+"). Finding out is a good first step.";
  return "Your lowest answer here was Q"+(worst+1)+": \u201c"+Q[worst][1][a]+"\u201d."+(r.s[worst]<4?" A step up looks like: \u201c"+Q[worst][1][r.s[worst]]+"\u201d.":"");
}
function heldLine(r,ans,i){
  const g=GATE[i].q, a=ans[g], w=whole(r.pillars[i].level);
  return "One answer holds this area at Level "+w+": Q"+(g+1)+" ("+Q[g][0].replace(/\?$/,"").toLowerCase()+"), where you "+(a===NS?"weren't sure":"said \u201c"+Q[g][1][a]+"\u201d")+". Your other answers point higher, but this area can't move up until that one does."+(a!==NS&&a<3?" A step up looks like: \u201c"+Q[g][1][a+1]+"\u201d.":"");
}
function pillarItems(r,ans){ return PILLARS.map((p,i)=>{ const held=r.pillars[i].capped; return {i,v:r.pillars[i].level,held,from:held?heldLine(r,ans,i):fromLine(r,ans,i)}; }); }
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

const r1=x=>Math.round(x*10)/10;
const sc=a=>a===NS?1:(typeof a==="number"?a+1:null);
function scoreAll(ans){
  const s=ans.map(sc);
  const pillars=PILLARS.map((p,pi)=>{
    const qs=[pi*3,pi*3+1,pi*3+2], vals=qs.map(i=>s[i]).filter(v=>v!==null);
    if(!vals.length) return {avg:null,cap:null,level:null,capped:false};
    const avg=r1(vals.reduce((a,b)=>a+b,0)/vals.length);
    const g=GATE[pi], ga=ans[g.q]; let cap=null;
    if(ga!==null&&ga!==undefined) cap=ga===NS?g.cap[0]:g.cap[ga];
    const level=cap===null?avg:Math.min(avg,r1(cap+0.9));
    return {avg,cap,level,capped:cap!==null&&r1(cap+0.9)<avg};
  });
  const lv=pillars.map(p=>p.level).filter(v=>v!==null);
  let headline=null, median=null, weakest=null;
  if(lv.length){ const so=[...lv].sort((a,b)=>a-b); const m=so.length%2?so[(so.length-1)/2]:(so[so.length/2-1]+so[so.length/2])/2;
    median=r1(m); weakest=so[0]; headline=r1(Math.min(m,so[0]+1)); }
  const ns=ans.filter(a=>a===NS).length, answered=s.filter(v=>v!==null).length;
  return {s,pillars,headline,median,weakest,ns,answered};
}
const whole=v=>Math.floor(v+1e-9);
const f1=v=>v===null||v===undefined?"\u2013":Number(v).toFixed(1);
function order(r){ return PILLARS.map((p,i)=>({p,i,l:r.pillars[i].level})).filter(x=>x.l!==null).sort((a,b)=>a.l-b.l||a.i-b.i); }

/* ======================= test personas (expected = Scoring Workbook in LibreOffice, 3 Nov 2026; re-run 24 Nov 2026 after the model V2 changes, S7 added) ======================= */
const blank=()=>({d:{name:"",email:"",company:"",role:"",band:"",industry:"",industryOther:"",privacy:false,updates:false},ans:Array(21).fill(null),tried:false,sub:null,
  int:{checks:[false,false,false,false],reviewer:"",notes:"",approved:null},
  cli:{checks:[false,false,false,false],reviewer:"",note:"",approved:null},published:null,path:null,test:false,saveMsg:"",delArm:null,filter:"all"});
let S=blank();
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ph=t=>'<span class="ph">'+esc(t)+'<\/span>';
const L="ABCD";
const now=()=>new Date().toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"});

function errors(){
  const d=S.d,e={};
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

/* ======================= derived content ======================= */
function nextStep(){
  const a=S.sub.ans[1];
  if(a===0||a===NS) return ["Start with real data","Fewer than 60% of your devices report experience data, or you weren't sure. The quickest way to a confirmed level is a DEX agent proof of value for 30\u201345 days, then a Rapid Assessment."];
  return ["Confirm your level","A Rapid Assessment takes about two weeks. You set a target, and we confirm your level by area using your own service desk and device data, with the gap to your target."];
}
function vForm(){
  if(S.sub){ const r=scoreAll(S.sub.ans), w=whole(r.headline), wk=order(r)[0];
    return '<div class="card"><div class="result">'+
     '<div class="res-l"><span class="lab">Your indicative level<\/span><div class="big"><span class="n">'+f1(r.headline)+'<\/span><span class="nm">'+LEVELS[w-1]+'<\/span><\/div>'+
      '<p style="color:var(--ink2)">'+esc(LEVEL_DS[w-1])+'.<\/p>'+
      '<p class="small">Worked out straight from your 21 answers. The whole number is the level you have reached; the decimal shows how far you are towards the next. A self-assessment tops out at 4.0.<\/p>'+
      '<p class="small">We\u2019re also emailing your result to <b>'+esc(S.sub.d.email)+'<\/b>.<\/p>'+
     '<\/div><div class="res-r">'+ladder(w)+
      '<div class="callout"><span class="lab">Your weakest area<\/span><b>'+esc(wk.p)+' \u00b7 '+f1(wk.l)+'<\/b><p style="color:var(--ink2);font-size:13.5px">'+esc(PILLAR_TEXT[wk.i].why)+' Your overall level can never be more than one level above your weakest area, so this is usually the best place to start.<\/p><\/div>'+
      '<div class="cta"><b>Your full report is on its way<\/b><p>A VX-One consultant will review your answers and send your full report within '+esc(CONFIG.turnaround)+': your level in each area, the points most worth looking at first, and a recommended next step. The reviewed level may differ slightly from this one.<\/p>'+''+'<\/div>'+
     '<\/div><\/div><\/div>'+
     '<div class="card"><div class="card-h"><h2>Your seven areas<\/h2><span class="sub">Open an area to see what your level means and what the next one looks like<\/span><\/div><div class="pad">'+pillarRows(pillarItems(r,S.sub.ans),true,4)+'<\/div><\/div>'+
     '<div class="formfoot">'+'<button class="btn" type="button" id="edit">Change my answers<\/button><\/div>'; }
  const d=S.d,e=S.tried?errors():{};
  const f=(id,label,html,hint)=>'<div class="field'+(e[id]?' bad':'')+'"><label for="f-'+id+'">'+label+'<span class="req">*<\/span><\/label>'+html+(e[id]?'<span class="err">'+e[id]+'<\/span>':hint?'<span class="hint">'+hint+'<\/span>':'')+'<\/div>';
  const inp=(id,type,ac)=>'<input id="f-'+id+'" data-d="'+id+'" type="'+type+'" autocomplete="'+ac+'" value="'+esc(d[id])+'">';
  const sel=(id,list,p0)=>'<select id="f-'+id+'" data-d="'+id+'"><option value="">'+p0+'<\/option>'+list.map(x=>'<option'+(d[id]===x?' selected':'')+'>'+esc(x)+'<\/option>').join('')+'<\/select>';
  const done=S.ans.filter(a=>a!==null).length;
  return '<div class="card"><div class="card-h"><h2>DEX Self-Assessment<\/h2><span class="sub">21 questions across seven areas \u00b7 about 15 minutes<\/span><span class="push pill pill--idle">'+done+' of 21 answered<\/span><\/div><div class="pad">'+
   '<div class="guide"><span class="lab">About this self-assessment<\/span>'+
    '<p>This questionnaire gives an indicative view of your organisation\'s digital employee experience (DEX) maturity. It has 21 questions, three for each of seven areas, and takes about 15 minutes.<\/p>'+
    '<p>For each question, choose the one answer that best describes where you are today, not where you plan to be. If you don\'t know, choose E, Not sure: that\'s more useful to us than a guess.<\/p>'+
    '<p><b>The answers build on each other. If more than one applies, choose the highest one that\'s true for most of your organisation.<\/b><\/p>'+
    '<p>Your answers are scored against the VX-One DEX Maturity Model, which runs from Level 1 (Reactive) to Level 5 (Autonomous). Because the answers are self-reported, the result is indicative and can show up to Level 4; confirming a level, and Level 5, needs evidence.<\/p>'+
    '<p>If a third party runs a service for you, such as security tools or the service desk, answer for what you can see in their reporting. If you can\'t see it, choose Not sure and say so in the notes for that area.<\/p>'+
    '<p>Each area ends with an optional notes box. Use it for anything the answers don\'t capture.<\/p><\/div>'+
   '<span class="lab">About you<\/span><p class="lead">Please complete every field. Your role helps us read the results: a CIO and a service desk lead often see things differently.<\/p><div class="grid2">'+
    f("name","Name",inp("name","text","name"))+f("email","Work email",inp("email","email","email"),"We send your results here.")+
    f("company","Organisation",inp("company","text","organization"))+f("role","Role",inp("role","text","organization-title"))+
    f("band","Number of employees",sel("band",BANDS,"Choose\u2026"))+f("industry","Industry",sel("industry",INDUSTRIES,"Choose your industry"))+
    (d.industry==="Other (please specify)"?f("industryOther","Your industry",inp("industryOther","text","off")):'')+
   '<\/div>'+
   PILLARS.map((p,pi)=>'<div class="area-h"><div class="t"><span class="lab">Area '+(pi+1)+'<\/span><b>'+esc(p)+'<\/b><\/div><span class="d">'+esc(AREA_DESC[pi])+'<\/span><\/div>'+
     [0,1,2].map(k=>{ const i=pi*3+k;
       return '<div class="q'+(e["q"+i]?' bad':'')+'"><fieldset><legend><span class="qn">'+(i+1)+'<\/span>'+esc(Q[i][0])+(Q[i][2]?'<span class="qhint">'+esc(Q[i][2])+'<\/span>':'')+'<\/legend><div class="opts">'+
       Q[i][1].concat([NS]).map((o,j)=>{ const v=j<4?j:NS, ch=S.ans[i]===v;
         return '<label class="opt"><input type="radio" name="q'+i+'" id="q'+i+'-'+j+'" data-q="'+i+'" data-v="'+(j<4?j:"NS")+'"'+(ch?' checked':'')+'><span class="k">'+(j<4?L[j]:"E")+'<\/span><span>'+esc(o)+'<\/span><\/label>'; }).join('')+
       '<\/div>'+(e["q"+i]?'<span class="err">'+e["q"+i]+'<\/span>':'')+'<\/fieldset><\/div>'; }).join('')+
     '<div class="notes field"><label for="f-n'+pi+'">Notes on '+esc(p)+' (optional)<\/label><textarea id="f-n'+pi+'" data-d="n'+pi+'" rows="2" placeholder="Add any context, for example a service run by a third party.">'+esc(d["n"+pi])+'<\/textarea><\/div>').join('')+
   '<div class="guide" style="margin-top:6px"><span class="lab">What happens next<\/span>'+
    '<p>When you send your answers, you\'ll see an indicative result straight away, and we email you a copy. A VX-One consultant then reviews your answers and sends you a report within '+esc(CONFIG.turnaround)+': an indicative level for each of the seven areas, to one decimal place (for example 2.4), with the areas most likely to be holding you back.<\/p>'+
    '<p>To confirm your level, a VX-One Rapid Assessment gives an IT view using your own service desk and device data, and a Full Assessment confirms your level across the business.<\/p>'+
    '<p>We use your details to send your results and follow up about this assessment. We also keep your answers, without your name, to build a reference model of DEX maturity. Our <a href="'+esc(CONFIG.privacyUrl)+'" target="_blank" rel="noopener">privacy notice<\/a> explains how we use and keep your data.<\/p>'+'<\/div>'+
   '<div class="checks" style="margin-top:6px">'+
    '<label class="check'+(e.privacy?' bad':'')+'"><input type="checkbox" id="f-privacy" data-d="privacy"'+(d.privacy?' checked':'')+'><span>I have read the <a href="'+esc(CONFIG.privacyUrl)+'" target="_blank" rel="noopener">privacy notice<\/a>. VX-One keeps my answers to prepare my results and, without my name, to build its reference data.<span class="req">*<\/span><\/span><\/label>'+
    '<label class="check"><input type="checkbox" id="f-updates" data-d="updates"'+(d.updates?' checked':'')+'><span>Send me occasional DEX insights from VX-One. You can unsubscribe at any time. (Optional)<\/span><\/label>'+
   '<\/div>'+
   '<div class="formfoot"><button class="btn btn--primary" id="submit" type="button">Send my answers<\/button>'+
    (S.tried&&Object.keys(e).length?'<span class="msg" role="alert">'+Object.keys(e).length+' item'+(Object.keys(e).length>1?'s':'')+' still need an answer. They are marked in red.<\/span>':'<span class="small">\u201cNot sure\u201d is a fine answer. Every question needs one.<\/span>')+
   '<\/div><\/div><\/div>';
}

/* ---------- HubSpot ---------- */
function cookie(n){ const m=document.cookie.match(new RegExp("(?:^|; )"+n+"=([^;]*)")); return m?decodeURIComponent(m[1]):""; }
async function sendToHubSpot(sub){
  const hs=CONFIG.hubspot, F=hs.fields, r=scoreAll(sub.ans), d=sub.d, w=whole(r.headline), wk=order(r)[0];
  if(!hs.formGuid){ console.info("[DEX Self-Assessment] Preview mode: no HubSpot form ID set, nothing sent."); return; }
  const parts=d.name.trim().split(/\s+/), add=[];
  const put=(k,v)=>{ if(k&&v!==undefined&&v!==null&&v!=="") add.push({name:k,value:String(v)}); };
  put(F.email,d.email.trim()); put(F.firstname,parts[0]); put(F.lastname,parts.slice(1).join(" "));
  put(F.company,d.company.trim()); put(F.jobtitle,d.role.trim()); put(F.band,d.band);
  put(F.industry,d.industry==="Other (please specify)"?"Other: "+d.industryOther.trim():d.industry);
  put(F.level,f1(r.headline)); put(F.levelName,LEVELS[w-1]); put(F.weakest,wk?wk.p+" ("+f1(wk.l)+")":"");
  put(F.median,f1(r.median));
  put(F.answers,Q.map((q,i)=>(i+1)+". "+PILLARS[Math.floor(i/3)]+": "+(sub.ans[i]===NS?"E (Not sure)":L[sub.ans[i]]+" ("+q[1][sub.ans[i]]+")")).join("\n"));
  put(F.notes,PILLARS.map((p,i)=>d["n"+i]&&d["n"+i].trim()?p+": "+d["n"+i].trim():"").filter(Boolean).join("\n\n"));
  put(F.notSure,r.ns); put(F.assessmentType,"Self Assessment");
  try{ const ns=nextStep(); put(F.nextStep,ns[0]+": "+ns[1]); }catch(_){}
  put(F.partner,new URLSearchParams(location.search).get("partner")||""); put(F.updates,d.updates?"true":"false");
  (F.pillars||[]).forEach((k,i)=>put(k,f1(r.pillars[i].level)));
  const body={fields:add,submittedAt:Date.now(),
    context:{hutk:cookie("hubspotutk")||undefined,pageUri:location.href,pageName:document.title},
    legalConsentOptions:{consent:{consentToProcess:true,
      text:"I have read the privacy notice. VX-One keeps my answers to prepare my results and, without my name, to build its reference data.",
      communications:hs.subscriptionTypeId?[{value:!!d.updates,subscriptionTypeId:+hs.subscriptionTypeId,text:"Send me occasional DEX insights from VX-One."}]:[]}}};
  const url=hs.endpoint.replace(/\/$/,"")+"/submissions/v3/integration/submit/"+hs.portalId+"/"+hs.formGuid;
  for(let attempt=0;attempt<2;attempt++){
    try{
      const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      if(res.ok){ track("dex_sa_hubspot_sent",{dex_level:w}); return; }
      console.warn("[DEX Self-Assessment] HubSpot rejected the submission:",res.status,await res.text());
      if(res.status<500){ track("dex_sa_hubspot_error",{dex_error:String(res.status)}); return; }
    }catch(e){ console.warn("[DEX Self-Assessment] HubSpot submission failed:",e); }
    await new Promise(ok=>setTimeout(ok,1500));
  }
  track("dex_sa_hubspot_error",{dex_error:"network"});
}

/* ---------- render and events ---------- */
let started=false;
const $=id=>ROOT?ROOT.getElementById(id):null;
function render(){ const v=$("vxsa-view"); if(v){ v.innerHTML=vForm(); paintIncl(); } }
function paintIncl(){ ROOT.querySelectorAll('input[type=radio][data-q]').forEach(r=>{ const a=S.ans[+r.dataset.q], v=r.dataset.v; r.closest('.opt').classList.toggle('in', v!=="NS" && a!==null && a!==undefined && a!==NS && +v<a); }); }
function rerenderKeep(id){ const sy=window.scrollY; render(); const n=$(id); if(n){ n.focus({preventScroll:true}); if(n.setSelectionRange&&n.value!==undefined&&n.type!=="email") try{n.setSelectionRange(n.value.length,n.value.length);}catch(_){} } window.scrollTo(0,sy); }
function toTop(){ const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; ROOT.host.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"}); }

function mount(){
  const host=document.getElementById(CONFIG.mountId);
  if(!host){ console.warn("[DEX Self-Assessment] No element with id \""+CONFIG.mountId+"\" on this page."); return; }
  if(host.shadowRoot) return;
  ROOT=host.attachShadow({mode:"open"});
  ROOT.innerHTML='<style>'+CSS+'<\/style><div class="vxsa"><div class="wrap"><section id="vxsa-view" aria-label="DEX Self-Assessment"><\/section><\/div><\/div>';
  ROOT.addEventListener("input",e=>{
    const t=e.target; if(!t.dataset||!t.dataset.d) return;
    S.d[t.dataset.d]=t.type==="checkbox"?t.checked:t.value;
    if(t.dataset.d==="industry"||(S.tried&&t.tagName!=="TEXTAREA")) rerenderKeep(t.id);
  });
  ROOT.addEventListener("change",e=>{
    const t=e.target; if(!t.dataset||t.dataset.q===undefined) return;
    const i=+t.dataset.q; S.ans[i]=t.dataset.v==="NS"?NS:+t.dataset.v;
    if(!started){ started=true; track("dex_sa_start"); }
    track("dex_sa_question_answered",{dex_question:i+1,dex_area:PILLARS[Math.floor(i/3)]});
    rerenderKeep(t.id);
  });
  ROOT.addEventListener("click",e=>{
    const t=e.target.closest("button"); if(!t) return;
    if(t.id==="submit"){
      S.tried=true; const er=errors();
      if(Object.keys(er).length){ render(); const f=ROOT.querySelector(".bad input,.bad select,.q.bad input"); if(f) f.focus(); track("dex_sa_validation_error",{dex_missing:Object.keys(er).length}); return; }
      S.sub={d:{...S.d},ans:S.ans.slice(),at:now()};
      const r=scoreAll(S.sub.ans), wk=order(r)[0];
      track("dex_sa_submitted");
      track("dex_sa_result_shown",{dex_level:r.headline,dex_level_name:LEVELS[whole(r.headline)-1],dex_weakest:wk?wk.p:""});
      render(); toTop(); sendToHubSpot(S.sub);
      return;
    }
    if(t.id==="edit"){ const keep={d:S.sub.d,ans:S.sub.ans}; S=blank(); S.d=keep.d; S.ans=keep.ans; render(); toTop(); track("dex_sa_change_answers"); }
  });
  render();
  track("dex_sa_loaded");
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mount); else mount();
})();
