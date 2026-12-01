import {db} from './server';
export async function abertas(){const {data,error}=await db().from('evento_config').select('abertas').eq('id',1).single();if(error)throw error;return data.abertas===true;}
