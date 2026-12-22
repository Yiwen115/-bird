/* BirdScope BioCLIP 瀏覽器本地辨識
   模型：BioCLIP (Imageomics Institute, MIT) fp16 ONNX 影像編碼器，
   來源 Hugging Face jsteinshouer/trail-bingo-bioclip-onnx，首次使用下載約 165MB 並快取於瀏覽器。
   候選範圍：台灣鳥種 824 種（bioclip-species.json + 預算文字向量 bioclip-text-embeddings.bin）。
   GPS 加權：使用者授權定位後，查 iNaturalist 附近鳥類觀察紀錄，
   對當地常見種的相似度給予小幅加權並重排；拒絕授權或查詢失敗時退回無加權。
   辨識結果是查證線索，不是保證答案。 */
(function () {
  'use strict';
  var MODEL_URL = 'https://huggingface.co/jsteinshouer/trail-bingo-bioclip-onnx/resolve/main/image_encoder_fp16.onnx';
  var ORT_VERSION = '1.22.0';
  var ORT_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@' + ORT_VERSION + '/dist/';
  var CACHE_NAME = 'birdscope-bioclip-v1';
  var MEAN = [0.48145466, 0.4578275, 0.40821073];
  var STD = [0.26862954, 0.26130258, 0.27577711];
  var GPS_BETA = 0.02; /* 附近常見種相似度加權上限，本地 30 張測試校準 */
  var sessionPromise = null;
  var dataPromise = null;

  function loadOrt() {
    if (window.ort) return Promise.resolve(window.ort);
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ORT_CDN + 'ort.min.js';
      s.onload = function () {
        window.ort.env.wasm.wasmPaths = ORT_CDN;
        window.ort.env.wasm.numThreads = 1;
        resolve(window.ort);
      };
      s.onerror = function () { reject(new Error('辨識引擎載入失敗')); };
      document.head.appendChild(s);
    });
  }

  function fetchWithProgress(url, onProgress) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('模型下載失敗（HTTP ' + res.status + '）');
      var total = Number(res.headers.get('content-length')) || 0;
      if (!res.body || !res.body.getReader) return res.arrayBuffer();
      var reader = res.body.getReader();
      var chunks = [], received = 0;
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) {
            var buf = new Uint8Array(received), off = 0;
            chunks.forEach(function (c) { buf.set(c, off); off += c.length; });
            return buf.buffer;
          }
          chunks.push(r.value); received += r.value.length;
          if (onProgress) onProgress(received, total);
          return pump();
        });
      }
      return pump();
    });
  }

  function loadModel(onProgress) {
    if (sessionPromise) return sessionPromise;
    sessionPromise = loadOrt().then(function (ort) {
      var fromCache = ('caches' in window)
        ? caches.open(CACHE_NAME).then(function (cache) {
            return cache.match(MODEL_URL).then(function (hit) {
              if (hit) return hit.arrayBuffer();
              return fetchWithProgress(MODEL_URL, onProgress).then(function (buf) {
                cache.put(MODEL_URL, new Response(buf.slice(0))).catch(function () {});
                return buf;
              });
            });
          })
        : fetchWithProgress(MODEL_URL, onProgress);
      return fromCache.then(function (buf) {
        return ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
      });
    }).catch(function (e) { sessionPromise = null; throw e; });
    return sessionPromise;
  }

  function loadData() {
    if (dataPromise) return dataPromise;
    dataPromise = Promise.all([
      fetch('bioclip-species.json').then(function (r) { if (!r.ok) throw new Error('鳥種清單載入失敗'); return r.json(); }),
      fetch('bioclip-text-embeddings.b64.txt').then(function (r) { if (!r.ok) throw new Error('鳥種向量載入失敗'); return r.text(); })
    ]).then(function (parts) {
      var bin = atob(parts[1].replace(/\s/g, ''));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { species: parts[0], embeddings: new Float32Array(bytes.buffer) };
    }).catch(function (e) { dataPromise = null; throw e; });
    return dataPromise;
  }

  function preprocess(file) {
    return createImageBitmap(file).then(function (bmp) {
      var scale = 224 / Math.min(bmp.width, bmp.height);
      var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
      var canvas = document.createElement('canvas');
      canvas.width = 224; canvas.height = 224;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(bmp, (224 - w) / 2, (224 - h) / 2, w, h);
      var px = ctx.getImageData(0, 0, 224, 224).data;
      var data = new Float32Array(3 * 224 * 224);
      for (var i = 0; i < 224 * 224; i++) {
        for (var c = 0; c < 3; c++) {
          data[c * 224 * 224 + i] = (px[i * 4 + c] / 255 - MEAN[c]) / STD[c];
        }
      }
      return data;
    });
  }

  function getPosition() {
    return new Promise(function (resolve) {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        function (p) { resolve({ lat: p.coords.latitude, lng: p.coords.longitude }); },
        function () { resolve(null); },
        { timeout: 8000, maximumAge: 600000 }
      );
    });
  }

  /* 查附近 iNaturalist 鳥類觀察，回傳 {學名小寫: 次數}，失敗回 null */
  function nearbyCounts(pos) {
    if (!pos) return Promise.resolve(null);
    var url = 'https://api.inaturalist.org/v1/observations?taxon_id=3&lat=' + pos.lat +
      '&lng=' + pos.lng + '&radius=10&per_page=200&order=desc&order_by=created_at' +
      '&only_id=false&fields=taxon.name';
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('nearby ' + r.status);
      return r.json();
    }).then(function (json) {
      var counts = {};
      (json.results || []).forEach(function (o) {
        var name = o.taxon && o.taxon.name;
        if (name) counts[name.toLowerCase()] = (counts[name.toLowerCase()] || 0) + 1;
      });
      return Object.keys(counts).length ? counts : null;
    }).catch(function () { return null; });
  }

  function rank(species, embeddings, emb, counts) {
    var n = species.length, sims = new Float32Array(n), i, j;
    for (i = 0; i < n; i++) {
      var s = 0, base = i * 512;
      for (j = 0; j < 512; j++) s += embeddings[base + j] * emb[j];
      sims[i] = s;
    }
    var maxCount = 0;
    if (counts) Object.keys(counts).forEach(function (k) { if (counts[k] > maxCount) maxCount = counts[k]; });
    var weighted = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var boost = 0;
      if (counts && maxCount > 0) {
        var c = counts[species[i].sci.toLowerCase()] || 0;
        if (c > 0) boost = GPS_BETA * Math.log1p(c) / Math.log1p(maxCount);
      }
      weighted[i] = sims[i] + boost;
    }
    var order = Array.from({ length: n }, function (_, k) { return k; })
      .sort(function (a, b) { return weighted[b] - weighted[a]; });
    var maxW = weighted[order[0]], sum = 0, probs = new Float32Array(n);
    for (i = 0; i < n; i++) { probs[i] = Math.exp((weighted[i] - maxW) * 100); sum += probs[i]; }
    return order.slice(0, 5).map(function (idx) {
      return {
        chinese: species[idx].cn,
        scientific: species[idx].sci,
        score: probs[idx] / sum,
        sim: sims[idx],
        nearbyCount: counts ? (counts[species[idx].sci.toLowerCase()] || 0) : 0
      };
    });
  }

  /* identify(file, onProgress, useGps) -> {candidates, gpsWeighted, lowConfidence}
     onProgress(phase, received, total)：phase 為 'model' 下載進度 */
  function identify(file, onProgress, useGps) {
    var posPromise = useGps ? getPosition() : Promise.resolve(null);
    return Promise.all([loadModel(onProgress), loadData(), preprocess(file), posPromise])
      .then(function (parts) {
        var session = parts[0], data = parts[1], pixels = parts[2], pos = parts[3];
        var ort = window.ort;
        var tensor = new ort.Tensor('float32', pixels, [1, 3, 224, 224]);
        var feeds = {}; feeds[session.inputNames[0]] = tensor;
        return session.run(feeds).then(function (out) {
          var emb = out[session.outputNames[0]].data;
          var norm = 0, i;
          for (i = 0; i < emb.length; i++) norm += emb[i] * emb[i];
          norm = Math.sqrt(norm) || 1;
          var unit = new Float32Array(emb.length);
          for (i = 0; i < emb.length; i++) unit[i] = emb[i] / norm;
          return nearbyCounts(pos).then(function (counts) {
            var candidates = rank(data.species, data.embeddings, unit, counts);
            return {
              candidates: candidates,
              gpsWeighted: !!counts,
              lowConfidence: !candidates.length || candidates[0].score < 0.5
            };
          });
        });
      });
  }

  window.BirdScopeBioCLIP = { identify: identify, MODEL_URL: MODEL_URL };
})();
