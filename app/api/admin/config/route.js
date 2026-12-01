import {authorized,db,json} from '../../../../lib/server';
import {abertas} from '../../../../lib/config';
export const dynamic='force-dynamic';
export async function GET(req){if(!authorized(req))return json({erro:'Não autorizado'},401);try{return json({abertas:await abertas()})}catch{return json({erro:'Execute a migração de controle no Supabase.'},503)}}
export async function PATCH(req){if(!authorized(req))return json({erro:'Não autorizado'},401);try{const x=await req.json();if(typeof x.abertas!=='boolean')return json({erro:'Dados inválidos'},400);const {data,error}=await db().from('evento_config').update({abertas:x.abertas}).eq('id',1).select('abertas').single();if(error)throw error;return json(data)}catch{return json({erro:'Não foi possível salvar a configuração.'},503)}}
