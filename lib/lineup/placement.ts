import type { MatchPlayer, TacticalBoardPosition } from "@/types/database";

export type LineupFootprint = { width: number; height: number; gapX: number; gapY: number };

/** Percent coordinates; reserve the complete portrait + caption, not just its centre. */
export function clearLineupPosition(position: {x:number;y:number}, others: TacticalBoardPosition[], size: LineupFootprint) {
  const minX=size.width/2+1, maxX=100-minX, minY=size.height/2+1, maxY=100-minY;
  const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
  const desired={x:clamp(position.x,minX,maxX),y:clamp(position.y,minY,maxY)};
  const free=(p:{x:number;y:number})=>!others.some(o=>Math.abs(p.x-o.x)<size.width+size.gapX && Math.abs(p.y-o.y)<size.height+size.gapY);
  if(free(desired))return desired;
  // Search all valid placements, then choose the closest one to the requested point.
  let best: {x:number;y:number}|undefined, distance=Infinity;
  for(let y=minY;y<=maxY;y+=1)for(let x=minX;x<=maxX;x+=1){
    const p={x,y};if(!free(p))continue;
    const d=((x-desired.x)/size.width)**2+((y-desired.y)/size.height)**2;
    if(d<distance){best=p;distance=d;}
  }
  return best||desired;
}

export function separateLineupLayout(layout:TacticalBoardPosition[],size:LineupFootprint){
  const result:TacticalBoardPosition[]=[];
  for(const p of layout)result.push({...p,...clearLineupPosition(p,result,size)});
  return result;
}

export const FORMATION_4231_LAYOUT = [
  { x: 50, y: 90 },
  { x: 18, y: 72 }, { x: 39, y: 75 }, { x: 61, y: 75 }, { x: 82, y: 72 },
  { x: 38, y: 57 }, { x: 62, y: 57 }, { x: 50, y: 41 },
  { x: 18, y: 29 }, { x: 50, y: 17 }, { x: 82, y: 29 },
];

const slotsFor = (position: string) => position === "GK" ? FORMATION_4231_LAYOUT.slice(0, 1)
  : position === "DF" ? FORMATION_4231_LAYOUT.slice(1, 5)
  : position === "MF" ? FORMATION_4231_LAYOUT.slice(5, 8)
  : FORMATION_4231_LAYOUT.slice(8);

/** Keep hand-placed players still; allocate only newly selected players to free space. */
export function reconcileLineupLayout(
  current: TacticalBoardPosition[], selectedIds: string[], players: MatchPlayer[],
): TacticalBoardPosition[] {
  const layout: TacticalBoardPosition[] = [];
  for (const item of current) {
    if (!selectedIds.includes(item.player_id) || layout.some(p => p.player_id === item.player_id)) continue;
    // Repair exact stacked coordinates produced by the previous allocator.
    if (layout.some(p => p.x === item.x && p.y === item.y)) continue;
    layout.push({ ...item });
  }
  const free = (slot: { x: number; y: number }) => !layout.some(item => Math.abs(item.x - slot.x) < 12 && Math.abs(item.y - slot.y) < 10);
  for (const id of selectedIds) {
    if (layout.some(item => item.player_id === id)) continue;
    const preferred = slotsFor(players.find(player => player.id === id)?.position || "FW");
    let position = [...preferred, ...FORMATION_4231_LAYOUT].find(free);
    // Custom dragging may occupy the formation slots; look across the whole pitch.
    if (!position) {
      position = Array.from({ length: 35 }, (_, i) => ({ x: 12 + (i % 5) * 19, y: 12 + Math.floor(i / 5) * 12 })).find(free);
    }
    layout.push({ player_id: id, ...(position || { x: 50, y: 50 }) });
  }
  return layout;
}
