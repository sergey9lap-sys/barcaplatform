import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'dev','--hostname','127.0.0.1','--port',process.env.PORT||'3010'],{stdio:'inherit',env:{...process.env,TELEGRAM_MINI_APP:'1',TELEGRAM_LOCAL_DEMO:'1',NEXT_DIST_DIR:'.next-telegram',TELEGRAM_TSCONFIG:'tsconfig.telegram.json'}});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
child.on('exit',code=>process.exit(code||0));
