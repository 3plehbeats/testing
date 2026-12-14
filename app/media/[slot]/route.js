import {db,content} from '../../db'
import {photos} from '../../photos'
export async function GET(request,{params}){
 const {slot}=await params
 if(!photos(content())[slot]?.custom)return new Response(null,{status:404})
 const row=db().prepare('SELECT bytes FROM photos WHERE slot=?').get(slot)
 return new Response(row.bytes,{headers:{'Content-Type':'image/webp','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})
}
