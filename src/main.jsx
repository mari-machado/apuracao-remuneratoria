import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Home, Calculator, FileText, Users, Settings, CircleHelp, LogOut, Plus, CalendarDays, Coins, ChartNoAxesColumn, Pencil, Trash2, Download, Save, ChevronRight, X, Check, AlertTriangle, Printer, Menu, ArrowUpRight, Sparkles } from 'lucide-react';
import { buildWorkbook } from './workbook.js';
import './style.css';

const money = n => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(n)||0);
const parseDate = s => {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return new Date(NaN);
 const [y,m,d]=s.split('-').map(Number); const date=new Date(y,m-1,d,12);
 return date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d?date:new Date(NaN);
};
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayDiff = (a,b) => {
 const start=parseDate(a),end=parseDate(b);
 return Number.isNaN(start.getTime())||Number.isNaN(end.getTime())||end<start?0:Math.round((end-start)/86400000)+1;
};
const monthName = (s) => Number.isNaN(parseDate(s).getTime())?'Data inválida':new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(parseDate(s)).replace(' de ','/');
const dateBR = s => Number.isNaN(parseDate(s).getTime())?'—':new Intl.DateTimeFormat('pt-BR').format(parseDate(s));
const findDateConflict = (candidate,periods,excludeId) => periods.find(p=>p.id!==excludeId&&dayDiff(p.start,p.end)>0&&candidate.start<=p.end&&candidate.end>=p.start);
const parseCurrency = value => {
 const normalized=value.trim().replace(/^R\$\s*/i,'').replace(/\s/g,'');
 if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(normalized))return null;
 const amount=Number(normalized.replace(/\./g,'').replace(',','.'));
 return Number.isFinite(amount)?amount:null;
};
const initialPeriods = [
 {id:1,sheet:'FOPAG 1',start:'2026-01-30',end:'2026-01-30'},
 {id:2,sheet:'FOPAG 1',start:'2026-02-01',end:'2026-02-28'},
 {id:3,sheet:'FOPAG 2',start:'2026-03-01',end:'2026-03-15'}
];
function App(){
 const [active,setActive]=useState('Novo cálculo'); const [mobile,setMobile]=useState(false);
 const [server,setServer]=useState('Servidor(a) de demonstração'); const [registration,setRegistration]=useState('00000-0');
 const [respondsFor,setRespondsFor]=useState('Pessoa substituída de demonstração'); const [respondsForRegistration,setRespondsForRegistration]=useState('00000-1');
 const [origin,setOrigin]=useState('Cargo de origem (exemplo)'); const [acting,setActing]=useState('Cargo substituído (exemplo)');
 const [originValue,setOriginValue]=useState('1.500,00'); const [actingValue,setActingValue]=useState('2.500,00');
 const [periods,setPeriods]=useState(initialPeriods); const [showAdd,setShowAdd]=useState(false); const [saved,setSaved]=useState(false); const [loadError,setLoadError]=useState(''); const [periodError,setPeriodError]=useState('');
 const [newPeriod,setNewPeriod]=useState({sheet:'FOPAG 3',start:'2026-04-01',end:'2026-04-15'});
 const originNum=parseCurrency(originValue); const actingNum=parseCurrency(actingValue);
 const validAmounts=originNum!==null&&actingNum!==null;
 const parsedOrigin=originNum??0; const parsedActing=actingNum??0;
 const monthly=Math.max(0,parsedActing-parsedOrigin); const daily=monthly/30;
 useEffect(()=>{
   try {
     const raw=localStorage.getItem('folha-rj-calculo');
     if(!raw)return;
     const data=JSON.parse(raw);
     if(!data||typeof data.server!=='string'||typeof data.registration!=='string'||typeof data.origin!=='string'||typeof data.acting!=='string'||typeof data.originValue!=='string'||typeof data.actingValue!=='string'||!Array.isArray(data.periods)||!data.periods.every(p=>p&&Number.isInteger(p.id)&&typeof p.sheet==='string'&&typeof p.start==='string'&&typeof p.end==='string'))throw new Error('Formato de cálculo salvo inválido.');
     setServer(data.server);setRegistration(data.registration);if(typeof data.respondsFor==='string')setRespondsFor(data.respondsFor);if(typeof data.respondsForRegistration==='string')setRespondsForRegistration(data.respondsForRegistration);setOrigin(data.origin);setActing(data.acting);setOriginValue(data.originValue);setActingValue(data.actingValue);setPeriods(data.periods);
   } catch(error) {
     console.error('Não foi possível restaurar o cálculo salvo.',error);
     setLoadError('Não foi possível carregar o cálculo salvo. Confira os dados e salve novamente.');
   }
 },[]);
 const computed=useMemo(()=>{
   const sorted=[...periods].sort((a,b)=>a.start.localeCompare(b.start)||a.id-b.id); const occupied=new Set();
   return sorted.map(p=>{let days=0,overlap=0; const start=parseDate(p.start),end=parseDate(p.end);const calendarDays=dayDiff(p.start,p.end);for(let d=new Date(start);calendarDays&&d<=end;d.setDate(d.getDate()+1)){const key=iso(d);if(occupied.has(key))overlap++;else{occupied.add(key);days++;}}return {...p,calendarDays,days,overlap,total:days*daily,error:!p.sheet.trim()?'Informe o nome da folha.':calendarDays?'':'Informe um intervalo de datas válido.'};});
 },[periods,daily]);
 const totalDays=computed.reduce((a,p)=>a+p.days,0), total=computed.reduce((a,p)=>a+p.total,0);
 const grouped=useMemo(()=>{const map={}; for(const p of computed){if(!p.calendarDays)continue;let d=parseDate(p.start),end=parseDate(p.end); while(d<=end){const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; const next=new Date(d.getFullYear(),d.getMonth()+1,1,12); const segEnd=new Date(Math.min(end.getTime(),next.getTime()-86400000)); let count=0; for(let x=new Date(d);x<=segEnd;x.setDate(x.getDate()+1)){const day=iso(x); const before=computed.some(q=>q.id!==p.id && q.calendarDays&&q.start<=day && q.end>=day && (q.start<p.start || (q.start===p.start && q.id<p.id))); if(!before) count++;} map[key]=(map[key]||0)+count; d=new Date(segEnd); d.setDate(d.getDate()+1); }} return Object.entries(map).sort(([a],[b])=>a.localeCompare(b)).map(([key,days])=>({key,label:new Intl.DateTimeFormat('pt-BR',{month:'long'}).format(new Date(Number(key.slice(0,4)),Number(key.slice(5))-1,1)),days,total:days*daily}));},[computed,daily]);
 const hasInvalidPeriods=computed.some(p=>p.error);
 const hasOverlaps=computed.some(p=>p.overlap>0);
 const canSaveCalculation=validAmounts&&!hasInvalidPeriods&&!hasOverlaps;
 const addPeriod=()=>{if(!newPeriod.sheet.trim()||!dayDiff(newPeriod.start,newPeriod.end)){setPeriodError('Informe o nome da folha e um intervalo de datas válido.');return;}const conflict=findDateConflict(newPeriod,periods);if(conflict){const date=newPeriod.start>conflict.start?newPeriod.start:conflict.start;setPeriodError(`A data ${dateBR(date)} já está atribuída à ${conflict.sheet}. Remova a sobreposição para continuar.`);return;}setPeriods(v=>[...v,{...newPeriod,sheet:newPeriod.sheet.trim(),id:Math.max(0,...v.map(x=>x.id))+1}]);setPeriodError('');setShowAdd(false);};
 const updatePeriod=(id,field,value)=>{const current=periods.find(p=>p.id===id);if(!current)return;const candidate={...current,[field]:value};if(field==='sheet'){setPeriods(v=>v.map(p=>p.id===id?candidate:p));setPeriodError('');return;}if(!dayDiff(candidate.start,candidate.end)){setPeriodError('O intervalo precisa ter datas válidas e a data final não pode anteceder a inicial.');return;}const conflict=findDateConflict(candidate,periods,id);if(conflict){const date=candidate.start>conflict.start?candidate.start:conflict.start;setPeriodError(`A data ${dateBR(date)} já está atribuída à ${conflict.sheet}. Reduza primeiro o outro intervalo.`);return;}setPeriods(v=>v.map(p=>p.id===id?candidate:p));setPeriodError('');};
 const removePeriod=id=>setPeriods(v=>v.filter(p=>p.id!==id));
 const saveCalculation=()=>{if(!canSaveCalculation)return;try{localStorage.setItem('folha-rj-calculo',JSON.stringify({server,registration,respondsFor,respondsForRegistration,origin,acting,originValue,actingValue,periods,updatedAt:new Date().toISOString()}));setLoadError('');setSaved(true);setTimeout(()=>setSaved(false),2600);}catch(error){console.error('Não foi possível salvar o cálculo.',error);setSaved(false);setLoadError('Não foi possível salvar neste navegador. Verifique as permissões de armazenamento.');}};
 const exportWorkbook=()=>{
   if(!canSaveCalculation)return;
   const segments=[];
   computed.forEach(p=>{
     let start=parseDate(p.start),end=parseDate(p.end);
     while(start<=end){
       const nextMonth=new Date(start.getFullYear(),start.getMonth()+1,1,12);
       const segmentEnd=new Date(Math.min(end.getTime(),nextMonth.getTime()-86400000));
       const days=dayDiff(iso(start),iso(segmentEnd));
       segments.push({sheet:p.sheet,key:`${start.getFullYear()}-${String(start.getMonth()+1).padStart(2,'0')}`,start:iso(start),end:iso(segmentEnd),days});
       start=new Date(segmentEnd);start.setDate(start.getDate()+1);
     }
   });
   const aggregateBy=(keyOf,labelOf=keyOf)=>{
     const map=new Map();
     segments.forEach(segment=>{
       const key=keyOf(segment);
       const current=map.get(key)??{label:labelOf(segment),days:0};
       current.days+=segment.days;
       map.set(key,current);
     });
     return [...map.values()];
   };
   const payrollTotals=aggregateBy(segment=>segment.sheet,segment=>segment.sheet);
   const competencyTotals=aggregateBy(
     segment=>segment.key,
     segment=>new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(parseDate(`${segment.key}-01`)).replace(' de ','/')
   );
   const generatedAt=new Date();
   try {
     const file=buildWorkbook({server,registration,respondsFor,respondsForRegistration,origin,acting,originValue:parsedOrigin,actingValue:parsedActing,monthlyDifference:monthly,details:segments,payrollTotals,competencyTotals,totalDays,total},generatedAt);
     const blob=new Blob([file],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
     const url=URL.createObjectURL(blob);
     const link=document.createElement('a');
     const person=server.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'servidor';
     const pad=value=>String(value).padStart(2,'0');
     const timestamp=`${generatedAt.getFullYear()}${pad(generatedAt.getMonth()+1)}${pad(generatedAt.getDate())}-${pad(generatedAt.getHours())}${pad(generatedAt.getMinutes())}${pad(generatedAt.getSeconds())}`;
     link.href=url;link.download=`demonstrativo-folha-rj-${person}-${timestamp}.xlsx`;link.click();
     setTimeout(()=>URL.revokeObjectURL(url),1000);
     setLoadError('');
   } catch(error) {
     console.error('Não foi possível gerar a planilha Excel.',error);
     setLoadError('Não foi possível gerar a planilha Excel. Tente novamente.');
   }
 };
 const nav=[['Novo cálculo',Calculator]];
 return <div className="app-shell">
  <aside className={`sidebar ${mobile?'open':''}`}><div className="brand"><div className="brand-name">Sistema de cálculo</div></div><div className="nav-label">MENU PRINCIPAL</div><nav>{nav.map(([label,Icon])=><button key={label} className={`nav-item ${active===label?'selected':''}`} onClick={()=>{setActive(label);setMobile(false)}}><Icon size={18}/><span>{label}</span>{label==='Novo cálculo'&&<span className="nav-dot"/>}</button>)}</nav></aside>
  <main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(!mobile)}><Menu/></button><div className="breadcrumbs"><Home size={15}/><ChevronRight size={14}/><span>Folha de pagamento</span><ChevronRight size={14}/><b>{active}</b></div><div className="top-actions"></div></header>
  <div className="content"><div className="page-heading"><div><h1>Apuração de <em>diferença remuneratória</em></h1><p>Calcule e visualize a diferença entre o cargo de substituição e o cargo de origem.</p></div><div className="heading-actions"><button className="btn secondary" onClick={()=>window.print()}><Printer size={16}/> Imprimir</button><button className="btn primary" onClick={()=>{setPeriodError('');setShowAdd(true);}}><Plus size={16}/> Novo período</button></div></div>
  {loadError&&<div className="form-error" role="alert">{loadError}</div>}
  <section className="metrics"><div className="metric metric-feature"><div className="metric-icon"><Coins size={21}/></div><div><span>Total estimado a receber</span><strong>{money(total)}</strong><small><ArrowUpRight size={13}/> {totalDays} dias considerados</small></div><div className="metric-orb"/></div><div className="metric"><div className="metric-icon lilac"><CalendarDays size={20}/></div><div><span>Diferença mensal</span><strong>{money(monthly)}</strong><small>Valor do mês completo</small></div></div><div className="metric"><div className="metric-icon mint"><Calculator size={20}/></div><div><span>Diferença por dia</span><strong>{money(daily)}</strong><small>Divisor de 30 dias</small></div></div><div className="metric"><div className="metric-icon pale"><ChartNoAxesColumn size={20}/></div><div><span>Competências</span><strong>{grouped.length}</strong><small>Meses alcançados</small></div></div></section>
  <section className="panel person-panel"><div className="section-title"><span className="accent"/><div><h2>Dados da substituição</h2><p>Identificação funcional e valores dos cargos envolvidos</p></div><span className="edit-hint"><Pencil size={13}/> Campos editáveis</span></div><div className="person-grid">
   <label className="field"><span>Servidor(a)</span><input aria-label="Servidor(a)" value={server} onChange={e=>setServer(e.target.value)}/></label>
   <label className="field registration"><span>Matrícula</span><input aria-label="Matrícula do servidor" value={registration} onChange={e=>setRegistration(e.target.value)}/></label>
   <label className="field"><span>Responde por</span><input aria-label="Servidor por quem responde" value={respondsFor} onChange={e=>setRespondsFor(e.target.value)}/></label>
   <label className="field registration"><span>Matrícula</span><input aria-label="Matrícula de quem responde" value={respondsForRegistration} onChange={e=>setRespondsForRegistration(e.target.value)}/></label>
   <label className="field"><span>Cargo de origem</span><input aria-label="Cargo de origem" value={origin} onChange={e=>setOrigin(e.target.value)}/><small>Valor mensal recebido</small><div className="currency-input"><b>R$</b><input aria-label="Valor mensal do cargo de origem" aria-invalid={originNum===null} inputMode="decimal" value={originValue} onChange={e=>setOriginValue(e.target.value)}/></div>{originNum===null&&<small className="field-error">Informe um valor válido, ex.: 1.234,56.</small>}</label>
   <label className="field"><span>Cargo pelo qual responde</span><input aria-label="Cargo pelo qual responde" value={acting} onChange={e=>setActing(e.target.value)}/><small>Valor mensal do cargo</small><div className="currency-input"><b>R$</b><input aria-label="Valor mensal do cargo substituído" aria-invalid={actingNum===null} inputMode="decimal" value={actingValue} onChange={e=>setActingValue(e.target.value)}/></div>{actingNum===null&&<small className="field-error">Informe um valor válido, ex.: 1.234,56.</small>}</label>
   <div className="difference-box"><span>Diferença mensal considerada</span><div className="equation">{money(parsedActing)} − {money(parsedOrigin)}</div><strong>{money(monthly)}</strong></div>
  </div></section>
  <div className="workspace"><div className="left-column"><section className="panel periods-panel"><div className="panel-heading"><div className="section-title"><span className="accent"/><div><h2>Períodos por folha</h2><p>Adicione intervalos, divida competências e vincule diferentes folhas</p></div></div><button className="btn primary small-btn" onClick={()=>{setPeriodError('');setShowAdd(true);}}><Plus size={15}/> Adicionar período</button></div>{(periodError||hasOverlaps)&&<div className="form-error" role="alert">{periodError||'Há datas repetidas entre folhas. Ajuste os intervalos para salvar ou exportar.'}</div>}<div className="table-wrap"><table><thead><tr><th>Competência</th><th>FOPAG</th><th>Período de substituição</th><th>Dias</th><th>Diferença diária</th><th>Total da diferença</th><th></th></tr></thead><tbody>{computed.map(p=><tr key={p.id}><td><b>{monthName(p.start)}</b></td><td><input className="sheet-input" aria-label={`FOPAG da ${p.sheet||'folha'}`} value={p.sheet} onChange={e=>updatePeriod(p.id,'sheet',e.target.value)}/></td><td><div className="date-range"><input aria-label={`Data inicial da ${p.sheet}`} type="date" value={p.start} onChange={e=>updatePeriod(p.id,'start',e.target.value)}/><span>até</span><input aria-label={`Data final da ${p.sheet}`} type="date" value={p.end} onChange={e=>updatePeriod(p.id,'end',e.target.value)}/></div>{p.error&&<small className="field-error">{p.error}</small>}</td><td><span className="days-pill">{p.days}<small> dias</small></span>{p.overlap>0&&<span className="overlap" title={`${p.overlap} dia(s) coincidente(s)`}><AlertTriangle size={12}/>{p.overlap}</span>}</td><td>{money(daily)}</td><td className="amount">{money(p.total)}</td><td><button className="icon-btn danger" title="Excluir período" onClick={()=>removePeriod(p.id)}><Trash2 size={15}/></button></td></tr>)}</tbody><tfoot><tr><td colSpan="3">Total consolidado</td><td>{totalDays} dias</td><td>—</td><td className="grand-total">{money(total)}</td><td/></tr></tfoot></table></div><div className="table-foot"><span><span className="legend-dot"/> Dias repetidos são bloqueados; cada data entra em uma única folha.</span><button className="text-btn" onClick={()=>{setPeriodError('');setShowAdd(true);}}><Plus size={14}/> Adicionar outra folha</button></div></section>
  <section className="panel chart-panel"><div className="chart-header"><div><h2>Resumo por competência</h2><p>Distribuição da diferença remuneratória ao longo dos meses</p></div><span className="chart-badge">{grouped.length} competências</span></div><div className="chart-body"><div className="bars">{grouped.map(g=><div className="bar-row" key={g.key}><span>{g.label}</span><div className="bar-track"><div className="bar" style={{width:`${Math.max(2,total?g.total/Math.max(...grouped.map(x=>x.total),1)*100:0)}%`}}/></div><b>{money(g.total)}</b></div>)}</div><div className="chart-total"><span>Total acumulado</span><strong>{money(total)}</strong><small>{totalDays} dias de substituição</small></div></div></section></div>
  <aside className="panel calc-panel"><div className="section-title"><span className="accent"/><div><h2>Memória de cálculo</h2><p>Entenda como o valor é apurado</p></div></div><div className="steps"><div className="step"><span>01</span><div><b>Diferença mensal</b><p>{money(parsedActing)} − {money(parsedOrigin)} = <strong>{money(monthly)}</strong></p></div></div><div className="step"><span>02</span><div><b>Valor diário do cargo de direção</b><p>{money(parsedActing)} ÷ 30 = {money(parsedActing/30)}</p></div></div><div className="step"><span>03</span><div><b>Valor diário já recebido</b><p>{money(parsedOrigin)} ÷ 30 = {money(parsedOrigin/30)}</p></div></div><div className="step"><span>04</span><div><b>Diferença diária</b><p><strong>{money(daily)}</strong></p></div></div><div className="step"><span>05</span><div><b>Total por período</b><p>Diferença diária × dias considerados, sem duplicar datas.</p></div></div></div>  <div className="info-box"><div className="info-icon">i</div><div><b>Períodos sem datas repetidas</b><p>Divida um intervalo entre diferentes folhas e ajuste as datas ou a identificação da FOPAG. O sistema bloqueia datas já atribuídas a outra folha.</p></div></div><div className="calc-summary"><span>Valor estimado</span><strong>{money(total)}</strong><small>Simulação com divisor de 30 dias.</small></div></aside></div>
  <footer className="page-footer"><span> Demonstrativo de cálculo <i>•</i> Valores sujeitos à conferência da regra aplicável.</span><div><button className="btn secondary" disabled={!canSaveCalculation} onClick={exportWorkbook}><Download size={16}/> Exportar Excel (.xlsx)</button><button className="btn primary" disabled={!canSaveCalculation} onClick={saveCalculation}><Save size={16}/> {saved?'Cálculo salvo':'Salvar cálculo'}</button></div></footer>
  </div></main>
  {showAdd&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAdd(false)}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">NOVO LANÇAMENTO</span><h2>Adicionar período à folha</h2><p>Informe a folha e o intervalo da substituição.</p></div><button className="icon-btn" aria-label="Fechar" onClick={()=>setShowAdd(false)}><X/></button></div><div className="modal-fields"><label className="field"><span>Identificação da folha</span><input value={newPeriod.sheet} onChange={e=>{setNewPeriod({...newPeriod,sheet:e.target.value});setPeriodError('');}} placeholder="Ex.: Folha suplementar 2"/></label><label className="field"><span>Data inicial</span><input type="date" value={newPeriod.start} onChange={e=>{setNewPeriod({...newPeriod,start:e.target.value});setPeriodError('');}}/></label><label className="field"><span>Data final</span><input type="date" value={newPeriod.end} min={newPeriod.start} onChange={e=>{setNewPeriod({...newPeriod,end:e.target.value});setPeriodError('');}}/></label>{periodError&&<small className="field-error" role="alert">{periodError}</small>}<div className="preview-days"><CalendarDays size={17}/><span>Dias corridos no intervalo</span><b>{dayDiff(newPeriod.start,newPeriod.end)}</b></div></div><div className="modal-actions"><button className="btn secondary" onClick={()=>setShowAdd(false)}>Cancelar</button><button className="btn primary" onClick={addPeriod}><Plus size={16}/> Adicionar período</button></div></div></div>}
  {saved&&<div className="toast"><Check size={17}/> Cálculo salvo neste navegador.</div>}
 </div>
}

createRoot(document.getElementById('root')).render(<App/>);
