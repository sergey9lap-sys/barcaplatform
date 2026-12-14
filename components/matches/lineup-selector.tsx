"use client";
import {showPng} from "../telegram/show-png";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Download, LayoutTemplate, Plus } from "lucide-react";

import { getPlayerAvatarPath } from "@/lib/assets";
import {assetPath} from '@/lib/asset-path';
import { MOCK_LINEUP_USER_ID, getStoredLineupPrediction, saveStoredLineupPrediction } from "@/lib/lineup/storage";
import { formatPlayerPosition } from "@/lib/players/format";
import { createSupabaseClient } from "@/lib/supabase/client";
import { ensureProfileExists } from "@/lib/supabase/ensure-profile";
import type { LineupPredictionRecord, Match, MatchPlayer, TacticalBoardPosition } from "@/types/database";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FORMATION_4231_LAYOUT, reconcileLineupLayout, clearLineupPosition, separateLineupLayout, type LineupFootprint } from "@/lib/lineup/placement";

const TACTICAL_FIELD_PATH = assetPath("/background/tactical-field-original.png");
type PositionFilter = "ALL" | "GK" | "DF" | "MF" | "FW";

// Secondary roles only affect the formation picker. Fantasy retains the registered position.
function fits(player:MatchPlayer,role:PositionFilter){
  if(role==="ALL"||player.position===role)return true;
  const name=player.player_name.toLowerCase().replaceAll("ё","е");
  if(role==="DF")return /фаринь?яс|де йонг|fariñas|fari[nñ]as|de jong/.test(name)&&player.position==="MF";
  if(role==="MF")return /эрик гарси|кристенсен|рафинь|eric garc|christensen|raphinha/.test(name);
  return false;
}
const fields=["ВР","ЛЗ","ЦЗ","ЦЗ","ПЗ","ЦП","ЦП","АП","ЛФ","ЦФ","ПФ"];
const roleAt=(i:number):PositionFilter=>i===0?"GK":i<5?"DF":i<8?"MF":"FW";
const POSITION_FILTERS: Array<{ id: Exclude<PositionFilter, "ALL">; label: string }> = [
  { id: "GK", label: "Вратари" },
  { id: "DF", label: "Защита" },
  { id: "MF", label: "Полузащита" },
  { id: "FW", label: "Атака" },
];

interface LineupSelectorProps {
  availability?: {id:string;status:string;note:string;source:string;checked:string}[];
  match: Match;
  players: MatchPlayer[];
  initialLineup?: LineupPredictionRecord | null;
  userId?: string | null;
  backendEnabled?: boolean;
  onDraft?: (ids:string[],layout:TacticalBoardPosition[])=>void;
  initialIsDraft?:boolean;
  onSave?: (ids: string[], layout: TacticalBoardPosition[]) => Promise<LineupPredictionRecord>;
  saveAllowed?: boolean;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function createFormation4231Layout(players: MatchPlayer[]): TacticalBoardPosition[] {
  const groups = {
    GK: players.filter((player) => player.position === "GK"),
    DF: players.filter((player) => player.position === "DF"),
    MF: players.filter((player) => player.position === "MF"),
    FW: players.filter((player) => player.position === "FW"),
  };
  const positionsByRole = {
    GK: [FORMATION_4231_LAYOUT[0]],
    DF: FORMATION_4231_LAYOUT.slice(1, 5),
    MF: FORMATION_4231_LAYOUT.slice(5, 8),
    FW: FORMATION_4231_LAYOUT.slice(8, 11),
  };
  const assigned = new Set<string>();
  const layout: TacticalBoardPosition[] = [];

  (Object.keys(groups) as Array<keyof typeof groups>).forEach((role) => {
    groups[role].slice(0, positionsByRole[role].length).forEach((player, index) => {
      const position = positionsByRole[role][index];
      assigned.add(player.id);
      layout.push({ player_id: player.id, x: position.x, y: position.y });
    });
  });

  const unusedPositions = FORMATION_4231_LAYOUT.filter(
    (position) => !layout.some((item) => item.x === position.x && item.y === position.y),
  );
  players
    .filter((player) => !assigned.has(player.id))
    .forEach((player, index) => {
      const position = unusedPositions[index] ?? { x: 50, y: 50 };
      layout.push({ player_id: player.id, x: position.x, y: position.y });
    });

  return layout;
}

function loadCanvasImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => { image.onload=null;image.onerror=null;reject(new Error("Изображение загружается слишком долго — попробуйте ещё раз")); },8000);
    image.onload = () => { clearTimeout(timer); resolve(image); };
    image.onerror = () => { clearTimeout(timer); reject(new Error("Не удалось загрузить изображение — попробуйте ещё раз")); };
    image.src = src;
  });
}

function drawImageCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const renderedWidth = image.naturalWidth * scale;
  const renderedHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - renderedWidth) / 2, (height - renderedHeight) / 2, renderedWidth, renderedHeight);
}

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const resolvedRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + resolvedRadius, y);
  context.arcTo(x + width, y, x + width, y + height, resolvedRadius);
  context.arcTo(x + width, y + height, x, y + height, resolvedRadius);
  context.arcTo(x, y + height, x, y, resolvedRadius);
  context.arcTo(x, y, x + width, y, resolvedRadius);
  context.closePath();
}

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function LineupSelector({
  match,
  players,
  initialLineup = null,
  userId = null,
  backendEnabled = false,
  onSave,
  onDraft,
  availability=[],
  initialIsDraft=false,
  saveAllowed = true,
}: LineupSelectorProps) {
  const pendingHydration=useRef<string|null>(null);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [playerLayout, setPlayerLayout] = useState<TacticalBoardPosition[]>([]);
  const [savedLineup, setSavedLineup] = useState<LineupPredictionRecord | null>(null);
  const [draggingPlayerId, setDraggingPlayerId] = useState<string | null>(null);
  const picker=useRef<HTMLDialogElement>(null);
  const [spot,setSpot]=useState(-1);
  const [swap,replacePlayer]=useState("");
  const [findPlayer, searchPlayer] = useState("");
  const [positionFilter, setPositionFilter] = useState<PositionFilter>("ALL");
  const [exportingImage, setExportingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const origin=useRef({x:0,y:0,moved:false});
  const dragOffset = useRef({x: 0, y: 0});
  const [movingPlayerId, setMovingPlayerId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const saveLock = useRef(false);
  const [footprint,setFootprint]=useState<LineupFootprint|null>(null);
  useEffect(()=>{
    const field=fieldRef.current;if(!field)return;
    const measure=()=>{
      const card=field.querySelector<HTMLElement>('.lineup-player');if(!card)return;
      const f=field.getBoundingClientRect(),c=card.getBoundingClientRect();
      if(f.width&&f.height)setFootprint(previous=>{
        const next={width:c.width/f.width*100,height:c.height/f.height*100,gapX:4/f.width*100,gapY:8/f.height*100};
        return previous&&JSON.stringify(previous)===JSON.stringify(next)?previous:next;
      });
    };
    measure();const observer=new ResizeObserver(measure);observer.observe(field);
    const card=field.querySelector('.lineup-player');if(card)observer.observe(card);
    return ()=>observer.disconnect();
  },[selectedPlayerIds.length]);
  useEffect(()=>{
    if(!footprint)return;
    setPlayerLayout(current=>{
      const next=separateLineupLayout(current,footprint);
      return JSON.stringify(next)===JSON.stringify(current)?current:next;
    });
  },[footprint,playerLayout]);

  function movePlayer(playerId:string,x:number,y:number){
    setPlayerLayout(current=>current.map(p=>p.player_id===playerId?{...p,...(footprint?clearLineupPosition({x,y},current.filter(o=>o.player_id!==playerId),footprint):{x,y})}:p));
  }

  const selectedCount = selectedPlayerIds.length;
  const isOpen = match.status === "upcoming" && Date.parse(match.kickoff_at) > Date.now();
  const canSave = isOpen && saveAllowed && selectedCount === 11;
  const requiresAuth = backendEnabled;
  const selectablePlayers = useMemo(() => players.filter((player) => player.position !== "COACH"), [players]);
  const visiblePlayers = useMemo(
    () => selectablePlayers.filter(player => fits(player,positionFilter) &&
      (!findPlayer.trim() || player.player_name.toLowerCase().replaceAll("ё","е").includes(findPlayer.trim().toLowerCase().replaceAll("ё","е")) || String(player.player_number)===findPlayer.trim().replace(/^№/,""))),
    [positionFilter, selectablePlayers, findPlayer],
  );

  useEffect(() => {
    if (backendEnabled) {
      if (!initialLineup) {
        return;
      }

      setSavedLineup(initialIsDraft?null:initialLineup);
      const layout=reconcileLineupLayout(initialLineup.player_layout ?? [], initialLineup.selected_player_ids, players);
      const signature=JSON.stringify([initialLineup.selected_player_ids,layout]);
      pendingHydration.current=JSON.stringify([selectedPlayerIds,playerLayout])===signature?null:signature;
      setSelectedPlayerIds(initialLineup.selected_player_ids);
      setPlayerLayout(layout);
      return;
    }

    const localLineup = getStoredLineupPrediction(match.id, MOCK_LINEUP_USER_ID);

    if (!localLineup) {
      return;
    }

    setSavedLineup(localLineup);
    setSelectedPlayerIds(localLineup.selected_player_ids);
    setPlayerLayout(reconcileLineupLayout(localLineup.player_layout ?? [], localLineup.selected_player_ids, players));
  }, [backendEnabled, initialLineup, match.id]);

  const initialSignature=JSON.stringify([initialLineup?.selected_player_ids||[],initialLineup?.player_layout||[]]);
  useEffect(()=>{if(!onDraft||!backendEnabled)return;const current=JSON.stringify([selectedPlayerIds,playerLayout]);if(pendingHydration.current!==null){if(current===pendingHydration.current)pendingHydration.current=null;return;}if(current!==initialSignature)onDraft(selectedPlayerIds,playerLayout);},[JSON.stringify(selectedPlayerIds),JSON.stringify(playerLayout)]);

  const selectedPlayers = useMemo(
    () => selectablePlayers.filter((player) => selectedPlayerIds.includes(player.id)),
    [selectablePlayers, selectedPlayerIds],
  );

  const savedPlayerNames = useMemo(() => {
    if (!savedLineup) {
      return [];
    }

    return selectablePlayers
      .filter((player) => savedLineup.selected_player_ids.includes(player.id))
      .map((player) => player.player_name);
  }, [selectablePlayers, savedLineup]);

  function ensureLayoutForSelection(nextSelected: string[]) {
    setPlayerLayout(current => reconcileLineupLayout(current, nextSelected, selectablePlayers));
  }

  // Preserve drag positions when replacing a player or filling an empty spot.
  const occupied=new Set<number>();
  const slots=new Map<string,number>();
  for(const p of playerLayout){
    let near=-1,best=Infinity;
    FORMATION_4231_LAYOUT.forEach((v,i)=>{
      const distance=Math.hypot(v.x-p.x,v.y-p.y);
      if(!occupied.has(i)&&distance<best){near=i;best=distance}
    });
    occupied.add(near);slots.set(p.player_id,near);
  }
  function openPicker(i:number,id=""){
    if(!isOpen)return;
    searchPlayer("");setPositionFilter(i<0?"ALL":roleAt(i));setSpot(i);replacePlayer(id);
    picker.current?.showModal();picker.current?.scrollTo(0,0)
  }
  function pick(id:string){
    if(!isOpen)return;
    setError(null);setSuccess(null);setMovingPlayerId(null);
    if(id===swap||(!swap&&spot<0))togglePlayer(id);
    else if(!selectedPlayerIds.includes(id)&&(!!swap||selectedCount<11)){
      setSelectedPlayerIds(ids=>swap?ids.map(p=>p===swap?id:p):[...ids,id]);
      setPlayerLayout(a=>swap?a.map(p=>p.player_id===swap?{...p,player_id:id}:p):[...a,{...FORMATION_4231_LAYOUT[spot],player_id:id}]);
    }
    picker.current?.close()
    if(selectedCount===10&&!swap&&!selectedPlayerIds.includes(id)){
      requestAnimationFrame(()=>fieldRef.current?.closest('.bv-lineup-editor')?.querySelector('.bv-save-lineup')?.scrollIntoView({block:'center',behavior:'instant'}))
    }
  }

  function togglePlayer(playerId: string) {
    setError(null);
    setSuccess(null);

    setSelectedPlayerIds((current) => {
      let nextSelected: string[];

      if (current.includes(playerId)) {
        nextSelected = current.filter((id) => id !== playerId);
      } else {
        if (current.length >= 11) {
          setError("Можно выбрать только 11 игроков.");
          return current;
        }

        nextSelected = [...current, playerId];
      }

      ensureLayoutForSelection(nextSelected);
      return nextSelected;
    });
  }

  function updatePlayerPosition(playerId: string, clientX: number, clientY: number) {
    const field = fieldRef.current;
    if (!field) {
      return;
    }

    const rect = field.getBoundingClientRect();
    const x = clamp(((clientX - rect.left) / rect.width) * 100 - dragOffset.current.x, 10, 90);
    const y = clamp(((clientY - rect.top) / rect.height) * 100 - dragOffset.current.y, 10, 92);

    movePlayer(playerId,x,y);
  }

  function applyFormation4231() {
    setError(null);
    setSuccess(null);

    if (selectedPlayers.length !== 11) {
      setError("Чтобы применить 4‑2‑3‑1, сначала выберите 11 игроков.");
      return;
    }

    setPlayerLayout(createFormation4231Layout(selectedPlayers));
    setSuccess("Схема 4‑2‑3‑1 применена. Любого игрока можно передвинуть вручную.");
  }

  async function handleExportImage() {
    setError(null);
    setSuccess(null);

    if (!selectedPlayers.length) {
      setError("Сначала добавьте игроков на поле.");
      return;
    }

    setExportingImage(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 900;
      canvas.height = 1500;
      const context = document.querySelector("[data-bv-export-style]")?(await Promise.race([import(/* webpackIgnore: true */assetPath("/telegram/export-themes.js?v=1")).catch(()=>null),new Promise<null>(r=>setTimeout(()=>r(null),3500))]))?.themedContext(canvas,undefined,{tactical:true})??canvas.getContext("2d"):canvas.getContext("2d");
      if (!context) {
        throw new Error("Не удалось подготовить изображение состава.");
      }

      const fieldImage = await loadCanvasImage(TACTICAL_FIELD_PATH);
      drawImageCover(context, fieldImage, canvas.width, canvas.height);

      const shade = context.createLinearGradient(0, 0, 0, canvas.height);
      shade.addColorStop(0, "rgba(3, 9, 26, 0.12)");
      shade.addColorStop(0.5, "rgba(4, 16, 34, 0.04)");
      shade.addColorStop(1, "rgba(35, 5, 22, 0.14)");
      context.fillStyle = shade;
      context.fillRect(0, 0, canvas.width, canvas.height);

      const playerImages = await Promise.all(
        selectedPlayers.map(async (player) => {
          const avatarPath = getPlayerAvatarPath(player.player_name);
          if (!avatarPath) {
            return { player, image: null };
          }

          try {
            return { player, image: await loadCanvasImage(avatarPath) };
          } catch {
            return { player, image: null };
          }
        }),
      );

      playerImages.forEach(({ player, image }) => {
        const position = playerLayout.find((item) => item.player_id === player.id);
        if (!position) {
          return;
        }

        const x = (position.x / 100) * canvas.width;
        const y = (position.y / 100) * canvas.height;
        const avatarRadius = 38;

        context.save();
        context.shadowColor = "rgba(1, 5, 18, 0.48)";
        context.shadowBlur = 22;
        context.shadowOffsetY = 10;
        context.beginPath();
        context.arc(x, y - 18, avatarRadius + 4, 0, Math.PI * 2);
        context.fillStyle = "rgba(249, 250, 255, 0.98)";
        context.fill();
        context.restore();

        context.save();
        context.beginPath();
        context.arc(x, y - 18, avatarRadius, 0, Math.PI * 2);
        context.clip();
        if (image) {
          const imageScale = Math.max((avatarRadius * 2) / image.naturalWidth, (avatarRadius * 2) / image.naturalHeight);
          const width = image.naturalWidth * imageScale;
          const height = image.naturalHeight * imageScale;
          context.drawImage(image, x - width / 2, y - 18 - avatarRadius, width, height);
        } else {
          context.fillStyle = "#183a84";
          context.fillRect(x - avatarRadius, y - 18 - avatarRadius, avatarRadius * 2, avatarRadius * 2);
          context.fillStyle = "#ffffff";
          context.font = '700 24px "Segoe UI", sans-serif';
          context.textAlign = "center";
          context.textBaseline = "middle";
          context.fillText(getInitials(player.player_name), x, y - 18);
        }
        context.restore();

        const labelWidth = 128;
        const labelHeight = 54;
        const labelX = x - labelWidth / 2;
        const labelY = y + 25;
        roundedRectPath(context, labelX, labelY, labelWidth, labelHeight, 16);
        context.fillStyle = "rgba(5, 13, 34, 0.9)";
        context.fill();
        context.strokeStyle = "rgba(255, 255, 255, 0.18)";
        context.lineWidth = 2;
        context.stroke();

        context.fillStyle = "#ffffff";
        context.font = '700 18px "Segoe UI", sans-serif';
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(player.player_name.split(" ").slice(-1)[0], x, labelY + 18, labelWidth - 14);
        context.fillStyle = "#f2c95f";
        context.font = '700 15px "Segoe UI", sans-serif';
        context.fillText(`№ ${player.player_number ?? "—"}`, x, labelY + 39);
      });

      context.fillStyle = "rgba(4, 10, 28, 0.9)";
      context.fillRect(0, 1444, 900, 56);
      context.fillStyle = "#e9e4f2";
      context.font = '600 15px "Segoe UI", sans-serif';
      context.textAlign = "left";
      context.fillText("1899 Barcelona Vision", 30, 1470);
      context.textAlign = "right";
      context.fillText("t.me/BarcelonaVision1899", 870, 1470);

      const blob = await new Promise<Blob>((resolve, reject) => {
        const timeout=setTimeout(()=>reject(new Error("Не удалось создать PNG за 10 секунд. Попробуйте ещё раз.")),10000);
        canvas.toBlob(result=>{clearTimeout(timeout);if(result)resolve(result);else reject(new Error("Не удалось создать PNG."));},"image/png");
      });
      
      const result=await showPng(blob,`barca-lineup-${match.id}-${Date.now()}.png`);
      setSuccess(result.preview?'Карточка готова. Выберите способ сохранения в открытом окне.':'Изображение состава подготовлено для скачивания в PNG.');
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "Не удалось скачать изображение состава.");
    } finally {
      setExportingImage(false);
    }
  }

  async function handleSave() {
    setError(null);
    setSuccess(null);

    if (!isOpen) {
      setError("Для завершённого матча состав уже нельзя изменить.");
      return;
    }

    if (requiresAuth && !userId) {
      setError("Чтобы сохранить состав, сначала войдите в аккаунт.");
      return;
    }

    if (selectedPlayerIds.length !== 11) {
      setError("Нужно выбрать ровно 11 игроков.");
      return;
    }

    if (onSave) {
      if(saveLock.current)return;
      saveLock.current=true;
      setSaving(true);
      try { setSavedLineup(await onSave([...selectedPlayerIds], structuredClone(playerLayout))); setSuccess("Состав и расстановка сохранены"); }
      catch (failure) { setError(failure instanceof Error ? failure.message : "Не удалось сохранить состав"); }
      finally { saveLock.current=false; setSaving(false); }
      return;
    }

    let stored: LineupPredictionRecord;

    if (backendEnabled) {
      const supabase = createSupabaseClient();
      if (!supabase || !userId) {
        setError("Сохранение сейчас недоступно. Попробуйте войти позже.");
        return;
      }

      const { error: profileError } = await ensureProfileExists(supabase);
      if (profileError) {
        setError(profileError.message ?? "Не удалось подготовить профиль для сохранения состава.");
        return;
      }

      const { data, error: saveError } = await supabase
        .from("lineup_predictions")
        .upsert(
          {
            user_id: userId,
            match_id: match.id,
            selected_player_ids: selectedPlayerIds,
            player_layout: playerLayout,
          },
          { onConflict: "user_id,match_id" },
        )
        .select()
        .single();

      if (saveError || !data) {
        setError(saveError?.message ?? "Не удалось сохранить состав.");
        return;
      }

      stored = {
        ...(data as LineupPredictionRecord),
        player_layout: Array.isArray(data.player_layout) ? (data.player_layout as TacticalBoardPosition[]) : [],
      };
    } else {
      stored = saveStoredLineupPrediction({
        matchId: match.id,
        selectedPlayerIds,
        playerLayout,
        userId: MOCK_LINEUP_USER_ID,
      });
    }

    setSavedLineup(stored);
    setSuccess(
      backendEnabled
        ? savedLineup
          ? "Состав и расстановка обновлены."
          : "Состав и расстановка сохранены."
        : savedLineup
          ? "Состав и расстановка обновлены локально."
          : "Состав и расстановка сохранены локально.",
    );
  }

  return (
    <Card className="bv-lineup-editor">
      <CardHeader className="sr-only">
        <CardTitle>Прогноз состава</CardTitle>
        <CardDescription>Нажмите на позицию, чтобы выбрать игрока. Коснитесь футболиста для замены или перетащите его.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {backendEnabled && !userId ? (
          <div className="rounded-2xl border border-primary/20 bg-primary/10 p-4 text-sm text-white">
            Чтобы сохранять состав, сначала <Link className="underline" href="/auth">войдите в аккаунт</Link>.
          </div>
        ) : null}

        {!isOpen ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground">
            Матч завершён. Состав и тактическая доска остаются видимыми, но изменить их уже нельзя.
          </div>
        ) : null}

        <div className="bv-pick-top"><b aria-live="polite">{selectedCount===11?'Состав готов':'Выберите позицию'} · {selectedCount}/11</b><button type="button" disabled={!isOpen} onClick={()=>openPicker(-1)}>Весь список</button></div>
        <dialog className="bv-picker" ref={picker} aria-label="Выбор футболиста" onClick={e=>{if(e.target===e.currentTarget)picker.current?.close()}}>
          <section><header><strong>{swap?"Замена":spot>=0?"Позиция · "+fields[spot]:"Игроки"} · {selectedCount}/11</strong><button type="button" onClick={()=>picker.current?.close()}>Закрыть</button></header>
          {swap&&<button type="button" className="bv-remove" onClick={()=>pick(swap)}>Убрать с поля · {players.find(p=>p.id===swap)?.player_name}</button>}
                  <div className="space-y-2">
          <div className="flex min-h-7 items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>Быстрый выбор по позициям</span>
            {positionFilter !== "ALL" ? (
              <button type="button" className="font-semibold text-[#f1c75b] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1c75b]" onClick={() => {setPositionFilter("ALL");searchPlayer("")}}>Показать всех</button>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Фильтр игроков по позиции">
            {POSITION_FILTERS.map((filter) => {
              const total = selectablePlayers.filter((player) => fits(player,filter.id)).length;
              const selected = selectedPlayers.filter((player) => fits(player,filter.id)).length;
              const active = positionFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPositionFilter(active ? "ALL" : filter.id)}
                  className={cn(
                    "flex min-h-12 items-center justify-between gap-2 rounded-xl border px-3 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1c75b]",
                    active
                      ? "border-accent/55 bg-gradient-to-br from-primary/25 to-accent/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-blue-100/75 hover:border-white/20 hover:text-white",
                  )}
                >
                  <span className="truncate">{filter.label}</span>
                  <small className="shrink-0 text-[10px] font-bold text-[#f1c75b]">{selected}/{total}</small>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bv-find">
          <input type="search" aria-label="Найти игрока" placeholder="Фамилия или номер" value={findPlayer} onChange={e=>{searchPlayer(e.target.value);setPositionFilter("ALL")}}/>
          <button type="button" onClick={()=>picker.current?.close()}>На поле ↑</button>
        </div>
        {!visiblePlayers.length&&<button type="button" onClick={()=>{searchPlayer("");setPositionFilter("ALL")}}>Нет совпадений · Сбросить фильтры</button>}
        <div className="bv-lineup-choices grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePlayers.map((player) => {
            const selected = selectedPlayerIds.includes(player.id);
            const avatarPath = getPlayerAvatarPath(player.player_name);

            const status=availability.find(r=>r.id===player.id);
            return (<div key={player.id} className="grid content-start gap-1">
              <button
                key={player.id}
                type="button"
                aria-label={`${selected ? "Убрать" : "Добавить"} ${player.player_name}`}
                onClick={() => {pick(player.id)}}
                disabled={!isOpen || (selected && player.id!==swap && (spot>=0||!!swap)) || (!selected&&selectedCount===11&&!swap)}
                aria-pressed={selected}
                className={cn(
                  "flex min-h-14 items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors",
                  selected
                    ? "border-accent/50 bg-accent/15 text-white shadow-glow"
                    : "border-white/10 bg-white/[0.03] text-muted-foreground hover:border-white/20 hover:text-white",
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className="club-avatar h-10 w-10 shrink-0 rounded-xl bg-cover bg-top text-[10px]"
                    style={avatarPath ? { backgroundImage: `url(${avatarPath})` } : undefined}
                  >
                    {avatarPath ? null : getInitials(player.player_name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{player.player_name}</p>
                    <p className="meta-label mt-0.5 truncate text-[10px]">
                      {positionFilter!=="ALL"&&player.position!==positionFilter?"Универсал · ":""}{formatPlayerPosition(player.position)} {player.player_number ? `#${player.player_number}` : ""}
                    </p>
                  </div>
                </div>
                <span className={cn("ml-2 grid h-7 w-7 shrink-0 place-items-center rounded-lg", selected ? "bg-accent/25 text-rose-100" : "bg-white/[0.05] text-blue-100/65")} aria-hidden="true">
                  {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>{status?<details className="bv-player-availability"><summary>{{ready:"Готов",out:"Недоступен",doubt:"Под вопросом",suspended:"Дисквалификация"}[status.status]||"Статус игрока"}</summary><p>{status.note}</p><a href={status.source} target="_blank" rel="noreferrer">Источник · {status.checked}</a></details>:null}</div>
            );
          })}
        </div>

</section>
        </dialog>
        <div className="space-y-3">
          <div
            ref={fieldRef}
            onClick={(event) => { if (!isOpen || !movingPlayerId || (event.target as HTMLElement).closest('.lineup-player')) return; dragOffset.current={x:0,y:0};updatePlayerPosition(movingPlayerId,event.clientX,event.clientY); }}
            className="lineup-field relative mx-auto overflow-hidden rounded-2xl border border-[#7f1d47]/35 shadow-card"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(4,10,27,0.12), rgba(7,14,35,0.04) 55%, rgba(66,8,35,0.12)), url("${TACTICAL_FIELD_PATH}")`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }}
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(2,7,22,0.18)_100%)]" />

            {selectedPlayers.map((player) => {
              const layout = playerLayout.find((item) => item.player_id === player.id);
              const avatarPath = getPlayerAvatarPath(player.player_name);
              if (!layout) {
                return null;
              }

              return (
                <button
                  key={player.id}
                  type="button"
                  disabled={!isOpen}
                  aria-label={`Заменить или переместить ${player.player_name}. Перетащите, используйте стрелки или нажмите на место поля`}
                  aria-pressed={movingPlayerId === player.id}
                  onKeyDown={(event) => { if(event.key==="Enter"||event.key===" "){event.preventDefault();openPicker(slots.get(player.id)??-1,player.id);return} if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();movePlayer(player.id,clamp(layout.x+(event.key==='ArrowLeft'?-2:event.key==='ArrowRight'?2:0),10,90),clamp(layout.y+(event.key==='ArrowUp'?-2:event.key==='ArrowDown'?2:0),10,92)); }}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    origin.current={x:event.clientX,y:event.clientY,moved:false};event.currentTarget.setPointerCapture(event.pointerId);
                    const rect=fieldRef.current!.getBoundingClientRect();
                    dragOffset.current={x:(event.clientX-rect.left)/rect.width*100-layout.x,y:(event.clientY-rect.top)/rect.height*100-layout.y};
                    setMovingPlayerId(player.id);
                    setDraggingPlayerId(player.id);
                  }}
                  onPointerMove={(event) => {
                    if(Math.hypot(event.clientX-origin.current.x,event.clientY-origin.current.y)>6)origin.current.moved=true;
                    if (draggingPlayerId !== player.id||!origin.current.moved) {
                      return;
                    }

                    updatePlayerPosition(player.id, event.clientX, event.clientY);
                  }}
                  onPointerUp={(event) => {
                    if (!origin.current.moved){openPicker(slots.get(player.id)??-1,player.id)} else if (draggingPlayerId === player.id) {
                      updatePlayerPosition(player.id, event.clientX, event.clientY);
                    }

                    setDraggingPlayerId(null);
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                      event.currentTarget.releasePointerCapture(event.pointerId);
                    }
                  }}
                  onPointerCancel={() => setDraggingPlayerId(null)}
                  onLostPointerCapture={() => setDraggingPlayerId(null)}
                  className={cn(
                    "lineup-player absolute flex h-24 w-20 -translate-x-1/2 -translate-y-1/2 touch-none flex-col items-center justify-start text-white",
                    draggingPlayerId === player.id && "is-dragging",
                  )}
                  style={{
                    left: `${layout.x}%`,
                    top: `${layout.y}%`,
                  }}
                >
                  <div className="lineup-player-avatar club-avatar h-14 w-14 overflow-hidden rounded-full border-2 border-white/30 shadow-[0_12px_28px_rgba(7,16,42,0.45)]">
                    {avatarPath ? (
                      <img
                        src={avatarPath}
                        alt=""
                        draggable={false}
                        className="h-full w-full select-none object-cover object-top"
                      />
                    ) : getInitials(player.player_name)}
                  </div>
                  <div className="lineup-player-caption mt-1.5 flex w-full flex-col items-center gap-1 rounded-2xl border border-white/10 bg-[#07152f]/86 px-2 py-1.5 shadow-[0_10px_28px_rgba(2,8,24,0.38)] backdrop-blur-sm">
                    <span className="max-w-[64px] truncate text-[10px] font-medium leading-none text-[#f1d1db]">
                      {player.player_name.split(" ").slice(-1)[0]}
                    </span>
                    <span className="rounded-full border border-white/10 bg-gradient-to-r from-[#17439a] to-[#7f1d47] px-2.5 py-0.5 text-[10px] font-semibold leading-none text-[#f7d7e1]">
                      № {player.player_number ?? getInitials(player.player_name)}
                    </span>
                  </div>
                </button>
              );
            })}

            {isOpen&&FORMATION_4231_LAYOUT.map((p,i)=>occupied.has(i)?null:
              <button type="button" key={i} className="bv-spot" aria-label={"Выбрать "+fields[i]+" · "+(i+1)} style={{left:p.x+"%",top:p.y+"%"}} onClick={()=>openPicker(i)}><Plus size={17}/>{fields[i]}</button>)}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground">
          {savedLineup ? (
            <>
              <p className="bv-saved-stamp" role="status">Состав сохранён · {savedPlayerNames.length} игроков</p>
              <p className="mt-2">{savedPlayerNames.join(", ")}</p>
            </>
          ) : (
            <p>Состав ещё не сохранён.</p>
          )}
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        {success ? <p className="text-sm text-blue-200">{success}</p> : null}

        <div className="grid gap-3 sm:grid-cols-2 bv-save-lineup">
          <Button className="w-full" onClick={handleSave} disabled={saving || !canSave || (backendEnabled && !userId)}>
            {saving ? "Сохраняем…" : !isOpen ? "Редактирование закрыто" : selectedCount<11?`На поле · ${selectedCount}/11`:savedLineup ? "Сохранить изменения" : "Сохранить состав"}
          </Button>
          <Button
            className="w-full"
            type="button"
            variant="secondary"
            onClick={handleExportImage}
            disabled={!selectedCount || exportingImage}
          >
            <Download className="mr-2 h-4 w-4" />
            {exportingImage ? "Готовим PNG…" : "Скачать состав в PNG"}
          </Button>
        </div>
        <details className="tg-lineup-help rounded-xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold">Как собрать и сохранить состав</summary><ol><li>Нажмите «+» на поле или откройте весь список. Для стартового состава нужны 11 футболистов и один вратарь.</li><li>Над списком есть фильтры: вратари, защита, полузащита и атака. Повторное нажатие на выбранного игрока убирает его.</li><li>На поле возьмитесь за кружок или имя и перетащите игрока в нужное место. Карточки не накладываются друг на друга.</li><li>Можно нажать на игрока, затем на свободное место поля. На компьютере также работают стрелки клавиатуры.</li><li>«Расставить 4‑2‑3‑1» возвращает базовую схему. После этого игроков можно двигать вручную.</li><li>«Сохранить состав» сохраняет выбор на матч в профиле. «Скачать состав в PNG» готовит картинку для сохранения или отправки друзьям.</li></ol>          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="ui-value text-sm font-medium">Тактическая доска · 4‑2‑3‑1</p>
              <p className="mt-1 text-sm ui-note">
                Перетаскивайте игроков в любое место или возвращайте их в базовую схему.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={applyFormation4231}>
              <LayoutTemplate className="mr-2 h-4 w-4" />
              Расставить 4‑2‑3‑1
            </Button>
          </div>

</details>
      </CardContent>
    </Card>
  );
}

