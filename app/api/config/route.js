import {abertas} from '../../../lib/config';
import {json} from '../../../lib/server';
export const dynamic='force-dynamic';
export async function GET(){try{return json({abertas:await abertas()})}catch{return json({erro:'Não foi possível consultar a disponibilidade.'},503)}}
