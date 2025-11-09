
// ===== Safe storage helpers (inserted) =====
function storageAvailable(type) {
  try {
    const s = window[type];
    const x = '__test__' + Math.random();
    s.setItem(x, x);
    s.removeItem(x);
    return true;
  } catch (e) { return false; }
}
const __memStore = {};
const drivers = {
  local:  { get: k => safeGetItem(k),  set: (k,v)=>safeSetItem(k, v),  del: k=>safeRemoveItem(k) },
  session:{ get: k => safeGetItem(k), set: (k,v)=>safeSetItem(k, v), del: k=>safeRemoveItem(k) },
  memory: { get: k => (__memStore[k] ?? null), set: (k,v)=>{ __memStore[k]=v; }, del: k=>{ delete __memStore[k]; } },
};
const storage = storageAvailable('localStorage') ? drivers.local
              : storageAvailable('sessionStorage') ? drivers.session
              : drivers.memory;
function safeSetItem(key, value) {
  const str = typeof value === 'string' ? value : (()=>{ try { return JSON.stringify(value); } catch(e){ return String(value); } })();
  try { storage.set(key, str); return true; }
  catch(e1){
    console.warn('[GAME] ⚠️ Не удалось сохранить в storage (step1):', e1);
    try {
      if (storage !== drivers.session && storageAvailable('sessionStorage')) { drivers.session.set(key, str); return true; }
      drivers.memory.set(key, str); return false;
    } catch(e2){
      console.warn('[GAME] ⚠️ Не удалось сохранить в storage (step2):', e2);
      drivers.memory.set(key, str); return false;
    }
  }
}
function safeGetItem(key, fallback=null) {
  try {
    const v = storage.get(key);
    if (v == null) return fallback;
    return v;
  } catch(e){
    console.warn('[GAME] ⚠️ Не удалось прочитать из storage:', e);
    try { return drivers.session.get(key) ?? drivers.memory.get(key) ?? fallback; }
    catch(e2){ return drivers.memory.get(key) ?? fallback; }
  }
}
function safeRemoveItem(key){ try { storage.del(key); } catch(e){ try{ drivers.session.del(key);}catch(_){ delete __memStore[key]; } } }
function safeGetJSON(key, fallback={}) {
  const raw = safeGetItem(key, null);
  if (raw == null) return fallback;
  try { return typeof raw === 'string' ? JSON.parse(raw) : raw; }
  catch(e){ return fallback; }
}
// ===========================================

/* 🔍 Скрипт для извлечения деталей API запроса StartThirdPartyDemoSession */

// Выполните эту команду в консоли после активации анализатора и обновления страницы

(function() {
  const requests = getCapturedRequests();
  
  // Ищем запрос StartThirdPartyDemoSession
  const sessionRequest = requests.find(r => 
    r.body && 
    (r.body.query && r.body.query.includes('StartThirdPartyDemoSession') ||
     r.url && r.url.includes('graphql'))
  );
  
  if (!sessionRequest) {
    console.log('❌ Запрос StartThirdPartyDemoSession не найден');
    console.log('📋 Доступные запросы:', requests.map(r => ({
      url: r.url,
      method: r.method,
      operation: r.body?.query?.match(/mutation\s+(\w+)|query\s+(\w+)/)?.[1] || r.body?.query?.match(/x-operation-name['"]:\s*['"]([^'"]+)/)?.[1]
    })));
    return;
  }
  
  console.log('✅ Найден запрос StartThirdPartyDemoSession!');
  console.log('='.repeat(80));
  
  // Извлекаем детали запроса
  const details = {
    url: sessionRequest.url,
    method: sessionRequest.method,
    headers: sessionRequest.headers,
    body: sessionRequest.body,
    response: sessionRequest.response
  };
  
  console.log('\n📤 ЗАПРОС:');
  console.log('URL:', details.url);
  console.log('Method:', details.method);
  console.log('\n📋 Headers:');
  console.log(JSON.stringify(details.headers, null, 2));
  console.log('\n📦 Body:');
  console.log(JSON.stringify(details.body, null, 2));
  
  // Парсим GraphQL запрос
  if (details.body && details.body.query) {
    console.log('\n🔍 GraphQL Query:');
    console.log(details.body.query);
    
    // Извлекаем переменные
    if (details.body.variables) {
      console.log('\n📝 Variables:');
      console.log(JSON.stringify(details.body.variables, null, 2));
    }
  }
  
  console.log('\n📥 RESPONSE:');
  if (details.response) {
    console.log('Status:', details.response.status);
    console.log('\nResponse Body:');
    console.log(JSON.stringify(details.response.body, null, 2));
    
    // Пытаемся найти sessionID в ответе
    const responseStr = JSON.stringify(details.response.body);
    if (responseStr.includes('sessionID') || responseStr.includes('sessionId') || responseStr.includes('session')) {
      console.log('\n🎯 ВНИМАНИЕ: В ответе найдены упоминания session!');
      
      // Пытаемся извлечь sessionID
      const sessionMatch = responseStr.match(/["']sessionID["']\s*:\s*["']([^"']+)["']/i) ||
                          responseStr.match(/["']sessionId["']\s*:\s*["']([^"']+)["']/i) ||
                          responseStr.match(/sessionID["']?\s*[:=]\s*["']([^"']+)["']/i);
      
      if (sessionMatch) {
        console.log('✅ Найден sessionID:', sessionMatch[1]);
      }
      
      // Пытаемся найти config с sessionID
      if (details.response.body && details.response.body.data) {
        const config = details.response.body.data.startThirdPartyDemoSession?.config;
        if (config) {
          console.log('\n📋 Config из ответа:');
          console.log(config);
          
          // Если config - это строка, пытаемся распарсить
          if (typeof config === 'string') {
            try {
              const parsed = JSON.parse(config);
              console.log('\n📦 Parsed Config:');
              console.log(JSON.stringify(parsed, null, 2));
              
              // Ищем sessionID в распарсенном config
              const configStr = JSON.stringify(parsed);
              const configSessionMatch = configStr.match(/["']sessionID["']\s*:\s*["']([^"']+)["']/i);
              if (configSessionMatch) {
                console.log('\n🎯 SessionID в config:', configSessionMatch[1]);
              }
            } catch (e) {
              console.log('⚠️ Config не является валидным JSON');
            }
          }
        }
      }
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('\n💡 Следующие шаги:');
  console.log('1. Скопируйте URL, метод, headers и body запроса');
  console.log('2. Скопируйте формат ответа');
  console.log('3. Используйте эту информацию для создания функции получения sessionID');
  
  // Сохраняем детали в глобальную переменную для удобства
  window.SESSION_API_DETAILS = details;
  console.log('\n✅ Детали сохранены в window.SESSION_API_DETAILS');
  console.log('Выполните: JSON.stringify(window.SESSION_API_DETAILS, null, 2) для экспорта');
  
})();

