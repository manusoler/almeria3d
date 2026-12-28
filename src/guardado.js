// Al reabrir el HTML en la misma pestaña, algunos navegadores pueden
// devolver vacío el almacén local. La partida persistente tiene prioridad
// porque puede haberse actualizado desde otra pestaña.
export function readGame(key,env=globalThis){
  try{
    const text=env.localStorage.getItem(key)
    if(text!=null){
      const dato=JSON.parse(text)
      // Incluir los avances de versiones anteriores incluso si aún no
      // ha habido ocasión de guardarlos en esta pestaña.
      if(env.location?.protocol==='file:')try{
        if(env.sessionStorage.getItem(key)!==text)env.sessionStorage.setItem(key,text)
      }catch{}
      return dato
    }
  }catch{}
  if(env.location?.protocol==='file:')try{
    return JSON.parse(env.sessionStorage.getItem(key))
  }catch{}
  return null
}

// Recibimos la misma cadena que se compara con el último guardado. La
// copia de la pestaña se pierde al cerrarla y no debe silenciar el aviso.
export function writeGame(key,text,env=globalThis){
  let stored=false
  try{env.localStorage.setItem(key,text);stored=true}catch{}
  if(env.location?.protocol==='file:')try{env.sessionStorage.setItem(key,text)}catch{}
  return stored
}
