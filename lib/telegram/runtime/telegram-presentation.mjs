import {readFileSync} from 'node:fs';
const cats=JSON.parse(readFileSync(new URL('./cat-emojis.json',import.meta.url),'utf8')).icons;
export const icons={
 ball:{id:'6042069608721027027',emoji:'⚽️'},clock:{id:'5983150113483134607',emoji:'⏰️'},team:{id:'6032609071373226027',emoji:'👥'},star:{id:'6034923938486684992',emoji:'⭐️'},chart:{id:'5935913431801532272',emoji:'📈'},check:{id:'5774022692642492953',emoji:'✅'},save:{id:'6032745346390560408',emoji:'⬇️'},gift:{id:'6032644646587338669',emoji:'🎁'},bell:{id:'6039486778597970865',emoji:'🔔'},search:{id:'6032850693348399258',emoji:'🔎'},...cats
};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function buttonIcon(text){
 if(/напомин|уведомлен/i.test(text))return 'bell';
 if(/скачать|карточк|сохранить/i.test(text))return 'save';
 if(/состав|мои 11/i.test(text))return 'team';
 if(/оцен|рейтинг/i.test(text))return 'star';
 if(/награ|баланс|задани/i.test(text))return 'gift';
 if(/форма игроков|статист/i.test(text))return 'chart';
 if(/прогноз|матч/i.test(text))return 'ball';
 if(/академ|клуб|досье|трансфер/i.test(text))return 'search';
 if(/Barcelona Vision|Открыть платформу/i.test(text))return 'hello';
 return null;
}
// Presentation only: no requests, no storage, no change to callbacks or saved choices.
export function presentTelegram(method,input,{premium=false}={}){
 if(!['sendMessage','sendWidget','editMessageText','editMessageCaption'].includes(method))return input;
 const d={...input};
 if(input.reply_markup?.inline_keyboard)d.reply_markup={...input.reply_markup,inline_keyboard:input.reply_markup.inline_keyboard.map(row=>row.map(b=>{const key=buttonIcon(b.text||'');return key&&premium?{...b,icon_custom_emoji_id:icons[key].id}:{...b};}))};
 const field=typeof d.text==='string'?'text':typeof d.caption==='string'?'caption':null;
 if(!field||!premium||d.entities||d.caption_entities||d.parse_mode&&d.parse_mode!=='HTML')return d;
 const original=d[field];let text=d.parse_mode==='HTML'?original:escape(original),used=0;
 const tag=k=>`<tg-emoji emoji-id="${icons[k].id}">${icons[k].emoji}</tg-emoji>`;
 if(/^Привет! Это бот/.test(original)){text=tag('hello')+' '+text;used++;}
 else if(/матч уже скоро/.test(original)){text=tag('clock')+' '+text;used++;}
 else if(/оценки игроков открыты|^Оценки и ваш итог/.test(original)){text=tag('star')+' '+text;used++;}
 else if(/^Ваш матч/.test(original)){text=tag('think')+' '+text;used++;}
 else if(/^Клуб ·/.test(original)){text=tag('search')+' '+text;used++;}
 const swaps=[['📊','chart'],['⚽','ball'],['⭐','star'],['🔎','search'],['🎁','gift'],['✅','check'],['🔔','bell']];
 for(const [char,key] of swaps){if(used>=2)break;if(text.includes(char)&&!text.includes(`emoji-id="${icons[key].id}"`)){text=text.replace(char,tag(key));used++;}}
 if(used){d[field]=text;d.parse_mode='HTML';}
 return d;
}
export function customEmojiRejected(error){return error.code===400&&/CUSTOM[ _]EMOJI|PREMIUM|ICON_CUSTOM_EMOJI/i.test(error.message||'');}
