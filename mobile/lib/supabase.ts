import 'react-native-url-polyfill/auto'
import {AppState} from 'react-native'
import * as SecureStore from 'expo-secure-store'
import {createClient} from '@supabase/supabase-js'

const url=process.env.EXPO_PUBLIC_SUPABASE_URL
const key=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
if(!url||!key)throw new Error('Configura las variables EXPO_PUBLIC_SUPABASE_* en mobile/.env')

// Prototipo: SecureStore no admite valores arbitrariamente largos;
// comprobar tamaño de sesiones antes de distribuir a clientes.
const nativeStorage={
 getItem:(name:string)=>SecureStore.getItemAsync(name),
 setItem:(name:string,value:string)=>SecureStore.setItemAsync(name,value),
 removeItem:(name:string)=>SecureStore.deleteItemAsync(name),
}
export const supabase=createClient(url,key,{
 auth:{storage:nativeStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false},
})
AppState.addEventListener('change',state=>{
 if(state==='active')supabase.auth.startAutoRefresh()
 else supabase.auth.stopAutoRefresh()
})
