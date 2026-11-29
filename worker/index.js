const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...CORS,"Content-Type":"application/json; charset=utf-8"}});
export default {
 async fetch(request,env){
  if(request.method==='OPTIONS')return new Response(null,{headers:CORS});
  const url=new URL(request.url);
  if(url.pathname==='/api/health')return json({ok:true,service:'BirdScope AI Worker',aiBinding:!!env.AI,models:{vision:'@cf/moondream/moondream3.1-9B-A2B',text:'@cf/google/gemma-4-26b-a4b-it'}});
  if(url.pathname==='/api/identify'&&request.method==='POST'){
   if(!env.AI)return json({error:'尚未設定 Workers AI Binding（AI）。請依 README 完成設定並重新部署。'},503);
   try{
    const body=await request.json();const image=body.image;
    if(typeof image!=='string'||!image.startsWith('data:image/'))return json({error:'請提供 base64 圖片資料。'},400);
    if(image.length>12_000_000)return json({error:'圖片太大，請壓縮至 8MB 以下。'},413);
    const answer=await env.AI.run('@cf/moondream/moondream3.1-9B-A2B',{task:'query',image,question:`請用繁體中文分析這張照片。任務是鳥類生態觀察：1.先判斷畫面是否有鳥類；2.描述可見的體型、羽色、嘴形、腳、姿態及其他辨識特徵；3.列出最多三個可能物種（若無法可靠判斷，請明確說未知，不要猜測）；4.說明需要哪些角度、地點或聲音資訊才能確認；5.提醒使用者這不是正式物種鑑定。觀察地點：${String(body.location||'未提供').slice(0,160)}。請分段回答，勿捏造信心百分比。`,reasoning:false,max_tokens:900,temperature:0.2});
    return json({ok:true,model:'@cf/moondream/moondream3.1-9B-A2B',answer:answer.answer||answer.caption||JSON.stringify(answer)});
   }catch(e){return json({error:'Workers AI 辨識服務發生錯誤：'+(e?.message||'未知錯誤')},502)}
  }
  if(url.pathname==='/api/chat'&&request.method==='POST'){
   if(!env.AI)return json({error:'尚未設定 Workers AI Binding（AI）。'},503);
   try{const body=await request.json();const prompt=String(body.message||'').slice(0,4000);if(!prompt)return json({error:'請輸入問題。'},400);const out=await env.AI.run('@cf/google/gemma-4-26b-a4b-it',{messages:[{role:'system',content:'你是 BirdScope 全球鳥類生態教育助理。請用繁體中文回答，提供科學且謹慎的鳥類、生態調查、Point Count、GPS、聲景與棲地知識。若資料不足，請明確說明不確定，不可捏造物種分布或調查數據。提醒使用者 AI 建議需查證。'},{role:'user',content:prompt}],chat_template_kwargs:{enable_thinking:false}});return json({ok:true,model:'@cf/google/gemma-4-26b-a4b-it',answer:out.choices?.[0]?.message?.content||out.response||JSON.stringify(out)})}catch(e){return json({error:'AI 問答服務發生錯誤：'+(e?.message||'未知錯誤')},502)}
  }
  return json({error:'Not found',routes:['GET /api/health','POST /api/identify','POST /api/chat']},404);
 }
};
