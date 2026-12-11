import React,{useCallback,useEffect,useState} from 'react'
import {
 ActivityIndicator,Alert,KeyboardAvoidingView,Platform,Pressable,RefreshControl,
 SafeAreaView,ScrollView,StatusBar,StyleSheet,Text,TextInput,View
} from 'react-native'
import type {Session} from '@supabase/supabase-js'
import {supabase} from './lib/supabase'
import {previewAccounts,previewEnabled,previewPassword} from './lib/preview'

type Unidad={condominio_id:string;inmueble_id:string;condominio:string;unidad:string}
type Recibo={id:string;codigo:string|null;periodo:string|null;fecha_vencimiento:string|null;total:number;saldo:number;estado:string}
type Pago={id:string;fecha_pago:string|null;monto:number;estado:string;recibo_codigo:string|null}
type Comunicado={id:string;titulo:string;contenido:string|null;created_at:string}
type Portal={unidades:Unidad[];saldo_pendiente:number;recibos:Recibo[];pagos:Pago[];comunicados:Comunicado[]}
const money=(n:unknown)=>new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(Number(n??0))
const date=(s:string|null)=>s?.slice(0,10)??'—'

function Login(){
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 async function submit(loginEmail=email,loginPassword=password){
  if(busy)return
  setBusy(true);setMessage('')
  try{
   const {error}=await supabase.auth.signInWithPassword({email:loginEmail.trim().toLowerCase(),password:loginPassword})
   if(error){setMessage('No se pudo ingresar. Comprueba tu correo, contraseña y confirmación de cuenta.');return}
   setPassword('')
  }catch{setMessage('No se pudo conectar. Verifica tu conexión.')}finally{setBusy(false)}
 }
 return <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
  <ScrollView contentContainerStyle={styles.loginOuter} keyboardShouldPersistTaps="handled">
   <View style={styles.brandMark}><Text style={styles.brandIcon}>C</Text></View>
   <Text style={styles.brand}>Condomin<Text style={styles.brandAccent}>Pro</Text></Text>
   <Text style={styles.subtitle}>Tu comunidad, en tus manos</Text>
   <View style={styles.panel}>
    <Text style={styles.heading}>Bienvenido a tu propiedad</Text>
    {previewEnabled?<><Text style={styles.notice}>DEMO INTERNA · DATOS FICTICIOS · SIN COBROS</Text>
    {previewAccounts.map(account=><Pressable key={account.email} accessibilityRole="button" disabled={busy} style={styles.quoteButton} onPress={()=>void submit(account.email,previewPassword)}>
     <Text style={styles.quoteButtonText}>{account.edificio}</Text>
    </Pressable>)}
   </>:<>
   <Text style={styles.muted}>Ingresa con la cuenta confirmada y vinculada por la administración.</Text>
    <Text style={styles.label}>Correo electrónico</Text>
    <TextInput testID="login-email" style={styles.input} keyboardType="email-address" autoCapitalize="none"
     autoCorrect={false} autoComplete="email" value={email} onChangeText={setEmail} placeholder="tu@correo.com"/>
    <Text style={styles.label}>Contraseña</Text>
    <TextInput testID="login-password" style={styles.input} autoComplete="current-password" secureTextEntry
      value={password} onChangeText={setPassword} placeholder="Tu contraseña"/>
     <Pressable testID="login-submit" disabled={busy||!email.trim()||!password} onPress={()=>void submit()}
      style={[styles.primaryButton,(busy||!email.trim()||!password)&&styles.disabled]}>
     <Text style={styles.primaryText}>{busy?'Ingresando…':'Ingresar a mi propiedad'}</Text>
    </Pressable>
   </>}
   {message?<Text accessibilityRole="alert" style={styles.error}>{message}</Text>:null}
   </View>
   {!previewEnabled?<Text style={styles.footer}>¿No tienes acceso? Solicita la vinculación de tu correo a la administración del condominio.</Text>:null}
  </ScrollView>
 </KeyboardAvoidingView>
}

function Section({title,children}:{title:string;children:React.ReactNode}){
 return <View style={styles.card}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>
}

export default function App(){
 const [session,setSession]=useState<Session|null>(null)
 const [initializing,setInitializing]=useState(true)
 useEffect(()=>{
  let alive=true
  let handledAuthEvent=false
  void supabase.auth.getSession().then(({data})=>{if(alive&&!handledAuthEvent){setSession(data.session);setInitializing(false)}})
    .catch(()=>{if(alive&&!handledAuthEvent){setSession(null);setInitializing(false)}})
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
   if(!alive)return
   handledAuthEvent=true
   setSession(next)
   setInitializing(false)
  })
  return ()=>{alive=false;subscription.unsubscribe()}
 },[])
 if(initializing)return <SafeAreaView style={[styles.flex,styles.center]}><ActivityIndicator size="large" color="#0d678b"/><Text style={styles.muted}>Iniciando CondominPro…</Text></SafeAreaView>
 if(!session)return <SafeAreaView style={styles.flex}><StatusBar barStyle="dark-content"/><Login/></SafeAreaView>
 return <OwnerPortal key={session.user.id}/>
}

function OwnerPortal(){
 const [loading,setLoading]=useState(false)
 const [portal,setPortal]=useState<Portal|null>(null)
 const [error,setError]=useState('')
 const [tab,setTab]=useState<'inicio'|'recibos'|'pagos'|'avisos'>('inicio')
 const [cotizacion,setCotizacion]=useState<{recibo_id:string;saldo:number;moneda:string;pago_habilitado:boolean}|null>(null)
 const [cotizando,setCotizando]=useState<string|null>(null)
 const [cotizacionError,setCotizacionError]=useState('')
 const [cotizacionErrorRecibo,setCotizacionErrorRecibo]=useState<string|null>(null)

 async function cotizar(reciboId:string){
  if(cotizando)return
  setCotizando(reciboId);setCotizacion(null);setCotizacionError('');setCotizacionErrorRecibo(null)
  try{
   const {data,error}=await supabase.rpc('portal_cotizar_recibo',{p_recibo:reciboId})
   if(error||!data||data.recibo_id!==reciboId){
    setCotizacionErrorRecibo(reciboId);setCotizacionError('No se pudo consultar el importe. Comprueba los permisos o vuelve a intentar.')
    return
   }
   setCotizacion({recibo_id:String(data.recibo_id),saldo:Number(data.saldo),moneda:String(data.moneda),pago_habilitado:Boolean(data.pago_habilitado)})
  }catch{setCotizacionErrorRecibo(reciboId);setCotizacionError('No se pudo conectar para consultar este recibo.')}
  finally{setCotizando(null)}
 }
 const load=useCallback(async()=>{
  setLoading(true);setError('')
  try{
   const {data,error}=await supabase.rpc('portal_propietario_resumen')
   if(error)throw error
   const result=data as Portal|null
   if(!result||!Array.isArray(result.unidades)||!Array.isArray(result.recibos)||!Array.isArray(result.pagos)||!Array.isArray(result.comunicados))throw new Error('Respuesta inesperada')
   setPortal(result)
  }catch{
   setPortal(null)
   setError('No se pudo consultar tu información. Comprueba tu sesión y vuelve a intentar.')
  }finally{setLoading(false)}
 },[])

 useEffect(()=>{void load()},[load])
 async function signOut(){
  const {error}=await supabase.auth.signOut()
  if(error)Alert.alert('Error','No se pudo cerrar la sesión. Intenta nuevamente.')
 }
 const unidades=portal?.unidades??[]
 const recibos=portal?.recibos??[]
 const pagos=portal?.pagos??[]
 const avisos=portal?.comunicados??[]
 return <SafeAreaView style={styles.flex}>
  <StatusBar barStyle="light-content"/>
  <View style={styles.appHeader}>
   <View><Text style={styles.headerEyebrow}>{previewEnabled?'DEMO INTERNA · SIN COBROS':'CONDOMINPRO MÓVIL'}</Text><Text style={styles.headerTitle}>Mi comunidad</Text></View>
   <Pressable accessibilityLabel="Cerrar sesión" onPress={()=>void signOut()} style={styles.logout}><Text style={styles.logoutText}>Salir</Text></Pressable>
  </View>
  <ScrollView style={styles.flex} contentContainerStyle={styles.content}
   refreshControl={<RefreshControl refreshing={loading} onRefresh={()=>void load()}/>}>
   {error?<View style={styles.warning}><Text style={styles.error}>{error}</Text><Pressable onPress={()=>void load()}><Text style={styles.retry}>Reintentar</Text></Pressable></View>:null}
   {loading&&!portal?<ActivityIndicator style={{marginTop:30}} color="#0d678b"/>:null}
   {portal&&unidades.length===0?<Section title="Cuenta sin unidades vinculadas"><Text style={styles.muted}>Para proteger la información, tu cuenta solo mostrará unidades que la administración haya autorizado. Verifica que tu correo esté confirmado y registrado en la ficha del propietario.</Text></Section>:null}
   {portal&&unidades.length>0?<>
    {tab==='inicio'?<>
     <View style={styles.balance}>
      <Text style={styles.balanceLabel}>Saldo pendiente de mis propiedades</Text>
      <Text style={styles.balanceNumber}>{money(portal.saldo_pendiente)}</Text>
      <Text style={styles.balanceHint}>Calculado con recibos y pagos validados</Text>
     </View>
     <Section title="Mis propiedades">
      {unidades.map(u=><View key={u.condominio_id+u.inmueble_id} style={styles.item}>
       <Text style={styles.itemTitle}>{u.unidad}</Text><Text style={styles.muted}>{u.condominio}</Text>
      </View>)}
     </Section>
     <Section title="Próximos pasos"><Text style={styles.muted}>Los pagos en línea estarán disponibles después de validar el proveedor de cobro de cada condominio y las confirmaciones seguras de pago.</Text></Section>
    </>:null}
    {tab==='recibos'?<Section title="Mis recibos">
     {recibos.length===0?<Text style={styles.muted}>No hay recibos disponibles.</Text>:recibos.map(r=><View style={styles.item} key={r.id}>
      <View style={styles.line}><Text style={styles.itemTitle}>{r.codigo??'Recibo'}</Text><Text style={styles.strong}>{money(r.saldo)}</Text></View>
      <Text style={styles.muted}>Periodo: {r.periodo??'—'} · Vencimiento: {date(r.fecha_vencimiento)}</Text>
      <Text style={styles.small}>Total: {money(r.total)} · Estado: {r.estado.replaceAll('_',' ')}</Text>
      {Number(r.saldo)>0?<Pressable accessibilityRole="button" disabled={Boolean(cotizando)} onPress={()=>void cotizar(r.id)}
       style={styles.quoteButton}><Text style={styles.quoteButtonText}>{cotizando===r.id?'Consultando…':'Consultar importe actualizado'}</Text></Pressable>:null}
      {cotizacion?.recibo_id===r.id?<Text style={styles.notice}>{previewEnabled?'Saldo simulado':'Saldo calculado por servidor'}: {money(cotizacion.saldo)}. Pago en línea todavía no habilitado.</Text>:null}
      {cotizacionError&&cotizacionErrorRecibo===r.id?<Text style={styles.error}>{cotizacionError}</Text>:null}
     </View>)}
    </Section>:null}
    {tab==='pagos'?<Section title="Mis pagos">
     {pagos.length===0?<Text style={styles.muted}>No hay pagos registrados.</Text>:pagos.map(p=><View key={p.id} style={styles.item}>
      <View style={styles.line}><Text style={styles.itemTitle}>{p.recibo_codigo??'Recibo'}</Text><Text style={styles.strong}>{money(p.monto)}</Text></View>
      <Text style={styles.muted}>{date(p.fecha_pago)} · {p.estado.replaceAll('_',' ')}</Text>
     </View>)}
    </Section>:null}
    {tab==='avisos'?<Section title="Comunicados de mi condominio">
     {avisos.length===0?<Text style={styles.muted}>Todavía no hay comunicados publicados para ti.</Text>:avisos.map(a=><View key={a.id} style={styles.item}>
      <Text style={styles.itemTitle}>{a.titulo}</Text>
      <Text style={styles.small}>{date(a.created_at)}</Text>
      <Text style={styles.muted}>{a.contenido??''}</Text>
     </View>)}
    </Section>:null}
   </>:null}
  </ScrollView>
  <View style={styles.bottomNav}>
   {([['inicio','Inicio'],['recibos','Recibos'],['pagos','Pagos'],['avisos','Avisos']] as const).map(([key,label])=>
    <Pressable key={key} accessibilityRole="tab" accessibilityState={{selected:tab===key}} onPress={()=>setTab(key)}
      style={[styles.navItem,tab===key&&styles.navActive]}><Text style={[styles.navText,tab===key&&styles.navSelected]}>{label}</Text></Pressable>)}
  </View>
 </SafeAreaView>
}

const styles=StyleSheet.create({
 flex:{flex:1,backgroundColor:'#f0f5fa'},center:{alignItems:'center',justifyContent:'center',gap:12},
 loginOuter:{flexGrow:1,justifyContent:'center',padding:24,alignItems:'center'},
 brandMark:{width:68,height:68,borderRadius:20,backgroundColor:'#0b2446',alignItems:'center',justifyContent:'center'},
 brandIcon:{color:'#a4e9df',fontSize:35,fontWeight:'900'},
 brand:{fontSize:29,color:'#0b2446',fontWeight:'900',marginTop:13},
 brandAccent:{color:'#0e8192'},subtitle:{fontSize:13,color:'#60758b',marginTop:4,marginBottom:26},
 panel:{width:'100%',backgroundColor:'white',borderRadius:22,padding:23,borderColor:'#e1eaf1',borderWidth:1},
 heading:{fontWeight:'800',fontSize:21,color:'#0b2446',marginBottom:9},
 muted:{color:'#617185',fontSize:13,lineHeight:20},
 label:{fontSize:12,fontWeight:'700',color:'#20364b',marginTop:19,marginBottom:7},
 input:{borderColor:'#cfdbe5',borderWidth:1,borderRadius:11,paddingVertical:13,paddingHorizontal:13,fontSize:15,color:'#172e42'},
 primaryButton:{backgroundColor:'#0e6589',borderRadius:11,padding:15,alignItems:'center',marginTop:22},
 primaryText:{color:'white',fontWeight:'800',fontSize:14},disabled:{opacity:.45},
 footer:{textAlign:'center',fontSize:12,color:'#6c7f90',lineHeight:19,marginTop:19},
 error:{color:'#a52636',fontSize:13,lineHeight:20},warning:{borderWidth:1,borderColor:'#efced1',backgroundColor:'#fff4f3',padding:14,borderRadius:12,marginBottom:15},
 retry:{color:'#0c6f91',fontWeight:'700',marginTop:8},
 appHeader:{backgroundColor:'#0b2446',paddingHorizontal:21,paddingVertical:19,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 headerEyebrow:{color:'#a4e9df',fontSize:10,letterSpacing:2,fontWeight:'800'},
 headerTitle:{color:'white',fontSize:25,fontWeight:'900',marginTop:3},
 logout:{paddingVertical:9,paddingHorizontal:13,borderRadius:10,backgroundColor:'#244963'},
 logoutText:{color:'white',fontWeight:'700'},content:{padding:17,paddingBottom:28,gap:15},
 balance:{backgroundColor:'#0c526e',padding:24,borderRadius:22},
 balanceLabel:{fontSize:13,color:'#cbe7f0'},balanceNumber:{fontSize:35,fontWeight:'900',color:'white',marginTop:12},
 balanceHint:{fontSize:12,color:'#d4e8ee',marginTop:8},
 card:{backgroundColor:'white',borderWidth:1,borderColor:'#e2ebf0',borderRadius:19,padding:19},
 sectionTitle:{fontWeight:'900',fontSize:17,color:'#152f46',marginBottom:9},
 item:{paddingVertical:14,borderBottomColor:'#eaf0f4',borderBottomWidth:1,gap:5},
 itemTitle:{fontSize:14,fontWeight:'800',color:'#20384e'},
 strong:{fontSize:15,fontWeight:'900',color:'#164a65'},
 line:{flexDirection:'row',justifyContent:'space-between',gap:12,alignItems:'center'},
 small:{fontSize:12,color:'#728194'},notice:{fontSize:12,color:'#ad6b17',fontWeight:'700'},
 quoteButton:{marginTop:9,backgroundColor:'#e9f4f8',paddingVertical:11,paddingHorizontal:13,borderRadius:10,alignItems:'center'},
 quoteButtonText:{fontWeight:'800',color:'#0b627f',fontSize:12},
 bottomNav:{flexDirection:'row',backgroundColor:'white',borderTopColor:'#e1e9ee',borderTopWidth:1,padding:8},
 navItem:{flex:1,paddingVertical:11,alignItems:'center',borderRadius:12},
 navActive:{backgroundColor:'#e2f4f6'},navText:{fontSize:12,color:'#6b7c90',fontWeight:'700'},
 navSelected:{color:'#0d637b'}
})
