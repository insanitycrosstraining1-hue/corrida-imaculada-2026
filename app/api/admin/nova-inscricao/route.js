import {authorized,db,json} from '../../../../lib/server';
export const runtime='nodejs';
export async function POST(req){
 if(!authorized(req))return json({erro:"Não autorizado"},401);
 try{
  const x=await req.json();
  const nome=String(x.nome||'').trim().slice(0,160),email=String(x.email||'').trim().toLowerCase().slice(0,200),telefone=String(x.telefone||'').replace(/\D/g,''),cidade=String(x.cidade||'').trim().slice(0,120);
  const kit=x.kit,modalidade=x.modalidade,tamanho=kit==='completo'?x.tamanho:null,nascimento=x.nascimento;
  if(nome.length<3||!/^\S+@\S+\.\S+$/.test(email)||telefone.length<10||telefone.length>13||cidade.length<2||!['Corrida','Caminhada'].includes(modalidade)||!['essencial','completo'].includes(kit)||!/^\d{4}-\d{2}-\d{2}$/.test(nascimento)||nascimento>new Date().toISOString().slice(0,10)||(kit==='completo'&&!['PP','P','M','G','GG','XG'].includes(tamanho))||x.aceite!==true)return json({erro:'Confira os dados obrigatórios.'},400);
  const valor=kit==='completo'?80:50;
  const database=db();
  const {data:existing,error:lookup}=await database.from('inscricoes').select('nome,email,status').eq('nascimento',nascimento);
  if(lookup)throw lookup;
  const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
  if(existing.some(r=>norm(r.nome)===norm(nome)))return json({erro:'Já existe cadastro com este nome e nascimento. Consulte a lista antes de prosseguir.'},409);
  const {data,error}=await database.rpc('criar_inscricao_admin',{p_nome:nome,p_email:email,p_telefone:telefone,p_nascimento:nascimento,p_cidade:cidade,p_modalidade:modalidade,p_kit:kit,p_tamanho:tamanho,p_valor:valor});
  if(error){if(error.code==='23505')return json({erro:'Este e-mail já possui uma inscrição. Utilize a inscrição existente ou fale com a organização.'},409);throw error;}
  return json({id:data,valor,status:'pendente'});
 }catch(e){console.error('inscricao',e);
  if(String(e?.message||'').startsWith('CONFIG_SUPABASE_')){
    return json({erro:'Configuração do servidor incompleta. Avise a organização.',codigo:e.message.split(':')[0]},503);
  }
  return json({erro:'Erro ao processar inscrição.'},500)}
}
