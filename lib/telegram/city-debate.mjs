const questions=[
 ['Кого ждёшь справа в старте?','kounde','brian-farinas'],
 ['Кто начнёт матч в центре?','gavi','de-jong'],
 ['Кого ждёшь под нападающим?','fermin','olmo'],
 ['Кто сыграет слева в защите?','balde','gerard-martin'],
 ['Кто получит шанс в атаке?','gordon','adeyemi']
]
export function debate(game){
 const choices=questions.filter(([,a,b])=>!game.pool?.length||game.pool.includes(a)&&game.pool.includes(b))
 return choices[[...game.id].reduce((n,c)=>n+c.charCodeAt(0),0)%choices.length]||null
}
