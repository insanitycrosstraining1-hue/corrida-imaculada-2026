create table if not exists public.evento_config (id integer primary key check (id=1), abertas boolean not null default true);
alter table public.evento_config enable row level security;
insert into public.evento_config(id,abertas) values (1,true) on conflict (id) do nothing;
create or replace function public.verificar_inscricoes_abertas() returns trigger language plpgsql set search_path=public as $$
begin
 if not coalesce((select abertas from public.evento_config where id=1 for share),false) then
  raise exception 'INSCRICOES_ENCERRADAS' using errcode='P0001';
 end if;
 return new;
end; $$;
drop trigger if exists controle_inscricoes on public.inscricoes;
create trigger controle_inscricoes before insert on public.inscricoes for each row execute function public.verificar_inscricoes_abertas();
