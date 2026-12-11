import {PGlite} from '@electric-sql/pglite'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const db=new PGlite()
const root=new URL('../../supabase/migrations/',import.meta.url)
const migration=async name=>readFile(new URL(name,root),'utf8')
const uuid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
await db.exec(`
 create schema auth; create role anon; create role authenticated;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid$$;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous boolean);
 create table public.condominios(id uuid primary key,nombre text);
 create table public.inmuebles(id uuid primary key,condominio_id uuid,codigo text,estado text);
 create table public.propietarios(id uuid primary key,condominio_id uuid,inmueble_id uuid,full_name text,email text,estado text);
 create table public.propietario_portal_accesos(propietario_id uuid,user_id uuid,activo boolean);
 create table public.recibos(id uuid primary key,condominio_id uuid,inmueble_id uuid,codigo text,periodo text,total numeric,estado text,fecha_vencimiento date,created_at timestamptz);
 create table public.pagos(id uuid primary key,recibo_id uuid,condominio_id uuid,fecha_pago date,monto numeric,estado text);
 create table public.comunicados(id uuid primary key,condominio_id uuid,titulo text,contenido text,created_at timestamptz,estado text,destinatario_tipo text);
`)
const fin=await migration('20261120000001_finanzas_operativas.sql')
await db.exec(fin.slice(0,fin.indexOf('create index')))
await db.exec(await migration('20261204054700_fase6_publicaciones_visibles_portal_propietario.sql'))
await db.exec(await migration('20261204193000_mobile_cotizar_recibo.sql'))
for(const [i,letter,unit,total,paid,due] of [[1,'A','A-101',165.50,20,145.50],[2,'B','B-204',313.25,35,278.25]]){
 const [user,cond,property,owner,invoice,payment,pending,announcement]=Array.from({length:8},(_,n)=>uuid(i*100+n))
 await db.exec(`
 insert into auth.users values ('${user}','owner${i}@example.test',now(),false);
 insert into public.condominios values ('${cond}','Demo ${letter}');
 insert into public.inmuebles values ('${property}','${cond}','${unit}','activo');
 insert into public.propietarios values ('${owner}','${cond}','${property}','Owner ${letter}','owner${i}@example.test','activo');
 insert into public.propietario_portal_accesos values ('${owner}','${user}',true);
 insert into public.recibos values ('${invoice}','${cond}','${property}','DEMO-${letter}-001','2026-12',${total},'pendiente','2026-12-31',now());
 insert into public.pagos values ('${payment}','${invoice}','${cond}','2026-12-05',${paid},'validado'), ('${pending}','${invoice}','${cond}','2026-12-06',10,'pendiente_validar');
 insert into public.comunicados values ('${announcement}','${cond}','Aviso ${letter}','Demo',now(),'publicado','propietarios');
 `)
}
async function identity(i){
 await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${i?uuid(i*100):''}',false)`)
}
async function summary(){
 return (await db.query('select public.portal_propietario_resumen() as data')).rows[0].data
}
async function quote(i){
 return (await db.query('select public.portal_cotizar_recibo($1) as data',[uuid(i*100+4)])).rows[0].data
}
await identity(0); await assert.rejects(summary,{code:'42501'}); await assert.rejects(()=>quote(1),{code:'42501'})
for(const [i,letter,unit,due] of [[1,'A','A-101',145.50],[2,'B','B-204',278.25]]){
 await identity(i)
 const data=await summary()
 assert.deepEqual(data.unidades.map(u=>u.unidad),[unit])
 assert.deepEqual(data.recibos.map(r=>r.codigo),['DEMO-'+letter+'-001'])
 assert.deepEqual(data.comunicados.map(c=>c.titulo),['Aviso '+letter])
 assert.ok(data.pagos.every(p=>p.recibo_codigo==='DEMO-'+letter+'-001'))
 assert.equal(data.saldo_pendiente,due)
 const q=await quote(i)
 assert.equal(q.saldo,due); assert.equal(q.pago_habilitado,false)
 await assert.rejects(()=>quote(3-i),{code:'42501'})
}
await db.exec(`reset role; update public.propietario_portal_accesos set activo=false where user_id='${uuid(100)}'`)
await identity(1)
assert.deepEqual((await summary()).unidades,[])
await assert.rejects(()=>quote(1),{code:'42501'})
await db.exec('reset role; set role anon')
await assert.rejects(summary,{code:'42501'})
await db.exec('reset role')
assert.equal((await db.query('select count(*)::int as n from public.pagos')).rows[0].n,4)
console.log('PASS: RPCs reales en Postgres local: dos propietarios, separación, revocación, saldos, acceso anónimo denegado y cero pagos nuevos.')
await db.close()
