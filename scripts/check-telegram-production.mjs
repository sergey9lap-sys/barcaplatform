import {resolve,relative,isAbsolute} from 'node:path';
import {accessSync,constants} from 'node:fs';
const errors=[];
if(Number(process.versions.node.split('.')[0])<24)errors.push('Node.js 24+ required');
if(process.env.TELEGRAM_MINI_APP!=='1')errors.push('TELEGRAM_MINI_APP=1 required');
if(process.env.TELEGRAM_LOCAL_DEMO==='1')errors.push('Local demo must be disabled');
if(!/^\d+:[A-Za-z0-9_-]{20,}$/.test(process.env.BOT_TOKEN||''))errors.push('Private BOT_TOKEN required');
if(!/^[1-9]\d{0,15}$/.test(process.env.OWNER_TELEGRAM_ID||''))errors.push('Single OWNER_TELEGRAM_ID required');
if(process.env.APP_BASE_PATH&&!/^\/[a-z0-9-]+$/.test(process.env.APP_BASE_PATH))errors.push('APP_BASE_PATH must be empty or a single lowercase path');
try{const u=new URL(process.env.MINI_APP_URL);if(u.protocol!=='https:'||u.pathname.replace(/\/$/,'')!==(process.env.APP_BASE_PATH||'')||u.username||u.password||u.search||u.hash||u.hostname==='YOUR-DOMAIN')throw Error();}catch{errors.push('Real HTTPS MINI_APP_URL matching APP_BASE_PATH required');}
if(Buffer.from(process.env.BACKUP_KEY||'','base64').length!==32)errors.push('32-byte base64 BACKUP_KEY required');
for(const key of ['BOT_DATA_DIR','BOT_BACKUP_DIR']){const path=process.env[key];if(!path||!isAbsolute(path))errors.push(`${key} must be an absolute private persistent directory`);else{const r=relative(resolve('public'),path);if(!r||(!r.startsWith('..')&&!isAbsolute(r)))errors.push(`${key} cannot be public`);try{accessSync(path,constants.W_OK);}catch{errors.push(`${key} must exist and be writable by the service user`);}}}
if(errors.length){console.error('Production configuration blocked:\n'+errors.map(e=>' - '+e).join('\n'));process.exitCode=1;}else console.log('Production environment checks passed (no secrets printed)');
