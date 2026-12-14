// Explicit, user-triggered delivery only to the current verified Telegram identity.
export async function sendCard(cards,id,token,{botToken=process.env.BOT_TOKEN,transport=fetch}={}){
 if(!/^[1-9][0-9]{0,15}$/.test(id)||!botToken)throw Error('Откройте приложение через Telegram');
 const card=cards.claimSend(id,token);if(card.alreadySent)return {sent:true,alreadySent:true};
 try{
  const form=new FormData();form.set('chat_id',id);form.set('document',new Blob([card.bytes],{type:card.mime||'image/png'}),card.filename);form.set('caption','Ваша карточка · 1899 Barcelona Vision');form.set('disable_notification','true');
  const response=await transport(`https://api.telegram.org/bot${botToken}/sendDocument`,{method:'POST',body:form,signal:AbortSignal.timeout(12000)});let result;try{result=await response.json();}catch{throw Error('unknown');}
  if(!result.ok){cards.finishSend(card.hash,'failed');return {sent:false,message:result.error_code===403?'Откройте личный чат с ботом и нажмите «Старт», затем повторите.':'Telegram не принял файл. Попробуйте позже.'};}
  cards.finishSend(card.hash,'sent',result.result?.message_id||null);return {sent:true};
 }catch{cards.finishSend(card.hash,'unknown');return {sent:false,message:'Не удалось подтвердить доставку. Проверьте личный чат с ботом: файл мог уже прийти. Автоматически повторять отправку не будем.'};}
}
