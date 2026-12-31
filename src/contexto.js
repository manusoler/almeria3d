// Cada pérdida invalida también un intento de recuperación que siga
// decodificando imágenes. Solo puede haber un intento en curso. El navegador
// es quien decide si devuelve el contexto y cuándo lo hace.
export class ContextRecovery {
  constructor({pause,rebuild,resume,notice,hidden}){
    Object.assign(this,{pause,rebuild,resume,notice,hidden})
    this.losses=0
    this.paused=this.available=this.running=this.requested=false
  }
  lost(){
    this.losses++
    this.paused=true
    this.available=this.requested=false
    this.pause()
    this.notice('waiting')
  }
  restored(){
    if(!this.paused || this.available)return
    this.available=true
    // Tras dos recuperaciones automáticas en la misma sesión, esperar
    // siempre una decisión del jugador. Nunca reiniciar la página.
    if(this.losses>2)return this.notice('repeated')
    return this.retry()
  }
  retry(){
    if(!this.paused || !this.available)return
    this.requested=true
    return this.continue()
  }
  async continue(){
    if(!this.requested || this.running || this.hidden())return
    this.running=true
    try{
      while(this.requested && !this.hidden()){
        this.requested=false
        const loss=this.losses
        const current=()=>this.losses===loss
        try{
          this.notice('building')
          await this.rebuild(current)
          if(!current())continue
          this.resume()
          this.available=this.paused=this.requested=false
        }catch(error){
          if(current())this.notice('failed',error)
        }
      }
    }finally{
      this.running=false
    }
  }
}
