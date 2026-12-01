'use client';
import {useEffect,useState} from 'react';
export default function Admin(){
 const [config,setConfig]=useState(null),[configErro,setConfigErro]=useState(''),[configBusy,setConfigBusy]=useState(false);
 async function carregarConfig(){try{const r=await fetch('/api/admin/config',{cache:'no-store'});const j=await r.json();if(!r.ok)throw Error(j.erro);setConfig(j.abertas);setConfigErro('')}catch(e){setConfig(null);setConfigErro(e.message)}}
 async function mudarConfig(){if(config===null||!confirm(config?'Encerrar novas inscrições?':'Reabrir inscrições?'))return;setConfigBusy(true);try{const r=await fetch('/api/admin/config',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({abertas:!config})});const j=await r.json();if(!r.ok)throw Error(j.erro);setConfig(j.abertas);setConfigErro('')}catch(e){setConfigErro(e.message)}finally{setConfigBusy(false)}}
 const [alterando,setAlterando]=useState('');
 const [anexando,setAnexando]=useState(''),[aviso,setAviso]=useState(''),[senha,setSenha]=useState(''),[dados,setDados]=useState(null),[erro,setErro]=useState(''),[busca,setBusca]=useState(''),[filtro,setFiltro]=useState('todos');
 async function carregar(){const r=await fetch('/api/admin/inscricoes',{cache:'no-store'});if(r.ok){setDados((await r.json()).inscricoes);setErro('');carregarConfig()}else setDados(null)}
 useEffect(()=>{carregar()},[]);
 async function login(e){e.preventDefault();const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({senha})});if(!r.ok){setErro('Senha incorreta');return}setSenha('');carregar()}
 async function sair(){await fetch('/api/admin/logout',{method:'POST'});setDados(null)}
 async function comprovante(id){const r=await fetch('/api/admin/comprovante?id='+encodeURIComponent(id));const j=await r.json();if(r.ok)window.open(j.url,'_blank','noopener,noreferrer');else alert(j.erro)}
 async function anexar(id,file){
  if(!file)return;
  setAviso('');setAnexando(id);
  try{
   const form=new FormData();form.append('id',id);form.append('arquivo',file);
   const r=await fetch('/api/admin/anexar-comprovante',{method:'POST',body:form});
   const j=await r.json();
   if(!r.ok)throw new Error(j.erro||'Falha ao anexar comprovante.');
   setAviso('Comprovante anexado. Pagamento aguardando conferência bancária.');
   await carregar();
  }catch(e){setAviso(e.message||'Falha ao anexar comprovante.')}finally{setAnexando('')}
 }
 async function alterarModalidade(x,modalidade){
  if(modalidade===x.modalidade||alterando)return;
  if(!confirm('Alterar modalidade de '+x.nome+' de '+x.modalidade+' para '+modalidade+'?'))return;
  setAlterando(x.id);setAviso('');
  try{
   const r=await fetch('/api/admin/modalidade',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:x.id,modalidade})});
   const j=await r.json();if(!r.ok)throw new Error(j.erro||'Falha ao alterar modalidade');
   setDados(prev=>prev?.map(item=>item.id===x.id?{...item,modalidade:j.modalidade}:item));
   setAviso('Modalidade atualizada com sucesso: '+x.nome+' — '+j.modalidade);
  }catch(e){setAviso(e.message||'Falha ao alterar modalidade')}finally{setAlterando('')}
 }
 async function atualizar(id,status){if(status==='pago'&&!confirm('Você conferiu no extrato da Diocese que o PIX foi efetivamente recebido?'))return;const r=await fetch('/api/admin/inscricoes',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,status})});const j=await r.json();if(!r.ok)alert(j.erro||'Falha ao atualizar');else carregar()}
 if(!dados)return <form className="card form narrow" onSubmit={login}><h2>Acesso restrito</h2><label>Senha de administrador<input type="password" value={senha} onChange={e=>setSenha(e.target.value)} required/></label>{erro&&<p className="error">{erro}</p>}<button>Entrar</button></form>;
 const filtrados=dados.filter(x=>(filtro==='todos'||x.status===filtro)&&[x.nome,x.email,x.telefone,x.id].join(' ').toLowerCase().includes(busca.toLowerCase()));const pagos=dados.filter(x=>x.status==='pago');const confirmados=dados.filter(x=>['pago','confirmado_comprovante'].includes(x.status));
 function csv(){const cols=['id','nome','email','telefone','nascimento','cidade','modalidade','kit','tamanho','valor','status','criado_em','pago_em'];const safe=v=>'"'+String(v??'').replace(/^[=+@\-]/,"'").replace(/"/g,'""')+'"';const content='\uFEFF'+[cols.join(';'),...filtrados.map(r=>cols.map(k=>safe(r[k])).join(';'))].join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));a.download='inscritos-imaculada.csv';a.click();URL.revokeObjectURL(a.href)}
 return <><section className="card"><h2>Controle de inscrições</h2><p>{config===null?"Situação indisponível":config?"Inscrições abertas":"Inscrições encerradas"}</p><button disabled={config===null||configBusy} onClick={mudarConfig}>{configBusy?"Salvando...":config?"Encerrar inscrições":"Abrir inscrições"}</button>{configErro&&<p className="error">{configErro}</p>}</section><div className="stats"><div className="card"><b>{dados.length}</b><span>Inscrições</span></div><div className="card"><b>{confirmados.length}</b><span>Inscrições confirmadas</span></div><div className="card"><b>{dados.filter(x=>x.status==='confirmado_comprovante').length}</b><span>Aguardando conferência bancária</span></div><div className="card"><b>R$ {pagos.reduce((a,x)=>a+x.valor,0).toLocaleString('pt-BR')}</b><span>Receita conferida</span></div></div><div className="toolbar"><input placeholder="Buscar por nome, telefone, e-mail ou ID" value={busca} onChange={e=>setBusca(e.target.value)}/><select value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="todos">Todos</option><option value="confirmado_comprovante">Confirmadas por comprovante</option><option value="pago">Pagamentos conferidos</option><option value="em_analise">Em análise</option><option value="pendente">Pendentes</option><option value="rejeitado">Rejeitados</option><option value="cancelado">Cancelados</option></select><button onClick={csv}>Exportar CSV</button><button onClick={carregar}>Atualizar</button><button onClick={sair} className="outline">Sair</button></div><p>{filtrados.length} inscrições exibidas — Corrida: {filtrados.filter(x=>x.modalidade==='Corrida').length} | Caminhada: {filtrados.filter(x=>x.modalidade==='Caminhada').length}</p>{aviso&&<p role="status" className="card">{aviso}</p>}<div className="tablewrap"><table><thead><tr>{['Nome','Telefone','Modalidade','Kit','Camisa','Valor','Status','Comprovante','Ação'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{filtrados.map(x=><tr key={x.id}><td>{x.nome}<small>{x.email}</small></td><td>{x.telefone}</td><td><select aria-label={'Modalidade de '+x.nome} value={x.modalidade} disabled={!!alterando} onChange={e=>alterarModalidade(x,e.target.value)}><option value="Corrida">Corrida</option><option value="Caminhada">Caminhada</option></select>{alterando===x.id&&<small>Salvando...</small>}</td><td>{x.kit}</td><td>{x.tamanho||'—'}</td><td>R$ {x.valor}</td><td><span className={'status '+x.status}>{x.status.replace('_',' ')}</span></td><td>{x.comprovante_path?<button onClick={()=>comprovante(x.id)}>Ver arquivo</button>:['pago','cancelado'].includes(x.status)?'—':<label style={{display:'inline-block',cursor:'pointer'}}><span className="btn" style={{textDecoration:'underline'}}>{anexando===x.id?'Enviando...':'Anexar comprovante'}</span><input aria-label={'Anexar comprovante de '+x.nome} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" style={{display:'none'}} disabled={!!anexando} onChange={e=>{const file=e.target.files?.[0];e.target.value='';anexar(x.id,file)}}/></label>}</td><td><select value={x.status} onChange={e=>atualizar(x.id,e.target.value)}><option value="pendente" disabled>Pendente</option><option value="em_analise">Em análise</option><option value="confirmado_comprovante">Confirmada por comprovante</option><option value="pago">Pagamento conferido</option><option value="rejeitado">Rejeitar</option><option value="cancelado">Cancelar</option></select></td></tr>)}</tbody></table></div><p className="muted">O envio do comprovante confirma a inscrição, mas somente marque como pagamento conferido após verificar o extrato bancário. Até 5.000 inscrições por consulta.</p></>
}
