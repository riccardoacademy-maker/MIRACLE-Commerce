import {SignJWT,jwtVerify} from "jose";
import {cookies} from "next/headers";
export type Session={id:string;email:string;name:string;role:"admin"|"user"};
const COOKIE="miracle_session";
const secret=()=>new TextEncoder().encode(process.env.APP_SECRET||"change-this-miracle-secret");
export async function setSession(data:Session){
  const token=await new SignJWT(data).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(secret());
  const store=await cookies();
  store.set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:604800});
}
export async function clearSession(){const store=await cookies();store.set(COOKIE,"",{httpOnly:true,path:"/",maxAge:0})}
export async function getSession():Promise<Session|null>{
  try{const store=await cookies();const token=store.get(COOKIE)?.value;if(!token)return null;const {payload}=await jwtVerify(token,secret());return payload as unknown as Session}catch{return null}
}
