import {authorized,db,json} from '../../../../lib/server';
export const runtime='nodejs';
export async function PATCH(req){
 if(!authorized(req))return json({erro:'Nao autorizado'},401);
 let body;try{body=await req.json()}catch{return json({erro:'Dados invalidos'},400)}
 const {id,modalidade}=body||{};
 if(typeof id!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))||!['Corrida','Caminhada'].includes(modalidade))return json({erro:'Dados invalidos'},400);
 try{
 const {data,error}=await db().from('inscricoes').update({modalidade}).eq('id',id).select('id,modalidade').maybeSingle();
 if(error){console.error('alterar_modalidade',error);return json({erro:'Falha ao salvar modalidade'},500)}
 if(!data)return json({erro:'Inscricao nao encontrada'},404);
 return json({ok:true,modalidade:data.modalidade});
 }catch(e){console.error('alterar_modalidade',e);return json({erro:'Falha ao salvar modalidade'},500)}
}
