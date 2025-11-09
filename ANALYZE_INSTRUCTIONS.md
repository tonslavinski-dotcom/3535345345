# 🔍 Инструкция по анализу сетевых запросов stake.com

## Цель
Найти API endpoint, который stake.com использует для получения нового `sessionID` при загрузке игры.

## Способ 1: Использование готового анализатора

### Шаг 1: Откройте страницу игры на stake.com
Перейдите на: https://stake.com/ru/casino/games/mirrorimage-drop-the-boss-trump

### Шаг 2: Откройте консоль разработчика
Нажмите `F12` или `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)

### Шаг 3: Загрузите анализатор
В консоли выполните один из вариантов:

**Вариант A:** Если файл доступен через ваш сервер:
```javascript
fetch('http://localhost:8080/network-analyzer.js')
  .then(r => r.text())
  .then(code => eval(code));
```

**Вариант B:** Скопируйте содержимое файла `network-analyzer.js` и вставьте в консоль

### Шаг 4: Обновите страницу игры
Нажмите `F5` или `Ctrl+R` для обновления страницы. Анализатор автоматически перехватит все сетевые запросы.

### Шаг 5: Анализируйте запросы
В консоли вы увидите логи всех запросов. Особое внимание обратите на:
- 🔴 **IMPORTANT** - запросы, связанные с session/game/stake-engine
- Запросы с методом `POST` или `GET` к доменам `stake-engine.com`, `stake.com`
- Запросы, содержащие `sessionID` в URL или теле запроса

### Шаг 6: Экспортируйте результаты
В консоли выполните:
```javascript
// Получить все запросы
const requests = getCapturedRequests();
console.table(requests);

// Экспортировать в JSON файл
exportCapturedRequests();
```

## Способ 2: Ручной анализ через DevTools

### Шаг 1: Откройте DevTools
Нажмите `F12` → вкладка **Network**

### Шаг 2: Включите сохранение логов
- Поставьте галочку "Preserve log"
- Очистите список запросов (кнопка 🚫)

### Шаг 3: Обновите страницу игры
Нажмите `F5`

### Шаг 4: Фильтруйте запросы
В поле фильтра введите:
- `session` - для поиска запросов с sessionID
- `stake-engine` - для запросов к игровому серверу
- `game` - для игровых запросов

### Шаг 5: Анализируйте важные запросы
Кликните на запрос и посмотрите:
- **Headers** → Request URL, Request Method, Request Headers
- **Payload** → тело запроса (если есть)
- **Response** → ответ сервера

### Шаг 6: Ищите паттерны
Обратите внимание на:
1. **Запросы при загрузке страницы** - возможно, sessionID получается сразу
2. **Запросы к `/session/start` или похожим endpoint'ам**
3. **WebSocket соединения** - возможно, sessionID приходит через WS
4. **Запросы с параметрами игры** - gameId, currency, language

## Что искать

### Возможные endpoint'ы:
- `POST /api/session/start`
- `POST /api/game/session`
- `GET /api/session/new`
- `POST /frontendService/session`
- WebSocket: `wss://stake-engine.com/ws`

### Возможные параметры запроса:
```json
{
  "gameId": "mirrorimage-drop-the-boss-trump",
  "currency": "USD",
  "language": "ru",
  "demo": true
}
```

### Возможный формат ответа:
```json
{
  "sessionID": "80344e37-3475-430a-8e39-ff6e10b05baf",
  "rgs_url": "rgs.stake-engine.com",
  "currency": "USD"
}
```

## После нахождения endpoint'а

Если вы нашли endpoint, который возвращает sessionID:

1. **Скопируйте URL запроса**
2. **Скопируйте метод (GET/POST)**
3. **Скопируйте заголовки запроса** (особенно Authorization, если есть)
4. **Скопируйте тело запроса** (если POST)
5. **Скопируйте формат ответа**

Затем можно:
- Создать простой скрипт для автоматического получения sessionID
- Интегрировать это в ваш код через функцию `OFFLINE_SESSION_REFRESH_API_URL`
- Или использовать напрямую в `index.html` для генерации новых сессий

## Полезные команды в консоли

```javascript
// Получить все iframe на странице
document.querySelectorAll('iframe').forEach(iframe => {
  console.log('Iframe src:', iframe.src);
  const url = new URL(iframe.src);
  console.log('SessionID:', url.searchParams.get('sessionID'));
  console.log('RGS URL:', url.searchParams.get('rgs_url'));
});

// Перехватить все fetch запросы (альтернатива анализатору)
const originalFetch = window.fetch;
window.fetch = function(...args) {
  console.log('🔵 FETCH:', args[0], args[1]);
  return originalFetch.apply(this, args).then(response => {
    console.log('✅ RESPONSE:', response.url, response.status);
    return response;
  });
};

// Перехватить все XHR запросы
const originalOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url, ...args) {
  console.log('🔵 XHR:', method, url);
  return originalOpen.apply(this, [method, url, ...args]);
};
```

## Примеры найденных endpoint'ов

Если вы нашли endpoint, поделитесь информацией:
- URL endpoint'а
- Метод (GET/POST)
- Необходимые заголовки
- Формат запроса/ответа

Это поможет автоматизировать получение новых sessionID!

