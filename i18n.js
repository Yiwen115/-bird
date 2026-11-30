/* BirdScope bilingual UI — Traditional Chinese / English
 * Keeps species common names, scientific names, user notes and AI observation content intact.
 */
(() => {
  "use strict";
  const KEY = "birdscope_language_v1";
  const translations = {
    "BirdScope｜鳥類探索與觀察平台":"BirdScope | Bird Discovery & Observation",
    "辨識":"Identify","鳥世界":"Bird World","小遊戲":"Mini Games","開始辨識":"Start Identifying",
    "拍一張，認識牠":"Take a photo. Meet the bird.","上傳照片，馬上知道牠叫什麼名字。":"Upload a photo to discover the bird.",
    "上傳照片辨識":"Identify a Photo","翻翻鳥類圖鑑":"Explore the Bird Guide","往下滑":"Scroll down",
    "三步驟，":"Three steps,","鳥名馬上揭曉。":"discover the bird's name.",
    "拍下或選一張":"Take or choose a photo","清楚、完整的鳥照最準。":"Clear, full-body photos work best.",
    "比對外觀":"Analyze its features","羽色、嘴形、體型一起看。":"Compare plumage, bill shape and body size.",
    "看到中文名與資料":"Get the name and details","鳥名與簡單介紹，一眼就看懂。":"See the bird's name and a quick introduction.",
    "把照片拖到這裡":"Drop a photo here","或點一下選擇檔案，直接進入辨識":"or click to choose a file and identify it",
    "點一下，":"Tap a card,","翻開一隻鳥。":"meet a bird.","每張卡片背面，都藏著一個小知識。":"Every card hides a fun fact.",
    "猜猜看，":"Take a guess,","這是哪一種鳥？":"which bird is this?","還有更多可以玩。":"There's more to explore.",
    "鳥類圖鑑":"Bird Guide","搜尋中文名、英文名、學名":"Search common or scientific names",
    "AI 助理":"AI Assistant","問習性、棲地、食性":"Ask about behavior, habitat and diet",
    "分布地圖":"Distribution Map","看看鳥出現在哪裡":"Explore bird sightings",
    "觀察紀錄":"Field Journal","記下今天遇見的鳥":"Save your observations",
    "鳥鳴錄音":"Birdsong Recorder","留住現場聲音":"Capture the sounds around you",
    "任務與測驗":"Missions & Quiz","邊玩邊學":"Learn as you explore","抬頭，就會遇見。":"Look up. You'll find them.",
    "三大核心功能":"CORE FEATURES","回到首頁":"Home","01 數位紀錄工具":"01 FIELD TOOLS",
    "AI 自動辨識":"AI Identification","鳥種清單／圖鑑":"Bird Guide","觀察紀錄表":"Field Records",
    "鳥鳴聲景錄製":"Birdsong Recording","AI 鳥類研究助理":"AI Bird Assistant",
    "02 資料視覺化":"02 DATA VISUALIZATION","鳥類分布地圖":"Bird Distribution Map",
    "統計圖表分析":"Statistics & Charts","03 知識教材":"03 LEARNING",
    "圖鑑卡／尋寶／闖關":"Cards / Missions / Quiz","目前探索場域":"Current Region",
    "全球模式":"Global","匯出我的資料":"Export My Data","探索平台":"Explore",
    "首頁總覽":"Overview","公民科學模式":"Citizen Science",
    "全球鳥類圖鑑":"Global Bird Guide","搜尋鳥種、查看照片與物種資料。":"Search species, view photos and explore species information.",
    "探索超過數百種台灣鳥類，並連結全球鳥類資料":"Explore hundreds of Taiwan bird species and global records",
    "資料來自 TBN 台灣生物多樣性網絡與 iNaturalist；物種紀錄與照片保留原始來源。":"Data from TBN and iNaturalist. Species records and photos retain their original sources.",
    "TBN 台灣名錄 + iNaturalist 全球資料":"TBN Taiwan Checklist + iNaturalist",
    "搜尋鳥類":"Search Birds","依類型探索":"Explore by Type",
    "選擇分類以篩選台灣鳥類名錄":"Filter the Taiwan bird checklist by category",
    "全部鳥類":"All Birds","🇹🇼 台灣特有種":"Taiwan Endemics","保育類":"Protected Species",
    "猛禽":"Raptors","水鳥":"Waterbirds","鳴禽":"Songbirds","夜行性鳥類":"Nocturnal Birds",
    "正在準備鳥類圖鑑……":"Preparing the bird guide…",
    "台灣物種分類與保育資料：TBN API v2.6。全球物種、照片與觀察資料：iNaturalist。照片授權依各照片原始授權為準。":"Taiwan taxonomy and conservation data: TBN API v2.6. Global species, photos and observations: iNaturalist. Photo licenses remain with their original owners.",
    "AI 鳥類照片辨識":"AI Bird Photo Identification",
    "上傳鳥類照片，讓視覺模型分析可見特徵，提供可能物種與查證線索。":"Upload a bird photo. AI analyzes visible features and suggests possible species.",
    "上傳鳥類照片":"Upload a Bird Photo","點這裡選擇照片或檔案":"Click to choose a photo or file",
    "，也可以拖曳圖片到這裡":", or drag an image here",
    "支援 JPG、PNG、WEBP，建議 8MB 以下":"JPG, PNG and WEBP supported. Under 8 MB recommended",
    "補充觀察地點（選填）":"Observation Location (Optional)","✧ 開始 AI 辨識":"✧ Start AI Identification",
    "建議上傳清晰、完整的鳥類照片。":"For best results, upload a clear photo showing the whole bird.",
    "辨識分析結果":"Identification Results","等待照片":"Waiting for a photo",
    "等待上傳照片":"Upload a photo to begin","辨識完成後，這裡會顯示模型觀察到的特徵與可能鳥種。":"AI observations and possible species will appear here.",
    "鳥類 AI 助理":"AI Bird Assistant","查資料、問問題，也能整理自己的觀察。":"Explore bird knowledge, ask questions and organize your observations.",
    "尚未選擇鳥種":"No species selected","可從照片辨識帶入鳥種，或直接開始提問。":"Select a species from identification results or ask a question.",
    "帶入最近辨識":"Use Latest Identification","詢問鳥類問題":"Ask About Birds","清除對話":"Clear Chat",
    "這種鳥有哪些外觀特徵？":"What are this bird's key features?",
    "牠常出現在哪些棲地？":"Which habitats does it prefer?",
    "牠吃什麼、有哪些覓食行為？":"What does it eat and how does it forage?",
    "觀察時可以記錄哪些重點？":"What should I record in the field?",
    "想了解哪一種鳥？可以從上方問題開始。":"Curious about a bird? Try one of the suggested questions.",
    "送出":"Send","我的觀察備註":"My Field Notes",
    "記下現場看到的特徵、行為或想追蹤的問題。":"Record visible features, behavior or questions to follow up.",
    "自動儲存於此裝置":"Automatically saved on this device","複製備註":"Copy Notes",
    "全球生態觀察地圖":"Global Bird Observation Map",
    "整合個人 GPS 調查紀錄與公開觀察資料，查看鳥類在不同地區的分布。":"Explore bird distribution using your GPS field records and public observations.",
    "我的紀錄":"My Records","公開觀察資料":"Public Observations","⌖ 定位我的位置":"⌖ Locate Me",
    "地圖標記以使用者自行儲存的 GPS 紀錄為主。公開資料需另行載入。":"Map pins show your saved GPS records. Public observations can be loaded separately.",
    "數位生態調查紀錄":"Digital Field Journal","記錄鳥種、數量、時間與觀察地點。":"Record species, counts, time and location.",
    "新增觀察紀錄":"New Observation","本機儲存":"Local Storage",
    "鳥類名稱 *":"Bird Name *","學名（選填）":"Scientific Name (Optional)","觀察日期 *":"Date *",
    "觀察時間":"Time","數量 *":"Count *","調查方法":"Survey Method","一般觀察":"General Observation",
    "Point Count 定點計數":"Point Count","穿越線調查":"Transect Survey","巢位／行為觀察":"Nest / Behavior Observation",
    "聲音紀錄":"Sound Recording","行為":"Behavior","停棲":"Perching","覓食":"Foraging","飛行":"Flying",
    "鳴叫":"Calling","築巢":"Nesting","育雛":"Caring for Young","其他":"Other","天氣":"Weather",
    "晴":"Sunny","多雲":"Partly Cloudy","陰":"Cloudy","雨":"Rainy","霧":"Foggy",
    "觀察地點 *":"Location *","緯度":"Latitude","經度":"Longitude","棲地／備註":"Habitat / Notes",
    "⌖ 取得 GPS":"⌖ Get GPS","儲存觀察紀錄":"Save Observation",
    "資料預設儲存在目前瀏覽器。清除瀏覽器資料前，請先匯出備份。":"Data is stored in this browser. Export a backup before clearing browser data.",
    "Point Count 調查提示":"Point Count Field Tips","選擇固定觀察點並記錄 GPS。":"Choose a fixed observation point and record GPS coordinates.",
    "建議固定調查時間與觀察時長。":"Keep survey time and duration consistent.",
    "記錄可辨識鳥種、個體數量與行為。":"Record identifiable species, individual counts and behavior.",
    "避免重複計入同一個體，並註明不確定項目。":"Avoid double-counting individuals and note any uncertainty.",
    "科學調查提醒：未知鳥種可先記為「未知鳥種」，不要為了填表而猜測物種。":"Field note: use “Unknown bird” when unsure. Never guess a species just to complete the form.",
    "我的觀察清單":"My Observations","匯出 CSV ↓":"Export CSV ↓",
    "鳥鳴與環境聲景":"Birdsong & Soundscape","錄下鳥鳴與環境聲音，保存每次觀察。":"Record birdsong and environmental sounds to document each visit.",
    "聲景錄製器":"Soundscape Recorder","準備開始錄音":"Ready to record","● 開始錄音":"● Start Recording",
    "停止錄音":"Stop Recording","需允許瀏覽器使用麥克風。錄音檔僅保存在此裝置，請下載備份。":"Allow microphone access. Recordings are stored on this device; download them for backup.",
    "聲景紀錄欄位":"Soundscape Details","錄音地點":"Recording Location","聲音類型":"Sound Type",
    "晨間鳥鳴":"Morning Birdsong","鳥類鳴叫":"Bird Calls","昆蟲聲":"Insect Sounds",
    "水聲／風聲":"Water / Wind","混合環境聲":"Mixed Ambient Sounds","備註":"Notes",
    "聲音頻譜與自動鳥鳴辨識可作為後續擴充；本版先提供錄音、下載與紀錄管理。":"Sound analysis and automatic bird-call identification may be added later. This version supports recording, downloads and record management.",
    "我的聲景檔案":"My Soundscape Files","尚無錄音檔。":"No recordings yet.",
    "互動教材與探索任務":"Interactive Learning & Missions",
    "從鳥類知識卡、尋寶任務到知識闖關，把調查成果轉化為可學習的體驗。":"Turn field discoveries into learning experiences with bird cards, missions and quizzes.",
    "鳥類知識卡":"Bird Knowledge Cards","從外觀、食性、棲地、行為與鳴聲認識鳥類。":"Learn about appearance, diet, habitat, behavior and calls.",
    "開啟全球圖鑑 →":"Open Bird Guide →","生態尋寶任務":"Ecology Scavenger Hunt",
    "到觀察地點尋找鳥類線索，完成任務與觀察紀錄。":"Look for bird clues at your observation site and complete field tasks.",
    "開始探索任務 →":"Start Mission →","鳥類知識闖關":"Bird Knowledge Quiz",
    "用三道題目檢查你對鳥類與棲地的理解。":"Test your knowledge of birds and habitats with three questions.",
    "開始測驗 →":"Start Quiz →","QR Code 實境探索":"QR Code Field Explorer",
    "建立地點介紹或教材連結的 QR Code，供現場掃描。":"Create QR codes linking to location guides or learning materials.",
    "產生 QR Code →":"Generate QR Code →","AI 生態知識問答":"AI Ecology Q&A",
    "可詢問鳥類習性、棲地、Point Count 方法或聲景紀錄。AI 回答請再以可靠資料查證。":"Ask about bird behavior, habitats, Point Count methods or soundscape records.",
    "詢問 AI":"Ask AI","生態資料分析":"Ecology Data Insights",
    "以個人調查紀錄彙整鳥種數量、調查方法與場域分布。":"Summarize species counts, survey methods and site distribution from your records.",
    "觀察總筆數":"Total Records","鳥種豐富度":"Species Richness","個體總數":"Total Individuals",
    "場域數":"Sites","鳥種觀察數量":"Species Observations","依個體數":"By Individual Count",
    "調查方法分布":"Survey Methods","紀錄筆數":"Record Count",
    "調查場域與微棲地指標":"Sites & Microhabitat Indicators","雷達圖":"Radar Chart",
    "資料判讀提醒":"Data Interpretation","圖表僅根據你目前儲存在本機的觀察紀錄計算。樣本量不足時，不應將結果解讀為族群趨勢或正式物種分布。":"Charts are based only on records stored on this device. Small samples should not be interpreted as population trends or official distribution data.",
    "BirdScope · AI 全球鳥類智慧探索平台":"BirdScope · AI Bird Discovery Platform",
    "目前沒有可匯出的資料":"No data available to export","已刪除紀錄":"Record deleted",
    "已刪除錄音紀錄":"Recording deleted","觀察紀錄已儲存於此裝置":"Observation saved on this device",
    "已刪除":"Deleted","分析完成":"Analysis complete","請換張照片":"Please try another photo",
    "這張照片看起來不是鳥類":"This photo does not appear to show a bird",
    "請換一張能清楚看見鳥的照片，再試一次。":"Please try another photo that clearly shows a bird.",
    "照片觀察":"Photo Observation","可能是這些鳥":"Possible Matches",
    "相似度僅供候選排序參考。":"Similarity is for ranking reference only.",
    "暫時沒有找到合適的鳥種候選":"No suitable species candidates found",
    "請嘗試使用鳥體完整、對焦清楚且光線充足的照片重新辨識。":"Try again with a well-lit, focused photo showing the whole bird.",
    "帶入觀察紀錄":"Add to Field Records","詢問 AI 鳥類助理":"Ask the AI Bird Assistant",
    "選擇":"Select","選作觀察候選":"Use as Candidate","台灣地區物種參考":"Taiwan Species References",
    "資料庫參考":"Database Reference","已對照物種資料庫":"Matched with Species Database",
    "學名尚待資料庫核對":"Scientific name not yet verified",
    "查看原始物種頁面 ↗":"View Original Species Page ↗","詢問 AI 這種鳥":"Ask AI About This Bird",
    "物種資訊":"Species Details","已選擇":"Selected","已選擇作為觀察候選":"Selected as observation candidate",
    "全球熱門鳥種":"Popular Global Bird Species","台灣鳥類資料":"Taiwan Bird Data",
    "全球鳥類資料":"Global Bird Data","全部鳥類":"All Birds","載入更多台灣鳥種":"Load More Taiwan Birds",
    "載入更多全球鳥種":"Load More Global Birds","搜尋中文名、英文名或學名，例如：白頭翁 / owl / Urocissa caerulea":"Search common or scientific names, e.g. Light-vented Bulbul / owl",
    "已顯示":"Showing","筆含 GPS 的個人觀察紀錄。":" GPS-tagged personal records.",
    "目前沒有含 GPS 的個人紀錄。可先在調查表按「取得 GPS」或手動輸入座標。":"No GPS-tagged personal records yet. Use “Get GPS” in the field form or enter coordinates manually.",
    "公開資料載入失敗，請稍後重試。":"Could not load public data. Please try again later.",
    "正在載入地圖中心附近的公開鳥類觀察資料……":"Loading public bird observations near the map center…",
    "請先輸入問題":"Please enter a question","AI 回答中…":"AI is responding…",
    "正在整理生態知識…":"Preparing an answer…","目前沒有回答內容。":"No answer is available.",
    "請稍後再試":"Please try again later","複製備註":"Copy Notes",
    "哪一種鳥的叫聲像在敲木魚？":"Which bird makes a call like tapping a woodblock?",
    "哪一種鳥是台灣特有種？":"Which bird is endemic to Taiwan?",
    "遇到人會定格不動、假裝成樹枝的是？":"Which bird freezes and pretends to be a branch when approached?",
    "頭頂有一圈白羽毛的是？":"Which bird has a ring of white feathers on its head?",
    "全對！你是觀鳥高手 🎉":"Perfect! You're a birding expert 🎉",
    "再玩一次":"Play Again","去辨識真正的鳥":"Identify a Real Bird","下一題":"Next Question",
    "答對了！":"Correct!","再加油。":"Keep trying!","測驗完成！":"Quiz Complete!",
    "你的得分：":"Your score: ","刪除":"Delete","鳥種":"Species","日期":"Date","數量":"Count","調查方法":"Survey Method","地點":"Location","操作":"Actions",
    "尚無觀察紀錄。從「數位調查紀錄」開始新增第一筆資料。":"No observations yet. Add your first entry in Field Records.",
    "尚無調查紀錄，請先新增第一筆。":"No field records yet. Add your first entry.",
    "尚無學名，暫時無法配對照片":"No scientific name; unable to match a photo.",
    "目前沒有可用的代表照片":"No representative photo available.",
    "照片載入失敗":"Photo failed to load","照片來源：":"Photo credit: ",
    "正在錄音……":"Recording…","錄音已完成，可在下方下載":"Recording complete. Download it below.",
    "此瀏覽器不支援 GPS":"GPS is not supported by this browser",
    "無法取得 GPS：請確認定位權限":"Could not get GPS. Check location permissions.",
    "GPS 位置已填入":"GPS coordinates added",
    "無法使用麥克風，請確認網站為 HTTPS 並允許麥克風權限":"Microphone unavailable. Use HTTPS and allow microphone access.",
    "無法取得定位，請確認瀏覽器權限":"Could not get your location. Check browser permissions.",
    "無法開啟物種資料":"Could not open species details",
    "請輸入至少 2 個字的鳥類名稱。":"Enter at least two characters for a bird name.",
    "正在載入地圖中心附近的公開鳥類觀察資料……":"Loading public bird observations near the map center…",
    "公開資料載入失敗，請稍後重試。":"Could not load public data. Please try again later.",
    "正在整理生態知識…":"Preparing an answer…","AI 回答中…":"AI is responding…",
    "目前無法連線到 AI：":"Unable to connect to AI: ",
    "請先輸入網址或任務文字":"Enter a URL or mission text first.",
    "QR Code 套件載入失敗":"QR Code library failed to load",
    "觀察個體數":"Individuals Observed","調查紀錄筆數":"Number of Field Records",
    "原始資料 ↗":"Original Data ↗","查閱物種資料 ↗":"View Species Data ↗",
    "正在尋找物種照片":"Finding a species photo","未命名鳥種":"Unnamed species",
    "尚無錄音檔。":"No recordings yet."
"看":"Explore",
    "拍":"Meet",
    "一":"the",
    "張":"birds",
    "鳥":"!",
    "認":"Discover",
    "識":"them",
    "牠":".",
    "上傳照片，馬上知道牠叫什麼名字。":"Upload a photo and discover the bird.",
    "往下滑":"Scroll down",
    "點一下，":"Tap a card,",
    "翻開一隻鳥。":"meet a bird.",
    "每張卡片背面，都藏著一個小知識。":"Every card hides a fun fact.",
    "猜猜看，":"Take a guess,",
    "這是哪一種鳥？":"which bird is this?",
    "還有更多可以玩。":"There's more to explore.",
    "抬頭，就會遇見。":"Look up. You'll find them.",
    "白頭翁":"Light-vented Bulbul · 白頭翁",
    "臺灣藍鵲":"Taiwan Blue Magpie · 臺灣藍鵲",
    "五色鳥":"Taiwan Barbet · 五色鳥",
    "夜鷺":"Black-crowned Night Heron · 夜鷺",
    "小白鷺":"Little Egret · 小白鷺",
    "白頭翁 ✦ 麻雀 ✦ 紅嘴黑鵯 ✦ 綠繡眼 ✦ 臺灣藍鵲 ✦ 五色鳥 ✦ 黑冠麻鷺 ✦ 夜鷺 ✦ 大冠鷲 ✦ 翠鳥 ✦ ":"Light-vented Bulbul ✦ Eurasian Tree Sparrow ✦ Black Bulbul ✦ Japanese White-eye ✦ Taiwan Blue Magpie ✦ Taiwan Barbet ✦ Malayan Night Heron ✦ Black-crowned Night Heron ✦ Crested Serpent Eagle ✦ Common Kingfisher ✦ ",
    "照片已載入，按下辨識即可查看結果。":"Photo loaded. Start identification to view the results.",
    "正在辨識…":"Identifying…",
    "正在分析照片":"Analyzing photo",
    "請稍候，正在比對鳥類外觀與可能物種。":"Please wait while we analyze visible features and possible species.",
    "分析中":"Analyzing",
    "分類器候選：":"Classifier candidates:",
    "分類器目前沒有可用候選。":"The classifier returned no candidates.",
    "另一視覺模型候選：":"Additional vision model candidates:",
    "本次未取得足夠的照片特徵描述。":"Not enough visible photo details were available this time.",
    "測驗完成！":"Quiz complete!",
    "你的得分：":"Your score: ",
    "再加油。":"Keep trying!",
    "答對了！":"Correct!",
    "下一題":"Next Question",
    "再玩一次":"Play Again",
    "去辨識真正的鳥":"Identify a Real Bird",
    "尚無觀察紀錄。從「數位調查紀錄」開始新增第一筆資料。":"No observations yet. Add your first entry in Field Records.",
    "尚無調查紀錄，請先新增第一筆。":"No field records yet. Add your first entry.",
    "鳥種":"Species",
    "日期":"Date",
    "數量":"Count",
    "調查方法":"Survey Method",
    "地點":"Location",
    "操作":"Actions",
    "尚無學名，暫時無法配對照片":"No scientific name; unable to match a photo.",
    "目前沒有可用的代表照片":"No representative photo available.",
    "照片載入失敗":"Photo failed to load",
    "照片來源：":"Photo credit: ",
    "正在錄音……":"Recording…",
    "錄音已完成，可在下方下載":"Recording complete. Download it below.",
    "此瀏覽器不支援 GPS":"GPS is not supported by this browser",
    "無法取得 GPS：請確認定位權限":"Could not get GPS. Check location permissions.",
    "GPS 位置已填入":"GPS coordinates added",
    "無法使用麥克風，請確認網站為 HTTPS 並允許麥克風權限":"Microphone unavailable. Use HTTPS and allow microphone access.",
    "無法取得定位，請確認瀏覽器權限":"Could not get your location. Check browser permissions.",
    "無法開啟物種資料":"Could not open species details",
    "請輸入至少 2 個字的鳥類名稱。":"Enter at least two characters for a bird name.",
    "目前沒有可匯出的資料":"No data available to export",
    "尚無錄音檔。":"No recordings yet.",
    "已刪除紀錄":"Record deleted",
    "已刪除錄音紀錄":"Recording deleted",
    "觀察紀錄已儲存於此裝置":"Observation saved on this device",
    "照片觀察":"Photo Observation",
    "可能是這些鳥":"Possible Matches",
    "相似度僅供候選排序參考。":"Similarity is for ranking reference only.",
    "暫時沒有找到合適的鳥種候選":"No suitable species candidates found",
    "請嘗試使用鳥體完整、對焦清楚且光線充足的照片重新辨識。":"Try again with a well-lit, focused photo showing the whole bird.",
    "台灣鳥類名錄":"Taiwan Bird Checklist",
    "全球物種資料":"Global Species Data",
    "正在載入……":"Loading…",
    "載入失敗":"Loading failed",
    "目前位置":"Current Location",
    "未填地點":"Location not provided",
    "無備註":"No notes",
    "全球模式":"Global Mode",
    "未分類":"Uncategorized",
    "待確認鳥種":"Unconfirmed Species",
    "中文名待確認":"Common name pending verification",
    "互動教材":"Interactive Learning Materials",
    "數位調查紀錄":"Digital Field Records",
    "鳥鳴聲景":"Birdsong Soundscape",
    "生態數據分析":"Ecology Data Analysis",
    "全球生態地圖":"Global Ecology Map",
    "地圖尚未載入":"Map has not loaded yet",
    "台灣特有種":"Taiwan Endemic Species",
    "增加照片解析度":"Increase photo resolution",
    "只記錄最漂亮的鳥":"Only record the most beautiful birds",
    "直接當作正式調查結果":"Treat it as an official survey result",
    "固定觀察點並標準化時間與方法":"Use a fixed observation point and standardized time and method",
    "判斷鳥的年齡":"Determine the bird's age",
    "固定觀察點與標準化調查條件，才能比較不同時間或地點的資料。":"A fixed observation point and standardized survey conditions allow comparisons across times and locations.",
    "AI 照片辨識顯示一種可能鳥種後，應該怎麼做？":"What should you do after AI suggests a possible bird species?",
    "AI 結果是候選判讀，仍需由觀察者查證，避免錯誤資料進入資料庫。":"AI results are suggestions. Verify them before adding records to avoid incorrect data.",
    "GPS 可讓物種觀察資料具有空間脈絡，支援地圖與棲地分析。":"GPS adds spatial context to species observations and supports mapping and habitat analysis.",
    "GPS 座標在生態調查中的主要用途是？":"What is the main use of GPS coordinates in ecological surveys?",
    "鳥類 Point Count 定點計數，最重要的原則是？":"What is the most important principle of bird point counts?",
"白頭翁":"Light-vented Bulbul · 白頭翁",
    "麻雀":"Eurasian Tree Sparrow · 麻雀",
    "紅嘴黑鵯":"Black Bulbul · 紅嘴黑鵯",
    "綠繡眼":"Japanese White-eye · 綠繡眼",
    "臺灣藍鵲":"Taiwan Blue Magpie · 臺灣藍鵲",
    "五色鳥":"Taiwan Barbet · 五色鳥",
    "黑冠麻鷺":"Malayan Night Heron · 黑冠麻鷺",
    "夜鷺":"Black-crowned Night Heron · 夜鷺",
    "大冠鷲":"Crested Serpent Eagle · 大冠鷲",
    "翠鳥":"Common Kingfisher · 翠鳥",
    "小白鷺":"Little Egret · 小白鷺",
    "大白鷺":"Great Egret · 大白鷺",
    "家燕":"Barn Swallow · 家燕",
    "紅冠水雞":"Common Moorhen · 紅冠水雞",
    "珠頸斑鳩":"Spotted Dove · 珠頸斑鳩",
    "烏頭翁":"Taiwan Bulbul · 烏頭翁",
    "白腹秧雞":"White-breasted Waterhen · 白腹秧雞",
    "黃頭鷺":"Eastern Cattle Egret · 黃頭鷺",
    "蒼鷺":"Grey Heron · 蒼鷺",
    "綠頭鴨":"Mallard · 綠頭鴨",
    "藍孔雀":"Indian Peafowl · 藍孔雀",
    "領角鴞":"Collared Scops Owl · 領角鴞",
    "灰林鴞":"Tawny Owl · 灰林鴞",
    "長尾縫葉鶯":"Common Tailorbird · 長尾縫葉鶯",
    "山紅頭":"Rufous-capped Babbler · 山紅頭",
    "臺灣青背山雀":"Green-backed Tit · 臺灣青背山雀",
    "鵲鴝":"Oriental Magpie-Robin · 鵲鴝",
    "白胸翡翠":"White-throated Kingfisher · 白胸翡翠",
    "黑領椋鳥":"Black-collared Starling · 黑領椋鳥",
    "紅耳鵯":"Red-whiskered Bulbul · 紅耳鵯",
    "灰喜鵲":"Azure-winged Magpie · 灰喜鵲",
    "喜鵲":"Oriental Magpie · 喜鵲",
    "冠藍鴉":"Blue Jay · 冠藍鴉",
    "北美紅雀":"Northern Cardinal · 北美紅雀",
    "歐亞知更鳥":"European Robin · 歐亞知更鳥",
    "藍松鴉":"Blue Jay · 藍松鴉",
    "大紅鸛":"Greater Flamingo · 大紅鸛",
    "疣鼻天鵝":"Mute Swan · 疣鼻天鵝",
    "鸕鶿":"Great Cormorant · 鸕鶿",
    "金背鳩":"Oriental Turtle Dove · 金背鳩",
    "野鴿":"Rock Pigeon · 野鴿",
    "白尾八哥":"Javan Myna · 白尾八哥",
    "黑鶇":"Common Blackbird · 黑鶇",
    "烏鶇":"Common Blackbird · 烏鶇",
"AI 最可能辨識結果":"AI's Best Match",
    "其他可能物種":"Other Possible Matches",
    "以下為 AI 參考的其他可能物種，無須手動選擇。":"Other possible matches from the AI. No selection is needed.",
    "本次沒有取得可用的照片觀察描述。":"No usable photo description was available this time.",
    "YiWen 的愛":"YiWen's Love",
    "偷偷藏在 BirdScope 裡的一點點心意。":"A little love hidden inside BirdScope.",
    "收集 5 顆愛心，讓小鳥帶著愛出發吧！":"Collect five hearts and send this little bird off with love!",
    "開始收集愛心":"Collect Hearts",
    "再玩一次":"Play Again",
    "把愛送給每一隻遇見的鳥 ♡":"Sending love to every bird you meet ♡",
    "觀察紀錄":"Field Journal",
    "辨識":"Identify",
    "鳥世界":"Bird World",
    "最可能的辨識結果":"Best AI Match",
    "無須手動選擇":"No manual selection needed",
"A LITTLE SECRET FOR YOU":"一個小小的秘密",
    " / 5 hearts":" / 5 顆愛心",
    "Collect a heart":"收集一顆愛心",
    "Close":"關閉",
    "Made with love · BirdScope":"用愛製作 · BirdScope",
    "AI 最可能辨識結果":"AI's Best Match",
    "其他可能物種":"Other Possible Matches",
    "以下為 AI 參考的其他可能物種，無須手動選擇。":"Other possible matches from the AI. No selection is needed.",
    "本次沒有取得可用的照片觀察描述。":"No usable photo description was available this time.",
    "YiWen 的愛":"YiWen's Love",
    "偷偷藏在 BirdScope 裡的一點點心意。":"A little love hidden inside BirdScope.",
    "收集 5 顆愛心，讓小鳥帶著愛出發吧！":"Collect five hearts and send this little bird off with love!",
    "開始收集愛心":"Collect Hearts",
    "把愛送給每一隻遇見的鳥 ♡":"Sending love to every bird you meet ♡",
  };

  const attrs = {
    "placeholder": {
      "例如：淡江大學、台灣新北市":"e.g. Tamkang University, New Taipei City",
      "搜尋中文名、英文名或學名，例如：白頭翁 / owl / Urocissa caerulea":"Search common or scientific names, e.g. Light-vented Bulbul / owl",
      "輸入你的問題…":"Ask a question…",
      "例如：在校園樹叢看到兩隻，胸口偏白，持續鳴叫…":"e.g. Saw two birds in campus shrubs, pale chest, calling repeatedly…",
      "國家／城市／校園／微棲地":"Country / city / campus / microhabitat",
      "例如：白頭翁":"e.g. Light-vented Bulbul",
      "例如：校園林帶、樹冠層，觀察到三隻個體……":"e.g. Campus woodland, canopy layer, three individuals observed…"
    },
    "title": {"個人紀錄":"My Records"},
    "aria-label": {"BirdScope 首頁":"BirdScope Home","拖曳或點擊上傳照片":"Drop or click to upload a photo"}
  };

  function getLanguage(){ return localStorage.getItem(KEY)==="en" ? "en" : "zh-Hant"; }
  function translateNode(node, lang){
    if(!node || node.nodeType!==Node.TEXT_NODE) return;
    const raw=node.nodeValue;
    const trimmed=raw.trim();
    if(!trimmed) return;
    if(lang==="en"){
      const value=translations[trimmed];
      if(value) node.nodeValue=raw.replace(trimmed,value);
    } else {
      const original=Object.keys(translations).find(key=>translations[key]===trimmed);
      if(original) node.nodeValue=raw.replace(trimmed,original);
    }
  }
  function translateAttributes(root, lang){
    const elements=[root,...(root.querySelectorAll?root.querySelectorAll("*"):[])].filter(Boolean);
    elements.forEach(el=>{
      ["placeholder","title","aria-label"].forEach(attr=>{
        const val=el.getAttribute?.(attr); if(!val)return;
        const dict=attrs[attr]||{};
        if(lang==="en" && dict[val]) el.setAttribute(attr,dict[val]);
        else if(lang!=="en"){
          const back=Object.keys(dict).find(k=>dict[k]===val); if(back)el.setAttribute(attr,back);
        }
      });
    });
  }
  function applyLanguage(lang){
    lang=lang==="en"?"en":"zh-Hant";
    localStorage.setItem(KEY,lang);
    document.documentElement.lang=lang;
    document.title=lang==="en"?"BirdScope | Bird Discovery & Observation":"BirdScope｜鳥類探索與觀察平台";
    document.querySelectorAll("[data-language-select]").forEach(el=>{el.value=lang;});
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode()))translateNode(node,lang);
    translateAttributes(document.body,lang);
    document.body.classList.toggle("language-en",lang==="en");
    window.dispatchEvent(new CustomEvent("birdscope:languagechange",{detail:{language:lang}}));
  }
  window.BirdScopeI18n={getLanguage,applyLanguage,t: (zh,en)=>getLanguage()==="en"?en:zh};

  function addSelectors(){
    const make=()=>{
      const wrap=document.createElement("div");
      wrap.className="language-switch";
      wrap.innerHTML='<button class="language-globe" type="button" aria-label="Change language" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"></path></svg></button><div class="language-menu" hidden><button type="button" data-lang="zh-Hant">繁體中文 <span>✓</span></button><button type="button" data-lang="en">English <span>✓</span></button></div>';
      const trigger=wrap.querySelector(".language-globe"),menu=wrap.querySelector(".language-menu");
      const sync=()=>wrap.querySelectorAll("[data-lang]").forEach(b=>{b.classList.toggle("is-active",b.dataset.lang===getLanguage());b.querySelector("span").style.visibility=b.dataset.lang===getLanguage()?"visible":"hidden";});
      trigger.addEventListener("click",e=>{e.stopPropagation();const open=menu.hidden;document.querySelectorAll(".language-menu").forEach(m=>m.hidden=true);menu.hidden=!open;trigger.setAttribute("aria-expanded",String(open));});
      wrap.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>{applyLanguage(b.dataset.lang);menu.hidden=true;trigger.setAttribute("aria-expanded","false");sync();}));
      sync();return wrap;
    };
    const nav=document.querySelector(".kl-nav nav");
    if(nav&&!nav.parentElement.querySelector(".language-switch"))nav.after(make());
    const actions=document.querySelector(".top-actions");
    if(actions&&!actions.querySelector(".language-switch"))actions.prepend(make());
    if(!document.documentElement.dataset.languageOutsideHandler){
      document.addEventListener("click",()=>document.querySelectorAll(".language-menu").forEach(m=>m.hidden=true));
      document.documentElement.dataset.languageOutsideHandler="1";
    }
  }

  const observer=new MutationObserver(records=>{
    const lang=getLanguage();
    for(const record of records){
      record.addedNodes.forEach(node=>{
        if(node.nodeType===Node.TEXT_NODE)translateNode(node,lang);
        else if(node.nodeType===Node.ELEMENT_NODE){
          const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let text;
          while((text=walker.nextNode()))translateNode(text,lang);
          translateAttributes(node,lang);
        }
      });
    }
  });
  function init(){
    const style=document.createElement("style");
    style.textContent=".language-switch{position:relative;display:inline-flex;align-items:center;z-index:1000}.language-globe{width:38px;height:38px;display:grid;place-items:center;border:1px solid rgba(100,120,105,.22);border-radius:50%;background:rgba(255,255,255,.76);color:#244638;cursor:pointer;transition:background .2s,transform .2s,box-shadow .2s;box-shadow:0 3px 12px rgba(35,65,48,.06)}.language-globe:hover{background:#fff;transform:translateY(-1px);box-shadow:0 6px 18px rgba(35,65,48,.12)}.language-globe svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round}.language-menu{position:absolute;right:0;top:calc(100% + 9px);min-width:158px;padding:6px;border:1px solid rgba(55,85,65,.12);border-radius:15px;background:rgba(255,255,255,.97);box-shadow:0 14px 36px rgba(25,45,32,.15);backdrop-filter:blur(14px)}.language-menu[hidden]{display:none}.language-menu button{width:100%;display:flex;align-items:center;justify-content:space-between;gap:18px;border:0;border-radius:10px;padding:10px 12px;background:transparent;color:#284637;font-family:inherit;font-size:13px;font-weight:500;text-align:left;cursor:pointer}.language-menu button:hover,.language-menu button.is-active{background:#eef4ee}.language-menu button span{color:#477b59;font-weight:700}.top-actions .language-switch{margin-right:8px}.kl-nav .language-switch{margin-left:auto}@media(max-width:640px){.language-globe{width:35px;height:35px}.top-actions .language-switch{margin-right:2px}.top-actions .status-pill{display:none}}";
    document.head.appendChild(style);
    addSelectors();
    applyLanguage(getLanguage());
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();