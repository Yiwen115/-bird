const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...CORS,"Content-Type":"application/json; charset=utf-8"}});
export default {
 async fetch(request,env){
  if(request.method==='OPTIONS')return new Response(null,{headers:CORS});
  const url=new URL(request.url);
  if(url.pathname==='/api/health')return json({ok:true,service:'BirdScope AI Worker',aiBinding:!!env.AI,birdClassifierConfigured:!!env.BIRD_CLASSIFIER_URL,models:{vision:'@cf/moondream/moondream3.1-9B-A2B',text:'@cf/google/gemma-4-26b-a4b-it',birdClassifier:env.BIRD_CLASSIFIER_URL?'external-dedicated-classifier':'not-configured'}});
  if(url.pathname==='/api/taiwan/birds'&&request.method==='GET'){
   try{
    const first=new URL('https://www.tbn.org.tw/api/v26/taxon');
    first.searchParams.set('taxonGroup','birds');
    first.searchParams.set('limit','1000');
    let nextUrl=first.toString(),pages=0,rawTotal=0;
    const all=[];
    while(nextUrl&&pages<5){
     const pageUrl=new URL(nextUrl);
     if(pageUrl.hostname!=='www.tbn.org.tw')throw new Error('TBN 分頁網址不合法');
     const response=await fetch(pageUrl.toString(),{headers:{'Accept':'application/json','User-Agent':'BirdScope/1.0'}});
     if(!response.ok)throw new Error('TBN API HTTP '+response.status);
     const payload=await response.json();
     if(!Array.isArray(payload.data))throw new Error('TBN 回傳格式不正確');
     all.push(...payload.data);
     rawTotal=Number(payload.meta?.total??all.length);
     nextUrl=payload.links?.next||null;
     pages++;
    }
    const results=all.filter(x=>x.taxonRank==='種').map(x=>({
     id:x.taxonUUID||null,name:x.vernacularName||'未提供中文名',
     scientificName:x.simplifiedScientificName||'',rank:x.taxonRank||'',
     family:x.family||'',order:x.order||'',genus:x.genus||'',
     endemism:x.endemism||null,nativeness:x.nativeness||null,
     protectedStatusTW:x.protectedStatusTW||null,
     categoryRedlistTW:x.categoryRedlistTW||null,categoryIUCN:x.categoryIUCN||null,
     sourceUrl:x.taxonUUID?'https://www.tbn.org.tw/taxa/'+x.taxonUUID:null
    }));
    return json({ok:true,source:'Taiwan Biodiversity Network (TBN) API v2.6',
     total:results.length,rawTotal,loadedPages:pages,hasMore:Boolean(nextUrl),results});
   }catch(e){return json({error:'台灣鳥類清單暫時無法載入：'+(e?.message||'未知錯誤')},502)}
  }
  if(url.pathname==='/api/taiwan/species'&&request.method==='GET'){
   const q=String(url.searchParams.get('q')||'').trim().slice(0,100);
   if(q.length<2)return json({error:'請輸入至少 2 個字的鳥類名稱。'},400);
   try{
    const api=new URL('https://www.tbn.org.tw/api/v26/taxon');
    api.searchParams.set('name',q);
    api.searchParams.set('taxonGroup','birds');
    api.searchParams.set('limit','30');
    const response=await fetch(api.toString(),{headers:{'Accept':'application/json','User-Agent':'BirdScope/1.0'}});
    if(!response.ok)throw new Error('TBN API HTTP '+response.status);
    const payload=await response.json();
    const results=Array.isArray(payload.data)?payload.data:[];
    return json({ok:true,source:'Taiwan Biodiversity Network (TBN) API v2.6',count:Number(payload.meta?.total??results.length),results:results.map(x=>({
     id:x.taxonUUID||null,
     name:x.vernacularName||'未提供中文名',
     scientificName:x.simplifiedScientificName||'',
     rank:x.taxonRank||'',
     family:x.family||'',
     order:x.order||'',
     endemism:x.endemism||null,
     nativeness:x.nativeness||null,
     protectedStatusTW:x.protectedStatusTW||null,
     categoryRedlistTW:x.categoryRedlistTW||null,
     categoryIUCN:x.categoryIUCN||null,
     sourceUrl:x.taxonUUID?'https://www.tbn.org.tw/taxa/'+x.taxonUUID:null
    }))});
   }catch(e){return json({error:'台灣鳥類資料庫暫時無法連線：'+(e?.message||'未知錯誤')},502)}
  }
  if(url.pathname==='/api/identify'&&request.method==='POST'){
   if(!env.AI)return json({error:'尚未設定 Workers AI Binding（AI）。請依 README 完成設定並重新部署。'},503);
   try{
    const body=await request.json();const image=body.image;
    if(typeof image!=='string'||!image.startsWith('data:image/'))return json({error:'請提供 base64 圖片資料。'},400);
    if(image.length>12_000_000)return json({error:'圖片太大，請壓縮至 8MB 以下。'},413);
    // Optional dedicated bird classifier. The endpoint must return
    // { candidates: [{ scientificName, commonName, score, taxonId? }] }.
    // Keep its token in a Worker secret; never expose it to the browser.
    let classifier={available:false,status:'not_configured',candidates:[]};
    if(env.BIRD_CLASSIFIER_URL){
     try{
      const headers={'Content-Type':'application/json'};
      if(env.BIRD_CLASSIFIER_TOKEN)headers.Authorization='Bearer '+env.BIRD_CLASSIFIER_TOKEN;
      const response=await fetch(env.BIRD_CLASSIFIER_URL,{
       method:'POST',headers,body:JSON.stringify({image,location:String(body.location||'').slice(0,160),topK:5}),
       signal:AbortSignal.timeout(25000)
      });
      if(!response.ok)throw new Error('分類服務 HTTP '+response.status);
      const payload=await response.json();
      const candidates=Array.isArray(payload.candidates)?payload.candidates.slice(0,5).map(c=>({
       scientificName:String(c.scientificName||'').slice(0,120),
       commonName:String(c.commonName||'').slice(0,100),
       score:Number.isFinite(Number(c.score))?Math.max(0,Math.min(1,Number(c.score))):null,
       taxonId:c.taxonId?String(c.taxonId).slice(0,80):null
      })).filter(c=>c.scientificName||c.commonName):[];
      const allowedStatuses=['ready','empty','model_not_configured'];
      const reportedStatus=allowedStatuses.includes(payload.status)?payload.status:'empty';
      classifier={
       available:candidates.length>0,
       status:candidates.length?'ready':reportedStatus,
       candidates,
       ...(typeof payload.message==='string'?{message:payload.message.slice(0,240)}:{})
      };
     }catch(e){classifier={available:false,status:'unavailable',candidates:[],error:String(e?.message||e).slice(0,180)};}
    }
    const visionModel='@cf/moondream/moondream3.1-9B-A2B';
    const prompt=`請用繁體中文分析這張照片。任務是鳥類生態觀察：1.先判斷畫面是否有鳥類；2.描述可見的體型、羽色、嘴形、腳、姿態及其他辨識特徵；3.不要自行編造物種名稱或信心百分比；4.說明照片是否清楚、是否有多隻鳥及需要補充哪些角度；5.提醒使用者這不是正式物種鑑定。觀察地點：${String(body.location||'未提供').slice(0,160)}。請分段回答。`;
    let vision=await env.AI.run(visionModel,{task:'query',image,question:prompt,reasoning:false,max_tokens:900,temperature:0.2});
    // Workers AI may return an empty/non-string field; never display {} as a successful analysis.
    let answerText=typeof vision==='string'?vision:
      (typeof vision?.answer==='string'?vision.answer:
      typeof vision?.caption==='string'?vision.caption:
      typeof vision?.response==='string'?vision.response:
      typeof vision?.output_text==='string'?vision.output_text:
      typeof vision?.reasoning?.text==='string'?vision.reasoning.text:'');
    if(!answerText.trim()){
     vision=await env.AI.run(visionModel,{task:'caption',image,caption_length:'long',max_tokens:900,temperature:0.2});
     answerText=typeof vision==='string'?vision:
      (typeof vision?.caption==='string'?vision.caption:
      typeof vision?.answer==='string'?vision.answer:
      typeof vision?.response==='string'?vision.response:'');
    }
    if(!answerText.trim())throw new Error('視覺模型目前沒有回傳可讀的分析文字，請稍後重試或換一張清晰照片。');
    return json({ok:true,model:visionModel,answer:answerText,classifier});
   }catch(e){return json({error:'Workers AI 辨識服務發生錯誤：'+(e?.message||'未知錯誤')},502)}
  }
  if(url.pathname==='/api/chat'&&request.method==='POST'){
   if(!env.AI)return json({error:'尚未設定 Workers AI Binding（AI）。'},503);
   try{
    const body=await request.json();
    const prompt=String(body.message||'').slice(0,4000);
    if(!prompt)return json({error:'請輸入問題。'},400);
    const context=body.context&&typeof body.context==='object'?body.context:null;
    const system='你是 BirdScope 全球鳥類生態研究助理。請用繁體中文回答，提供科學、謹慎且易懂的鳥類知識。使用者可能提供照片辨識候選結果，必須明確區分模型猜測與已確認事實；不能把候選種當成確定鑑定。可以回答棲地、食性、繁殖、遷徙、外觀、行為及生態調查方法。不可捏造分布、數據或文獻；不確定時明說，並建議查證。若可提供來源方向，優先建議 iNaturalist、BirdLife International、eBird/Cornell Lab 等。';
    const history=Array.isArray(body.history)?body.history.slice(-12).filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,3000)})):[];
    const messages=[{role:'system',content:system+(context?'\\n目前研究鳥種：'+String(context.species||'待確認').slice(0,100)+'\\n辨識上下文：'+String(context.detail||'').slice(0,3000):'')}];
    if(history.length){for(const m of history)messages.push(m);if(messages[messages.length-1].role!=='user')messages.push({role:'user',content:prompt})}
    else messages.push({role:'user',content:prompt});
    const out=await env.AI.run('@cf/google/gemma-4-26b-a4b-it',{messages,chat_template_kwargs:{enable_thinking:false}});
    return json({ok:true,model:'@cf/google/gemma-4-26b-a4b-it',answer:out.choices?.[0]?.message?.content||out.response||JSON.stringify(out)});
   }catch(e){return json({error:'AI 問答服務發生錯誤：'+(e?.message||'未知錯誤')},502)}
  }
  return json({error:'Not found',routes:['GET /api/health','GET /api/taiwan/birds','GET /api/taiwan/species?q=鳥名','POST /api/identify','POST /api/chat']},404);
 }
};
