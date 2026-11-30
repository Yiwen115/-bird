const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const VISION_MODEL = "@cf/moondream/moondream3.1-9B-A2B";
const TEXT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const DEFAULT_NYCKEL_FUNCTION_ID = "ma2l6fe81f51o4ue";
const BUILD_VERSION = "bird-calls-debug-07ad5bb";

const TAIWAN_BLUE_MAGPIE = {
  id: "tw-curated-urocissa-caerulea",
  name: "臺灣藍鵲",
  scientificName: "Urocissa caerulea",
  rank: "種",
  family: "Corvidae",
  order: "Passeriformes",
  genus: "Urocissa",
  endemism: "臺灣特有種",
  nativeness: "臺灣特有",
  protectedStatusTW: "其他應予保育之野生動物（III）",
  categoryIUCN: null,
  sourceUrl: "https://www.forest.gov.tw/file/68920"
};

function isGenericMagpie(candidate) {
  const name = String(candidate?.commonName || candidate?.scientificName || "")
    .trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  return ["magpie", "magpies", "喜鵲", "鵲"].includes(name);
}

function buildRegionalSpeciesSuggestions(candidates, location) {
  const isTaiwanLocation = /臺灣|台灣|taiwan|淡江|新北|台北|臺北|板橋|桃園|新竹|台中|臺中|台南|臺南|高雄/i.test(String(location || ""));
  if (!isTaiwanLocation || !candidates.some(isGenericMagpie)) return [];
  return [{
    name: "臺灣藍鵲",
    englishName: "Taiwan Blue Magpie",
    scientificName: "Urocissa caerulea",
    family: "鴉科（Corvidae）",
    endemic: true,
    note: "臺灣特有種；成鳥頭、頸及上胸黑色，身體藍色，嘴與腳紅色，中央尾羽特長且尾端白色。需由照片特徵核對，並非 Nyckel 已確認的物種。",
    sourceUrl: "https://www.forest.gov.tw/file/68920"
  }, {
    name: "喜鵲",
    englishName: "Oriental Magpie",
    scientificName: "Pica serica",
    family: "鴉科（Corvidae）",
    endemic: false,
    note: "臺灣亦有紀錄的引進種；需依照片特徵與分布資料另行確認。",
    sourceUrl: "https://www.bird.org.tw/sites/default/files/field/file/download/2023%E5%B9%B4%E8%87%BA%E7%81%A3%E9%B3%A5%E9%A1%9E%E5%90%8D%E9%8C%84%2020240624%E4%BF%AE%E6%AD%A3_0.pdf"
  }, {
    name: "樹鵲",
    englishName: "Gray Treepie",
    scientificName: "Dendrocitta formosae",
    family: "鴉科（Corvidae）",
    endemic: false,
    note: "臺灣常見鴉科鳥類之一；外觀與臺灣藍鵲不同，仍需依照片核對。",
    sourceUrl: "https://www.bird.org.tw/sites/default/files/field/file/download/2023%E5%B9%B4%E8%87%BA%E7%81%A3%E9%B3%A5%E9%A1%9E%E5%90%8D%E9%8C%84%2020240624%E4%BF%AE%E6%AD%A3_0.pdf"
  }];
}

let nyckelTokenCache = null;
let nyckelTokenExpiresAt = 0;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate", "Pragma": "no-cache", "Expires": "0" }
  });
}

function errorMessage(error) {
  return String(error?.message || error || "未知錯誤").slice(0, 500);
}

function isNyckelConfigured(env) {
  return Boolean(env.NYCKEL_CLIENT_ID && env.NYCKEL_CLIENT_SECRET &&
    (env.NYCKEL_FUNCTION_ID || DEFAULT_NYCKEL_FUNCTION_ID));
}

async function getNyckelToken(env) {
  if (nyckelTokenCache && Date.now() < nyckelTokenExpiresAt - 60000) return nyckelTokenCache;
  if (!env.NYCKEL_CLIENT_ID || !env.NYCKEL_CLIENT_SECRET) {
    throw new Error("Nyckel Client ID 或 Client Secret 尚未設定");
  }
  const form = new URLSearchParams();
  form.set("grant_type", "client_credentials");
  form.set("client_id", env.NYCKEL_CLIENT_ID);
  form.set("client_secret", env.NYCKEL_CLIENT_SECRET);
  const response = await fetch("https://www.nyckel.com/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
    body: form.toString(),
    signal: AbortSignal.timeout(15000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Nyckel Token HTTP " + response.status + ": " + JSON.stringify(payload).slice(0, 300));
  if (!payload.access_token) throw new Error("Nyckel 沒有回傳 access_token");
  nyckelTokenCache = payload.access_token;
  nyckelTokenExpiresAt = Date.now() + Number(payload.expires_in || 3600) * 1000;
  return nyckelTokenCache;
}

function normalizeScore(value) {
  if (value === null || value === undefined || value === "") return null;
  let score = Number(value);
  if (!Number.isFinite(score)) return null;
  if (score > 1 && score <= 100) score /= 100;
  return Math.max(0, Math.min(1, score));
}

function parseNyckelResult(result) {
  const raw = result?.labelConfidences || result?.predictions || result?.labels || [];
  let candidates = [];
  if (Array.isArray(raw)) {
    candidates = raw.map(item => ({
      commonName: String(item.labelName || item.name || item.label || "").slice(0, 120),
      scientificName: String(item.scientificName || item.scientific_name || "").slice(0, 120),
      score: normalizeScore(item.confidence ?? item.score),
      taxonId: item.labelId ? String(item.labelId).slice(0, 100) : null
    })).filter(item => item.commonName || item.scientificName);
  }
  if (!candidates.length) {
    const name = result?.labelName || result?.label || result?.name || "";
    if (name) candidates = [{
      commonName: String(name).slice(0, 120),
      scientificName: String(result?.scientificName || "").slice(0, 120),
      score: normalizeScore(result?.confidence ?? result?.score),
      taxonId: result?.labelId ? String(result.labelId).slice(0, 100) : null
    }];
  }
  return candidates.slice(0, 5);
}

async function identifyWithNyckel(image, env) {
  const functionId = env.NYCKEL_FUNCTION_ID || DEFAULT_NYCKEL_FUNCTION_ID;
  const token = await getNyckelToken(env);
  const endpoint = "https://www.nyckel.com/v1/functions/" + encodeURIComponent(functionId) +
    "/invoke?labelCount=5&capture=false";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ data: image }),
    signal: AbortSignal.timeout(30000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Nyckel 分類 HTTP " + response.status + ": " + JSON.stringify(payload).slice(0, 300));
  const result = payload.result || payload;
  const candidates = parseNyckelResult(result);
  return {
    available: candidates.length > 0,
    status: candidates.length ? "ready" : "empty",
    provider: "Nyckel",
    functionId,
    candidates,
    label: result?.labelName || result?.label || null,
    confidence: normalizeScore(result?.confidence ?? result?.score)
  };
}


const SPECIES_VISION_MODEL = "@cf/qwen/qwen3.8-27b";
const taxonNameCache = new Map();

function hasChineseName(value) {
  return /[\u4e00-\u9fff]/.test(String(value || ""));
}

function parseVisualSpecies(result) {
  const rawText = extractVisionText(result, "query");
  if (!rawText) return [];
  const cleaned = rawText.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return [];
  let parsed;
  try { parsed = JSON.parse(cleaned.slice(start, end + 1)); } catch (_) { return []; }
  const list = Array.isArray(parsed.candidates) ? parsed.candidates : [];
  return list.slice(0, 3).map(item => {
    const scientificName = String(item.scientificName || item.scientific_name || "").trim();
    const englishName = String(item.englishName || item.commonName || item.name || "").trim();
    const chineseName = String(item.chineseName || item.chinese_name || "").trim();
    if (!/^[A-Z][a-z-]+\s+[a-z][a-z-]+$/.test(scientificName)) return null;
    return {
      commonName: englishName.slice(0, 120),
      englishName: englishName.slice(0, 120),
      chineseName: hasChineseName(chineseName) ? chineseName.slice(0, 80) : "",
      scientificName: scientificName.slice(0, 120),
      score: null,
      source: "Qwen 3.8 Vision"
    };
  }).filter(Boolean);
}

async function verifyBirdPresence(image, env) {
  const prompt = '先判斷圖片主體是否真的包含一隻看得清楚的鳥。只有看見真實鳥類本體，才可回答 true。不要把狗、貓、昆蟲、玩具、雕像、鳥圖案、羽毛圖案、飛機、樹枝、花草或其他物品誤認為鳥。必須能指出至少兩項直接可見的鳥類特徵，例如鳥喙、羽毛覆蓋的身體、翅膀、鳥腳或尾羽。若沒有鳥、鳥只是一個模糊小點、只有鳥類圖案或無法確認，回答 false。不要依照使用者期待猜測。只輸出 JSON：{"isBird":true或false,"confidence":0到1之間的數字,"evidence":"可見特徵"}。';
  const result = await env.AI.run(SPECIES_VISION_MODEL, {
    messages: [
      { role: 'system', content: '你是保守的影像內容判定器。寧可拒絕不確定照片，也不能把非鳥類判成鳥。只輸出 JSON。' },
      { role: 'user', content: [
        { type: 'image_url', image_url: { url: image } },
        { type: 'text', text: prompt }
      ] }
    ],
    max_completion_tokens: 180, reasoning_effort: 'low', temperature: 0, stream: false
  });
  const raw = extractVisionText(result, 'query').replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
  const start = raw.indexOf('{'); const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) return { isBird: false, confidence: 0, evidence: '' };
  let parsed; try { parsed = JSON.parse(raw.slice(start, end + 1)); } catch (_) { return { isBird: false, confidence: 0, evidence: '' }; }
  const confidence = normalizeScore(parsed.confidence);
  const evidence = String(parsed.evidence || '').trim();
  const hasBirdFeature = /(鳥喙|喙|羽毛|翅膀|翅|尾羽|鳥腳|羽翼|beak|feather|wing|bird body)/i.test(evidence);
  return { isBird: parsed.isBird === true && confidence !== null && confidence >= 0.82 && hasBirdFeature, confidence: confidence ?? 0, evidence };
}

async function identifyWithSpeciesVision(image, location, env) {
  const prompt = "請辨識照片中的鳥類物種。只根據照片可見的鳥體特徵判斷，並考慮拍攝地點：" +
    String(location || "未提供").slice(0, 100) +
    "。請回傳 JSON，不要 Markdown，格式為 " +
    '{"candidates":[{"chineseName":"繁體中文鳥名","englishName":"English common name","scientificName":"Genus species"}]}。' +
    "最多列出 3 個不同物種，依可能性排序。學名必須是有效的雙名法；中文名請使用台灣常用繁體中文鳥名。若照片不是鳥、鳥太小或無法合理判斷，回傳 " +
    '{"candidates":[]}。' +
    "不可只因為鳥是藍色就猜成藍鵲或藍松鴉；不確定時寧可少列。";
  const result = await env.AI.run(SPECIES_VISION_MODEL, {
    messages: [
      { role: "system", content: "你是嚴謹的鳥類辨識研究員。不要捏造物種或學名；只輸出符合要求的 JSON。" },
      { role: "user", content: [
        { type: "image_url", image_url: { url: image } },
        { type: "text", text: prompt }
      ] }
    ],
    max_completion_tokens: 700,
    reasoning_effort: "low",
    temperature: 0.1,
    stream: false
  });
  return { available: true, provider: "Cloudflare Workers AI", model: SPECIES_VISION_MODEL,
    candidates: parseVisualSpecies(result) };
}

const ENGLISH_BIRD_LABELS = {
  "toucan": { chineseName: "巨嘴鳥類（未細分物種）", scientificLabel: "分類器只辨識到巨嘴鳥類群，尚未細分物種" },
  "parakeet": { chineseName: "長尾鸚鵡類（未細分物種）", scientificLabel: "分類器只辨識到長尾鸚鵡類群，尚未細分物種" },
  "hornbill": { chineseName: "犀鳥類（未細分物種）", scientificLabel: "分類器只辨識到犀鳥類群，尚未細分物種" },
  "lesser adjutant": { chineseName: "小副䴉", scientificName: "Leptoptilos javanicus" },
  "maleo": { chineseName: "馬來冢雉", scientificName: "Macrocephalon maleo" }
};

async function resolveCandidateChineseName(candidate) {
  const raw = String(candidate.commonName || candidate.englishName || candidate.name || "").trim();
  const scientific = String(candidate.scientificName || "").trim();
  const labelKey = raw.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  const knownLabel = ENGLISH_BIRD_LABELS[labelKey];
  if (knownLabel && (!scientific || knownLabel.scientificName === scientific) && !hasChineseName(candidate.chineseName)) {
    return {
      ...candidate,
      ...knownLabel,
      englishName: candidate.englishName || raw,
      taxonomySource: "BirdScope 英文名稱對照",
      taxonomyVerified: false
    };
  }
  if (hasChineseName(raw)) return { ...candidate, chineseName: raw, englishName: candidate.englishName || "" };
  const cacheKey = (scientific || raw).toLowerCase();
  if (!cacheKey) return { ...candidate, chineseName: "中文名待確認" };
  if (taxonNameCache.has(cacheKey)) return { ...candidate, ...taxonNameCache.get(cacheKey) };
  let resolved = null;

  // Taiwan Biodiversity Network is the preferred source for Taiwan's vernacular names.
  try {
    const url = new URL("https://www.tbn.org.tw/api/v26/taxon");
    url.searchParams.set("name", scientific || raw);
    url.searchParams.set("taxonGroup", "birds");
    url.searchParams.set("limit", "10");
    const response = await fetch(url.toString(), {
      headers: { "Accept": "application/json", "User-Agent": "BirdScope/1.0" },
      signal: AbortSignal.timeout(6500)
    });
    if (response.ok) {
      const payload = await response.json();
      const match = (Array.isArray(payload.data) ? payload.data : []).find(item =>
        item.taxonRank === "種" &&
        ((scientific && String(item.simplifiedScientificName || "").toLowerCase() === scientific.toLowerCase()) ||
         (!scientific && String(item.englishName || item.scientificName || "").toLowerCase() === raw.toLowerCase()))
      );
      if (match?.vernacularName && hasChineseName(match.vernacularName)) {
        resolved = { chineseName: match.vernacularName, taxonomySource: "TBN" };
      }
    }
  } catch (_) {}

  // Global fallback: iNaturalist taxonomy, requesting Taiwan Traditional Chinese names.
  if (!resolved) {
    try {
      const url = new URL("https://api.inaturalist.org/v1/taxa");
      url.searchParams.set("q", scientific || raw);
      url.searchParams.set("taxon_id", "3");
      url.searchParams.set("rank", "species");
      url.searchParams.set("locale", "zh-TW");
      url.searchParams.set("per_page", "5");
      const response = await fetch(url.toString(), {
        headers: { "Accept": "application/json" },
        signal: AbortSignal.timeout(6500)
      });
      if (response.ok) {
        const payload = await response.json();
        const match = (payload.results || []).find(item =>
          item.rank === "species" &&
          ((scientific && String(item.name || "").toLowerCase() === scientific.toLowerCase()) ||
           (!scientific && [item.english_common_name, item.preferred_common_name, item.name].some((n) => String(n || "").toLowerCase() === raw.toLowerCase())))
        );
        if (match?.preferred_common_name && hasChineseName(match.preferred_common_name)) {
          resolved = { chineseName: match.preferred_common_name, taxonomySource: "iNaturalist" };
        }
      }
    } catch (_) {}
  }
  const value = resolved || {
    chineseName: hasChineseName(candidate.chineseName) ? candidate.chineseName : "中文名待確認",
    taxonomySource: hasChineseName(candidate.chineseName) ? "AI 提供名稱（未由資料庫核對）" : null
  };
  value.taxonomyVerified = Boolean(resolved);
  taxonNameCache.set(cacheKey, value);
  if (taxonNameCache.size > 500) taxonNameCache.delete(taxonNameCache.keys().next().value);
  return { ...candidate, ...value, englishName: candidate.englishName || raw };
}

function extractVisionText(result, task) {
  // Workers AI 直接回傳 answer/caption；部分 SDK 或包裝層會再包一層 result/data/output。
  // 同時支援 content array，避免模型其實有輸出、但前端解析不到。
  const preferred = task === "caption"
    ? ["caption", "answer", "response", "output_text", "description", "text"]
    : ["answer", "response", "output_text", "caption", "description", "text"];

  function findText(value, depth = 0) {
    if (depth > 5 || value == null) return "";
    if (typeof value === "string") return value.trim();
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = findText(item, depth + 1);
        if (found) return found;
      }
      return "";
    }
    if (typeof value !== "object") return "";

    for (const key of preferred) {
      const candidate = value[key];
      if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
    }
    // OpenAI-compatible chat response may put plain text directly in message.content.
    if (typeof value.content === "string" && value.content.trim()) return value.content.trim();
    // 常見多模態格式：[{type:"text", text:"..."}]
    if (Array.isArray(value.content)) {
      const found = findText(value.content, depth + 1);
      if (found) return found;
    }
    for (const key of ["result", "data", "output", "message", "choices"]) {
      if (value[key] !== undefined) {
        const found = findText(value[key], depth + 1);
        if (found) return found;
      }
    }
    return "";
  }

  return findText(result);
}

function isUsableVisionText(value, prompt) {
  const text = String(value || "").trim();
  if (text.length < 12) return false;
  const normalized = text.replace(/\s+/g, " ").toLowerCase();
  const promptStart = String(prompt || "").slice(0, 36).replace(/\s+/g, " ").toLowerCase();
  if (promptStart && normalized.includes(promptStart)) return false;

  // 拒絕模型把任務指令原樣重複當成照片分析。
  const lines = text.split(/[\n。；;]+/).map(line => line.trim()).filter(Boolean);
  const unique = new Set(lines.map(line => line.replace(/^\d+[.、)）]\s*/, "").replace(/\s+/g, "")));
  if (lines.length >= 3 && unique.size <= 2) return false;
  if ((text.match(/是否有鳥類/g) || []).length >= 2) return false;
  return true;
}

async function analyzeWithVision(image, location, env) {
  // 使用短而明確的視覺問題，避免模型將冗長的多項指令照抄成答案。
  const prompt = "請觀察圖片本身，只描述你實際看見的內容。若有鳥，請用繁體中文描述鳥的數量、相對大小、主要羽色、嘴形、姿勢和背景。若看不清楚，請明確說看不清楚。不要重述問題，不要列出任務，不要猜測無法看見的細節。觀察地點：" +
    String(location || "未提供").slice(0, 100) + "。";
  let queryError = "";
  let captionError = "";
  let queryResult = null;
  try {
    queryResult = await env.AI.run(VISION_MODEL, {
      task: "query", image, question: prompt, reasoning: false, stream: false,
      max_tokens: 350, temperature: 0.1
    });
    console.log("Moondream query result:", JSON.stringify(queryResult).slice(0, 3000));
    const answer = extractVisionText(queryResult, "query");
    if (isUsableVisionText(answer, prompt)) {
      return {
        ok: true,
        answer,
        task: "query"
      };
    }
    queryError = "Query 回傳內容疑似重複指令或無有效照片描述，已改用 Caption 備援";
  } catch (error) {
    queryError = errorMessage(error);
    console.error("Moondream query error:", queryError);
  }
  try {
    const captionResult = await env.AI.run(VISION_MODEL, {
      task: "caption", image, caption_length: "short", stream: false,
      max_tokens: 250, temperature: 0.1
    });
    console.log("Moondream caption result:", JSON.stringify(captionResult).slice(0, 3000));
    const caption = extractVisionText(captionResult, "caption");
    if (isUsableVisionText(caption, prompt)) return {
      ok: true,
      answer: caption,
      task: "caption"
    };
    captionError = "Caption 回傳內容疑似重複指令或沒有有效描述";
  } catch (error) {
    captionError = errorMessage(error);
    console.error("Moondream caption error:", captionError);
  }
  const fields = queryResult && typeof queryResult === "object" ? Object.keys(queryResult).join(",") : typeof queryResult;
  return {
    ok: false, answer: "", task: null,
    error: "Moondream 沒有產生有效的照片描述。" +
      " Query：" + (queryError || "無") +
      "；Caption：" + (captionError || "無") +
      "；Query回傳欄位：" + fields
  };
}
async function getTaiwanBirds() {
  const first = new URL("https://www.tbn.org.tw/api/v26/taxon");
  first.searchParams.set("taxonGroup", "birds");
  first.searchParams.set("limit", "1000");
  let nextUrl = first.toString();
  let pages = 0;
  let rawTotal = 0;
  const all = [];
  while (nextUrl && pages < 5) {
    const pageUrl = new URL(nextUrl);
    if (pageUrl.hostname !== "www.tbn.org.tw") throw new Error("TBN 分頁網址不合法");
    const response = await fetch(pageUrl.toString(), {
      headers: { "Accept": "application/json", "User-Agent": "BirdScope/1.0" },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error("TBN API HTTP " + response.status);
    const payload = await response.json();
    if (!Array.isArray(payload.data)) throw new Error("TBN 回傳格式不正確");
    all.push(...payload.data);
    rawTotal = Number(payload.meta?.total ?? all.length);
    nextUrl = payload.links?.next || null;
    pages++;
  }
  const results = all.filter(item => item.taxonRank === "種").map(item => ({
    id: item.taxonUUID || null,
    name: item.vernacularName || "未提供中文名",
    scientificName: item.simplifiedScientificName || "",
    rank: item.taxonRank || "",
    family: item.family || "",
    order: item.order || "",
    genus: item.genus || "",
    endemism: item.endemism || null,
    nativeness: item.nativeness || null,
    protectedStatusTW: item.protectedStatusTW || null,
    categoryRedlistTW: item.categoryRedlistTW || null,
    categoryIUCN: item.categoryIUCN || null,
    sourceUrl: item.taxonUUID ? "https://www.tbn.org.tw/taxa/" + item.taxonUUID : null
  }));
  const blueMagpieIndex = results.findIndex(item =>
    String(item.scientificName || "").toLowerCase() === TAIWAN_BLUE_MAGPIE.scientificName.toLowerCase()
  );
  if (blueMagpieIndex === -1) {
    results.push({ ...TAIWAN_BLUE_MAGPIE });
  } else {
    results[blueMagpieIndex] = {
      ...TAIWAN_BLUE_MAGPIE,
      ...results[blueMagpieIndex],
      name: results[blueMagpieIndex].name || TAIWAN_BLUE_MAGPIE.name,
      sourceUrl: results[blueMagpieIndex].sourceUrl || TAIWAN_BLUE_MAGPIE.sourceUrl
    };
  }
  return {
    ok: true, source: "TBN API v2.6 + BirdScope curated Taiwan species",
    total: results.length, rawTotal, loadedPages: pages, hasMore: Boolean(nextUrl), results
  };
}

async function searchTaiwanSpecies(query) {
  const q = String(query || "").trim().slice(0, 100);
  if (q.length < 2) throw new Error("請輸入至少 2 個字的鳥類名稱。");
  const isBlueMagpieQuery = /臺灣藍鵲|台灣藍鵲|藍鵲|taiwan blue magpie|formosan blue magpie|urocissa\s+caerulea/i.test(q);
  const api = new URL("https://www.tbn.org.tw/api/v26/taxon");
  api.searchParams.set("name", q);
  api.searchParams.set("taxonGroup", "birds");
  api.searchParams.set("limit", "30");
  let payload = { data: [], meta: { total: 0 } };
  try {
    const response = await fetch(api.toString(), {
      headers: { "Accept": "application/json", "User-Agent": "BirdScope/1.0" },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error("TBN API HTTP " + response.status);
    payload = await response.json();
  } catch (error) {
    if (!isBlueMagpieQuery) throw error;
    console.error("TBN unavailable; using curated Taiwan Blue Magpie record:", errorMessage(error));
  }
  const results = Array.isArray(payload.data) ? payload.data : [];
  const mapped = results.map(item => ({
    id: item.taxonUUID || null,
    name: item.vernacularName || "未提供中文名",
    scientificName: item.simplifiedScientificName || "",
    rank: item.taxonRank || "",
    family: item.family || "",
    order: item.order || "",
    genus: item.genus || "",
    endemism: item.endemism || null,
    nativeness: item.nativeness || null,
    protectedStatusTW: item.protectedStatusTW || null,
    categoryRedlistTW: item.categoryRedlistTW || null,
    categoryIUCN: item.categoryIUCN || null,
    sourceUrl: item.taxonUUID ? "https://www.tbn.org.tw/taxa/" + item.taxonUUID : null
  }));
  if (isBlueMagpieQuery && !mapped.some(item =>
    String(item.scientificName || "").toLowerCase() === TAIWAN_BLUE_MAGPIE.scientificName.toLowerCase()
  )) mapped.unshift({ ...TAIWAN_BLUE_MAGPIE });
  return {
    ok: true, source: "Taiwan Biodiversity Network (TBN) API v2.6 + BirdScope curated Taiwan species",
    count: Math.max(Number(payload.meta?.total ?? mapped.length), mapped.length),
    results: mapped
  };
}


async function searchWikimediaBirdAudio(scientificName, rawQuery) {
  const scientific = String(scientificName || "").trim();
  const common = String(rawQuery || "").trim();
  if (!scientific && !common) return [];
  const searches = [
    scientific ? scientific + " filemime:audio" : "",
    common ? common + " bird filemime:audio" : ""
  ].filter(Boolean);
  for (const term of searches) {
    try {
      const url = new URL("https://commons.wikimedia.org/w/api.php");
      url.searchParams.set("action", "query");
      url.searchParams.set("generator", "search");
      url.searchParams.set("gsrsearch", term);
      url.searchParams.set("gsrnamespace", "6");
      url.searchParams.set("gsrlimit", "20");
      url.searchParams.set("prop", "imageinfo");
      url.searchParams.set("iiprop", "url|mime|extmetadata");
      url.searchParams.set("format", "json");
      url.searchParams.set("formatversion", "2");
      const response = await fetch(url.toString(), {
        headers: { "Accept": "application/json", "User-Agent": "BirdScope/1.0 (bird sound search)" },
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) continue;
      const payload = await response.json();
      const pages = Array.isArray(payload.query?.pages) ? payload.query.pages : [];
      const results = pages.map(page => {
        const info = page.imageinfo?.[0];
        if (!info || !/^audio\//i.test(String(info.mime || ""))) return null;
        const meta = info.extmetadata || {};
        const strip = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&#039;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
        const description = strip(meta.ImageDescription?.value || "");
        const title = String(page.title || "").replace(/^File:/, "");
        const searchable = (title + " " + description).toLowerCase();
        const tokens = scientific.toLowerCase().split(/\s+/).filter(Boolean);
        if (tokens.length && !tokens.every(token => searchable.includes(token)) &&
            !searchable.includes(common.toLowerCase())) return null;
        const fileUrl = String(info.url || "");
        if (!/^https:\/\//i.test(fileUrl)) return null;
        const fileName = title.toLowerCase();
        if (!/\.(ogg|oga|mp3|wav|flac|opus|m4a)$/i.test(fileName)) return null;
        return {
          id: "commons-" + String(page.pageid || title),
          englishName: scientific || common,
          scientificName: scientific,
          recordist: strip(meta.Artist?.value || "Wikimedia Commons 未提供作者"),
          country: "",
          location: "",
          date: strip(meta.DateTimeOriginal?.value || meta.DateTime?.value || ""),
          type: "鳥鳴錄音",
          quality: "未評級",
          length: strip(meta.Duration?.value || ""),
          license: strip(meta.LicenseShortName?.value || "請查看原始檔案授權"),
          audioUrl: fileUrl,
          pageUrl: "https://commons.wikimedia.org/wiki/" + encodeURIComponent(String(page.title || "").replace(/ /g, "_")),
          source: "Wikimedia Commons"
        };
      }).filter(Boolean);
      if (results.length) return results.slice(0, 10);
    } catch (error) {
      console.error("Wikimedia Commons audio fallback:", errorMessage(error));
    }
  }
  return [];
}

async function searchXenoCanto(query, scientificName, env) {
  const apiKey = String(env.XENO_CANTO_API_KEY || "").trim();
  if (!apiKey) throw new Error("Xeno-canto API Key 尚未設定在 Worker。");
  let scientific = String(scientificName || "").trim();
  const rawQuery = String(query || "").trim().slice(0, 120);
  const knownTaiwanBirds = {
    "白頭翁":"Pycnonotus sinensis","烏頭翁":"Pycnonotus taivanus",
    "紅嘴黑鵯":"Hypsipetes leucocephalus","麻雀":"Passer montanus",
    "綠繡眼":"Zosterops simplex","日本綠繡眼":"Zosterops japonicus",
    "五色鳥":"Psilopogon nuchalis","臺灣藍鵲":"Urocissa caerulea","台灣藍鵲":"Urocissa caerulea",
    "喜鵲":"Pica serica","樹鵲":"Dendrocitta formosae","黑冠麻鷺":"Gorsachius melanolophus",
    "夜鷺":"Nycticorax nycticorax","小白鷺":"Egretta garzetta","大白鷺":"Ardea alba",
    "蒼鷺":"Ardea cinerea","黃頭鷺":"Bubulcus ibis","翠鳥":"Alcedo atthis",
    "大冠鷲":"Spilornis cheela","家燕":"Hirundo rustica","珠頸斑鳩":"Spilopelia chinensis"
  };
  if (!scientific && rawQuery) {
    const looksScientific = /^[A-Z][a-z-]+\s+[a-z][a-z-]+$/.test(rawQuery);
    if (looksScientific) scientific = rawQuery;
    else scientific = knownTaiwanBirds[rawQuery] || "";
    if (!scientific && /[\u4e00-\u9fff]/.test(rawQuery)) {
      try {
        const species = await searchTaiwanSpecies(rawQuery);
        scientific = String(species.results?.find(item => item.rank === "種")?.scientificName || "");
      } catch (_) {}
    }
  }
  if (!rawQuery && !scientific) throw new Error("請輸入鳥名或學名。");

  // 依序嘗試精確學名、屬＋種小名，以及常見英文名別名；
  // 避免單一名稱在 Xeno-canto 的分類標籤不同時，錯誤顯示「沒有錄音」。
  const queries = [];
  const clean = value => String(value || "").replace(/["\\\\]/g, "").trim();
  if (scientific) {
    // Xeno-canto accepts the complete binomial in sp:"Genus species".
    // Try both the tagged form and the plain full scientific name.
    queries.push('sp:"' + clean(scientific) + '"');
    queries.push(clean(scientific));
    queries.push('grp:birds sp:"' + clean(scientific) + '"');
    const parts = scientific.split(/\s+/);
    if (parts.length >= 2) {
      queries.push('gen:"' + clean(parts[0]) + '" sp:"' + clean(parts[1]) + '"');
      queries.push('grp:birds gen:"' + clean(parts[0]) + '" sp:"' + clean(parts[1]) + '"');
    }
  } else {
    queries.push('en:"' + clean(rawQuery) + '"');
    queries.push('grp:birds en:"' + clean(rawQuery) + '"');
    queries.push(clean(rawQuery));
  }
  const aliases = {
    "白頭翁": ["White-headed Bulbul", "Light-vented Bulbul"],
    "Pycnonotus sinensis": ["White-headed Bulbul", "Light-vented Bulbul"],
    "Light-vented Bulbul": ["White-headed Bulbul", "Pycnonotus sinensis"],
    "White-headed Bulbul": ["Light-vented Bulbul", "Pycnonotus sinensis"]
  };
  for (const alias of (aliases[rawQuery] || aliases[scientific] || [])) {
    if (/^[A-Z][a-z-]+\s+[a-z][a-z-]+$/.test(alias)) {
      queries.push('sp:"' + clean(alias) + '"');
      queries.push(clean(alias));
    } else {
      queries.push('en:"' + clean(alias) + '"');
    }
  }

  const attempts = [];
  let matchedPayload = null;
  let matchedQuery = "";
  for (const query of [...new Set(queries)]) {
    const url = new URL("https://xeno-canto.org/api/3/recordings");
    url.searchParams.set("query", query);
    url.searchParams.set("key", apiKey);
    url.searchParams.set("per_page", "20");
    const response = await fetch(url.toString(), {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(20000)
    });
    const responseText = await response.text();
    let payload = {};
    let parseError = null;
    try {
      payload = JSON.parse(responseText);
    } catch (error) {
      parseError = String(error && error.message || error).slice(0, 180);
    }
    if (!response.ok) {
      const message = response.status === 401 ? "Xeno-canto API Key 無效或尚未啟用。" :
        response.status === 429 ? "Xeno-canto 搜尋次數暫時達到限制，請稍後再試。" :
        "Xeno-canto API HTTP " + response.status;
      throw new Error(message + (responseText ? "：" + responseText.slice(0, 180) : ""));
    }
    if (payload.error) throw new Error("Xeno-canto API：" + String(payload.error).slice(0, 300));
    const found = Array.isArray(payload.recordings) ? payload.recordings : [];
    attempts.push({
      query,
      httpStatus: response.status,
      contentType: response.headers.get("content-type") || "",
      responseKeys: Object.keys(payload || {}).slice(0, 20),
      jsonParseError: parseError,
      bodyPreview: parseError ? responseText.slice(0, 500) : null,
      numRecordings: payload.numRecordings ?? null,
      recordingsIsArray: Array.isArray(payload.recordings),
      returnedCount: found.length,
      message: payload.message ? String(payload.message).slice(0, 180) : null
    });
    if (found.length) {
      matchedPayload = payload;
      matchedQuery = query;
      break;
    }
    if (!matchedPayload) {
      matchedPayload = payload;
      matchedQuery = query;
    }
  }
  const sourceRecordings = matchedPayload && Array.isArray(matchedPayload.recordings) ? matchedPayload.recordings : [];
  let recordings = sourceRecordings.slice(0, 20).map(item => {
    const id = String(item.id || "");
    let audio = String(item.file || item["file-name"] || "");
    if (audio.startsWith("//")) audio = "https:" + audio;
    return {
      id, englishName: [item.en, item.gen, item.sp].filter(Boolean).join(" "),
      scientificName: [item.gen, item.sp].filter(Boolean).join(" "),
      recordist: String(item.rec || "未提供"),
      country: String(item.cnt || ""),
      location: String(item.loc || ""),
      date: String(item.date || ""),
      type: String(item.type || "未分類"),
      quality: String(item.q || "未評級"),
      length: String(item.length || ""),
      license: String(item.lic || "未提供"),
      audioUrl: audio,
      pageUrl: id ? "https://xeno-canto.org/" + encodeURIComponent(id) : "https://xeno-canto.org/"
    };
  }).filter(item => item.audioUrl);
  let source = "Xeno-canto";
  if (!recordings.length) {
    const commonsRecordings = await searchWikimediaBirdAudio(scientific, rawQuery);
    if (commonsRecordings.length) {
      recordings = commonsRecordings;
      source = "Wikimedia Commons";
    }
  }
  const total = recordings.length
    ? (source === "Xeno-canto" ? Number(matchedPayload?.numRecordings ?? recordings.length) : recordings.length)
    : Number(matchedPayload?.numRecordings ?? 0);
  return {
    ok: true, query: matchedPayload?.query || matchedQuery || rawQuery, scientificName: scientific,
    total,
    source,
    recordings,
    ...(recordings.length ? {} : {
      diagnostic: {
        apiKeyConfigured: true,
        attemptedQueries: attempts.length,
        attempts,
        fallbackSource: "Wikimedia Commons",
        fallbackResult: "no matching public audio found"
      }
    })
  };
}

async function chatWithAI(body, env) {
  const prompt = String(body.message || "").slice(0, 4000);
  if (!prompt.trim()) throw new Error("請輸入問題。");
  const context = body.context && typeof body.context === "object" ? body.context : null;
  const system = "你是 BirdScope 全球鳥類生態研究助理。" +
    "請用自然、清楚的繁體中文回答，先直接回答問題，再用短段落或條列補充重點。" +
    "使用者可能提供 AI 照片辨識候選，請稱為初步辨識結果，不要反覆使用警告語或要求人工核對；若有不確定處，只在相關處簡短說明。" +
    "可協助解釋外觀特徵、棲地、食性、繁殖、遷徙、行為、相似鳥種差異，以及如何進行現地觀察。" +
    "遇到辨識問題時，優先提出一至兩個有助縮小範圍的具體追問，例如體型、喙形、羽色、叫聲、地點或季節。" +
    "不可捏造分布、數據或文獻；不確定時清楚說明目前缺少哪項資訊，並提供可行的下一步。" +
    "回答觀察紀錄問題時，提供可直接填寫的欄位或簡短紀錄範例。需要來源時優先參考 iNaturalist、BirdLife International、eBird/Cornell Lab。";
  const history = Array.isArray(body.history) ? body.history.slice(-12)
    .filter(item => ["user", "assistant"].includes(item.role) && typeof item.content === "string")
    .map(item => ({ role: item.role, content: item.content.slice(0, 3000) })) : [];
  // body.message 是前端整理過的最新提問，必須覆蓋歷史最後一則 user，
  // 否則歷史中未附辨識上下文的原始問題會讓模型忽略最新內容。
  if (history.length && history[history.length - 1].role === "user") {
    history[history.length - 1] = { role: "user", content: prompt };
  } else {
    history.push({ role: "user", content: prompt });
  }
  const candidateText = Array.isArray(context?.candidates)
    ? context.candidates.slice(0, 5).map(item =>
        [item.chinese || item.commonName || item.name, item.scientific || item.scientificName]
          .filter(Boolean).join(" / ")
      ).filter(Boolean).join("；")
    : "";
  const contextText = context
    ? "\n目前研究鳥種：" + String(context.species || "未指定").slice(0, 100) +
      "\n學名：" + String(context.scientific || "").slice(0, 160) +
      "\n拍攝／觀察地點：" + String(context.location || "").slice(0, 180) +
      "\n辨識上下文：" + String(context.detail || "").slice(0, 3000) +
      (candidateText ? "\n辨識候選：" + candidateText.slice(0, 1000) : "") +
      (context.notes ? "\n使用者現場觀察備註：" + String(context.notes).slice(0, 2000) : "")
    : "";
  const messages = [{ role: "system", content: system + contextText }];
  if (history.length) {
    messages.push(...history);
    if (messages[messages.length - 1].role !== "user") messages.push({ role: "user", content: prompt });
  } else {
    messages.push({ role: "user", content: prompt });
  }
  const result = await env.AI.run(TEXT_MODEL, {
    messages, chat_template_kwargs: { enable_thinking: false }
  });
  const answer = result?.choices?.[0]?.message?.content || result?.response || "";
  if (!answer) throw new Error("Gemma 沒有回傳可讀的回答：" + JSON.stringify(result).slice(0, 1000));
  return { ok: true, model: TEXT_MODEL, answer };
}

function createClassifierFallback(classifier, vision) {
  const top = classifier.candidates[0];
  return "照片已完成初步分類。\n\n" +
    "目前最高順位候選：" + (top.commonName || top.scientificName || "未命名鳥種") +
    (top.scientificName ? "（" + top.scientificName + "）" : "") +
    (top.score !== null ? "\n分類器分數：" + (top.score * 100).toFixed(1) + "%" : "") +
    "\n\n照片特徵分析暫時無法取得。\nMoondream 狀態：" +
    (vision.error || "視覺分析暫時無法完成") +
    "\n\n以上為照片初步辨識候選，可搭配外觀特徵與拍攝地點進一步縮小範圍。";
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/api/health" && request.method === "GET") {
      const nyckelReady = isNyckelConfigured(env);
      return json({
        ok: true, service: "BirdScope AI Worker V3", build: BUILD_VERSION, aiBinding: Boolean(env.AI),
        birdClassifierConfigured: nyckelReady,
        xenoCantoConfigured: Boolean(env.XENO_CANTO_API_KEY),
        classifier: {
          provider: "Nyckel",
          functionId: env.NYCKEL_FUNCTION_ID || DEFAULT_NYCKEL_FUNCTION_ID,
          status: nyckelReady ? "configured" : "not-configured"
        },
        models: { vision: VISION_MODEL, speciesVision: SPECIES_VISION_MODEL, text: TEXT_MODEL, birdClassifier: "Nyckel Bird Identifier" },
        routes: [
          "GET /api/health", "GET /api/taiwan/birds", "GET /api/taiwan/species?q=鳥名",
          "GET /api/bird-calls?q=鳥名", "POST /api/identify", "POST /api/chat"
        ]
      });
    }
    if (path === "/api/bird-calls" && request.method === "GET") {
      try {
        const result = await searchXenoCanto(url.searchParams.get("q"), url.searchParams.get("scientificName"), env);
        return json(result);
      } catch (error) {
        const message = errorMessage(error);
        const status = /尚未設定/.test(message) ? 503 : /請輸入/.test(message) ? 400 : 502;
        return json({ error: message }, status);
      }
    }
    if (path === "/api/taiwan/birds" && request.method === "GET") {
      try { return json(await getTaiwanBirds()); }
      catch (error) { return json({ error: "台灣鳥類清單暫時無法載入：" + errorMessage(error) }, 502); }
    }
    if (path === "/api/taiwan/species" && request.method === "GET") {
      try { return json(await searchTaiwanSpecies(url.searchParams.get("q"))); }
      catch (error) { return json({ error: "台灣鳥類資料庫暫時無法連線：" + errorMessage(error) }, 502); }
    }
    if (path === "/api/identify" && request.method === "POST") {
      if (!env.AI) return json({ error: "尚未設定 Workers AI Binding（AI）。" }, 503);
      try {
        const body = await request.json();
        const image = body.image;
        if (typeof image !== "string" || !/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(image)) {
          return json({ error: "請提供 JPEG、PNG、WEBP 或 GIF 格式的 Base64 圖片。" }, 400);
        }
        if (image.length > 12_000_000) return json({ error: "圖片太大，請壓縮至 8MB 以下。" }, 413);
        const location = String(body.location || "未提供").slice(0, 160);
        // 不再用單一視覺預檢結果阻擋辨識：該模型可能把真實鳥類誤判為非鳥。
        // 直接交由鳥種分類器與視覺模型共同分析，避免真鳥照片被錯誤拒絕。
        const classifierPromise = isNyckelConfigured(env)
          ? identifyWithNyckel(image, env).catch(error => {
              const message = errorMessage(error);
              console.error("Nyckel identification error:", message);
              return { available: false, status: "unavailable", provider: "Nyckel", candidates: [], error: message };
            })
          : Promise.resolve({ available: false, status: "not_configured", provider: "Nyckel", candidates: [] });
        const visionPromise = analyzeWithVision(image, location, env).catch(error => {
          const message = errorMessage(error);
          console.error("Moondream unexpected error:", message);
          return { ok: false, answer: "", task: null, error: "Moondream 視覺分析異常：" + message };
        });
        const speciesVisionPromise = identifyWithSpeciesVision(image, location, env).catch(error => {
          const message = errorMessage(error);
          console.error("Qwen species vision error:", message);
          return { available: false, provider: "Cloudflare Workers AI", model: SPECIES_VISION_MODEL, candidates: [], error: message };
        });
        const settled = await Promise.allSettled([classifierPromise, visionPromise, speciesVisionPromise]);
        let classifier = settled[0].status === "fulfilled" ? settled[0].value : {
          available: false, status: "unavailable", provider: "Nyckel", candidates: [],
          error: errorMessage(settled[0].reason)
        };
        let vision = settled[1].status === "fulfilled" ? settled[1].value : {
          ok: false, answer: "", task: null, error: errorMessage(settled[1].reason)
        };
        let speciesVision = settled[2].status === "fulfilled" ? settled[2].value : {
          available: false, provider: "Cloudflare Workers AI", model: SPECIES_VISION_MODEL,
          candidates: [], error: errorMessage(settled[2].reason)
        };
        if (!Array.isArray(classifier.candidates)) classifier.candidates = [];
        if (typeof vision.answer !== "string") vision.answer = "";
        classifier.candidates = await Promise.all(classifier.candidates.slice(0, 5).map(resolveCandidateChineseName));
        speciesVision.candidates = await Promise.all((Array.isArray(speciesVision.candidates) ? speciesVision.candidates : [])
          .slice(0, 3).map(resolveCandidateChineseName));
        const hasCandidates = classifier.candidates.length > 0;
        const hasVisionAnswer = vision.ok === true && vision.answer.trim().length > 0;
        let answer = hasVisionAnswer ? vision.answer.trim() : "";
        if (!answer && hasCandidates) answer = createClassifierFallback(classifier, vision);
        if (!answer) {
          return json({
            ok: false,
            error: "照片辨識暫時無法完成。視覺模型：" +
              (vision.error || "無可讀文字") + "；Nyckel：" +
              (classifier.error || classifier.status),
            model: VISION_MODEL,
            vision: { available: false, task: null, error: vision.error || null },
            classifier
          }, 502);
        }
        return json({
          ok: true, isBird: true, model: VISION_MODEL, answer,
          vision: {
            available: hasVisionAnswer, task: vision.task || null,
            error: hasVisionAnswer ? null : vision.error || "視覺分析暫時無法取得"
          },
          classifier: { ...classifier, available: hasCandidates, candidates: classifier.candidates },
          visualCandidates: speciesVision.candidates,
          speciesVision: { available: speciesVision.available === true, model: speciesVision.model || SPECIES_VISION_MODEL,
            error: speciesVision.error || null },
          speciesSuggestions: buildRegionalSpeciesSuggestions(classifier.candidates, location),
          resultSource: { classifier: hasCandidates, vision: hasVisionAnswer, speciesVision: speciesVision.candidates.length > 0 },
          notice: "鳥種分類結果屬於 AI 候選判斷，仍需人工核對，不代表正式物種鑑定。"
        });
      } catch (error) {
        console.error("Identify route error:", errorMessage(error));
        return json({ ok: false, error: "BirdScope 照片辨識服務發生錯誤：" + errorMessage(error) }, 502);
      }
    }
    if (path === "/api/chat" && request.method === "POST") {
      if (!env.AI) return json({ error: "尚未設定 Workers AI Binding（AI）。" }, 503);
      try {
        const body = await request.json();
        return json(await chatWithAI(body, env));
      } catch (error) {
        console.error("Chat route error:", errorMessage(error));
        return json({ error: "AI 問答服務發生錯誤：" + errorMessage(error) }, 502);
      }
    }
    return json({
      error: "Not found",
      routes: [
        "GET /api/health", "GET /api/taiwan/birds", "GET /api/taiwan/species?q=鳥名",
        "GET /api/bird-calls?q=鳥名", "POST /api/identify", "POST /api/chat"
      ]
    }, 404);
  }
};
