// All monetary values are millions of euros. This is an editable game scenario,
// not a determination of LaLiga registration capacity or actual club accounts.
export const defaultPlan=()=>({title:'Зимнее усиление',mode:'simple',cash:30,headroom:4,reinvestment:1,saleProfitRate:1,task:'defence',deals:[]});
export function calculatePlan(plan){
 let cash=Number(plan.cash),room=Number(plan.headroom),profit=0,annual=0;
 const rows=plan.deals.map(d=>{
  const signing=d.signing||0;
  const amort=((d.type==='renew'?(d.bookValue||0):d.fee)+d.agent+signing)/Math.min(d.years,5),cost=amort+d.salary+d.bonus+d.employer;
  const gain=d.fee-d.agent-d.bookValue,saving=d.salary+d.oldAmort+d.bonus+d.employer;
  const previous=(d.oldSalary||0)+d.oldAmort+(d.oldBonus||0)+(d.oldEmployer||0);
  const cashDelta=d.type==='sell'?d.fee-d.agent:-(d.type==='renew'?0:d.fee)-d.agent-signing;
  const roomDelta=d.type==='sell'?saving*plan.reinvestment+Math.min(0,gain)+Math.max(0,gain)*plan.saleProfitRate:d.type==='renew'?previous-cost:-cost;
  cash+=cashDelta;room+=roomDelta;profit+=d.type==='sell'?gain:0;annual+=d.type==='sell'?-saving:d.type==='renew'?cost-previous:cost;
  return {...d,amort,cost,gain,saving,cashDelta,roomDelta,cashAfter:cash,roomAfter:room};
 });
 const valid=cash>=-0.000001&&room>=-0.000001;
 const defence=rows.some(d=>d.type==='buy'&&d.position==='DF'&&!d.winterBlocked);
 const blocked=rows.some(d=>d.type==='buy'&&d.winterBlocked);
 return {cash,room,profit,annual,rows,valid,taskPassed:valid&&defence&&!blocked,blocked};
}
