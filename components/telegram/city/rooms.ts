// Canonical addresses. Previous saved place ids stay valid.
export const rooms3D:Record<string,string>={
 plaza:"Площадь 1899",hall:"Музей",courtyard:"Двор музея",home:"Комната болельщика",
 locker:"Раздевалка",training:"Тренировочная база",tunnel:"Тоннель",field:"Поле «Камп Ноу»",stadium:"Трибуна",
 office:"Кабинет Деку",street:"Улица скаутов",alley:"Переулок кулес",bar:"Клуб болельщиков",shop:"Клубный магазин",kiosk:"Газетный киоск",news:"Пресс-центр"
};
export function cityRoom(id?:string|null){
 const key=id==='museum'?'hall':id==='arena'?'stadium':id==='bureau'?'office':id;
 return key&&Object.hasOwn(rooms3D,key)?key:'';
}
export const roomPath=(key:string)=>key==='hall'?'/city?hall=1':'/city?room='+key;

