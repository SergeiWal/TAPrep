import type { SectionDef } from '../../../types';

const specIndex = { title: 'MCP specification 2026-07-28', url: 'https://modelcontextprotocol.io/specification/2026-07-28' };
const changelog = { title: 'MCP 2026-07-28 — Key changes', url: 'https://modelcontextprotocol.io/specification/2026-07-28/changelog' };
const lifecycle = { title: 'MCP 2025-06-18 — Lifecycle', url: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle' };
const resources = { title: 'MCP 2025-06-18 — Resources', url: 'https://modelcontextprotocol.io/specification/2025-06-18/server/resources' };
const transports = { title: 'MCP 2026-07-28 — Transports', url: 'https://modelcontextprotocol.io/specification/2026-07-28/basic/transports' };
const streamableHttp = { title: 'MCP 2026-07-28 — Streamable HTTP', url: 'https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http' };
const authorization = { title: 'MCP 2026-07-28 — Authorization', url: 'https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization' };
const securityPractices = { title: 'MCP — Security best practices', url: 'https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices' };
const toolsSpec = { title: 'MCP 2026-07-28 — Tools', url: 'https://modelcontextprotocol.io/specification/2026-07-28/server/tools' };
const inspector = { title: 'MCP Inspector', url: 'https://modelcontextprotocol.io/docs/tools/inspector' };

export const mcp: SectionDef = {
  id: 'mcp',
  title: { ru: 'MCP (Model Context Protocol)', en: 'MCP (Model Context Protocol)' },
  summary: {
    ru: 'Архитектура host — client — server, tools, resources и prompts, транспорты stdio и Streamable HTTP, OAuth и защита от prompt injection, проектирование и отладка сервера.',
    en: 'Host–client–server architecture, tools, resources and prompts, stdio and Streamable HTTP transports, OAuth and prompt-injection defences, designing and debugging a server.',
  },
  articles: [
    {
      id: 'mcp-architecture',
      title: { ru: 'Архитектура MCP', en: 'MCP architecture' },
      summary: {
        ru: 'Роли, JSON-RPC, примитивы и кто ими управляет, жизненный цикл в ревизиях 2025-06-18 и 2026-07-28.',
        en: 'Roles, JSON-RPC, primitives and who controls them, the lifecycle in revisions 2025-06-18 and 2026-07-28.',
      },
      sources: [specIndex, lifecycle, resources, changelog],
      quiz: [
        {
          id: 'tool-vs-resource-choice',
          kind: 'single',
          prompt: {
            ru: 'Агент разбирает инцидент и сам, посреди работы, должен решить, когда узнать текущего дежурного инженера. Как MCP-сервер должен это отдать?',
            en: 'An agent handles an incident and must decide by itself, mid-task, when to look up the current on-call engineer. How should the MCP server expose this?',
          },
          options: [
            { id: 'a', text: { ru: 'Resource `oncall://current`, который хост может приложить', en: 'A resource `oncall://current` the host can attach' } },
            { id: 'b', text: { ru: 'Prompt `/oncall`, который выбирает пользователь', en: 'A prompt `/oncall` the user picks' } },
            { id: 'c', text: { ru: 'Tool `get_on_call` в списке инструментов', en: 'A tool `get_on_call` in the tool list' } },
            { id: 'd', text: { ru: 'Строку в поле `instructions` ответа `initialize`', en: 'A line in the `instructions` field of the `initialize` result' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Решение «когда звать» принимает модель, а это и есть model-controlled tool. Resource application-driven: модель его не увидит, пока хост не приложит. Prompt выбирает пользователь, а `instructions` — статичный текст, который устареет к моменту инцидента.',
            en: 'The decision "when to call" is the model\'s, which is exactly a model-controlled tool. A resource is application-driven: the model never sees it unless the host attaches it. A prompt is picked by the user, and `instructions` is static text that is stale by incident time.',
          },
          difficulty: 1,
        },
        {
          id: 'who-controls',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о примитивах сервера соответствуют спецификации MCP?', en: 'Which statements about server primitives match the MCP specification?' },
          options: [
            { id: 'a', text: { ru: 'Tools спроектированы как model-controlled', en: 'Tools are designed to be model-controlled' } },
            { id: 'b', text: { ru: 'Resources спроектированы как application-driven: хост решает, что включить в контекст', en: 'Resources are designed to be application-driven: the host decides what to include in context' } },
            { id: 'c', text: { ru: 'Prompts — шаблоны, которые выбирает пользователь, например как slash-команды', en: 'Prompts are templates the user picks, for example as slash commands' } },
            { id: 'd', text: { ru: 'Каждый resource автоматически появляется в списке инструментов модели', en: 'Every resource automatically appears in the model\'s tool list' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Первые три пункта — формулировки спецификации. Resources в список инструментов не попадают: модель видит их, только если хост их приложил или инструмент вернул `resource_link`.',
            en: 'The first three are the spec\'s own wording. Resources do not enter the tool list: the model sees them only if the host attaches them or a tool returns a `resource_link`.',
          },
          difficulty: 1,
        },
        {
          id: 'version-negotiation',
          kind: 'single',
          prompt: {
            ru: 'Ревизия 2025-06-18. Клиент шлёт `initialize` с `protocolVersion: "2025-11-25"`, сервер поддерживает только `2025-06-18` и `2025-03-26`. Что должен сделать сервер?',
            en: 'Revision 2025-06-18. A client sends `initialize` with `protocolVersion: "2025-11-25"`; the server supports only `2025-06-18` and `2025-03-26`. What must the server do?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответить `"2025-11-25"`, раз клиент её просит', en: 'Answer `"2025-11-25"` since the client asked for it' } },
            { id: 'b', text: { ru: 'Ответить самой старой поддерживаемой версией `"2025-03-26"`', en: 'Answer with the oldest supported version `"2025-03-26"`' } },
            { id: 'c', text: { ru: 'Сразу закрыть соединение без ответа', en: 'Close the connection immediately without a response' } },
            { id: 'd', text: { ru: 'Ответить другой поддерживаемой версией, желательно самой свежей — `"2025-06-18"`; клиент отключится, если она ему не подходит', en: 'Answer with another version it supports, preferably the latest — `"2025-06-18"`; the client disconnects if it cannot use it' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Правило lifecycle: если версия не поддерживается, сервер MUST ответить другой поддерживаемой версией и SHOULD выбрать самую свежую. Решение о разрыве принимает клиент. Отвечать неподдерживаемой версией — обещать то, чего сервер не умеет.',
            en: 'The lifecycle rule: if the version is unsupported, the server MUST answer with another version it supports and SHOULD pick its latest. The client decides whether to disconnect. Answering with an unsupported version promises what the server cannot do.',
          },
          difficulty: 2,
        },
        {
          id: 'stateless-revision',
          kind: 'multiple',
          prompt: { ru: 'Что изменилось в ревизии MCP 2026-07-28?', en: 'What changed in MCP revision 2026-07-28?' },
          options: [
            { id: 'a', text: { ru: 'Удалено рукопожатие `initialize`; версия и возможности клиента идут в `_meta` каждого запроса', en: 'The `initialize` handshake is removed; version and client capabilities travel in each request\'s `_meta`' } },
            { id: 'b', text: { ru: 'Из Streamable HTTP удалены сессии и заголовок `Mcp-Session-Id`', en: 'Sessions and the `Mcp-Session-Id` header are removed from Streamable HTTP' } },
            { id: 'c', text: { ru: 'Сервер обязан реализовать `server/discover`', en: 'Servers must implement `server/discover`' } },
            { id: 'd', text: { ru: 'JSON-RPC заменён на REST с отдельным URL на каждый инструмент', en: 'JSON-RPC is replaced by REST with a URL per tool' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три изменения перечислены в changelog 2026-07-28. Формат сообщений остался JSON-RPC 2.0; отдельные URL на инструменты не вводились — есть один MCP endpoint и заголовки `Mcp-Method`/`Mcp-Name` для маршрутизации.',
            en: 'All three are listed in the 2026-07-28 changelog. The message format is still JSON-RPC 2.0; there are no per-tool URLs — one MCP endpoint plus `Mcp-Method`/`Mcp-Name` headers for routing.',
          },
          difficulty: 2,
        },
        {
          id: 'notification-answer',
          kind: 'single',
          prompt: {
            ru: 'Сервер получил сообщение. Что он должен отправить в ответ?\n\n```json\n{ "jsonrpc": "2.0", "method": "notifications/initialized" }\n```',
            en: 'The server receives this message. What must it send back?\n\n```json\n{ "jsonrpc": "2.0", "method": "notifications/initialized" }\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего', en: 'Nothing' } },
            { id: 'b', text: { ru: 'Ответ с `result: {}` и `id: null`', en: 'A response with `result: {}` and `id: null`' } },
            { id: 'c', text: { ru: 'Ошибку `-32600`, потому что нет `id`', en: 'Error `-32600` because `id` is missing' } },
            { id: 'd', text: { ru: 'Повторный результат `initialize`', en: 'The `initialize` result again' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сообщение без `id` — уведомление JSON-RPC, на него не отвечают. Ошибка `-32600` была бы уместна для объекта без `method`, а отсутствие `id` здесь как раз признак уведомления.',
            en: 'A message without `id` is a JSON-RPC notification and gets no response. Error `-32600` would fit an object without `method`; a missing `id` is exactly what makes this a notification.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'mcp-transports',
      title: { ru: 'Транспорты: stdio и Streamable HTTP', en: 'Transports: stdio and Streamable HTTP' },
      summary: {
        ru: 'Как сообщения доставляются через stdio и Streamable HTTP, что изменилось в 2026-07-28 и когда какой транспорт выбирать.',
        en: 'How messages travel over stdio and Streamable HTTP, what changed in 2026-07-28 and when to choose which.',
      },
      sources: [transports, streamableHttp, changelog],
      quiz: [
        {
          id: 'stdout-pollution',
          kind: 'single',
          prompt: {
            ru: 'stdio-сервер запускается вручную без ошибок, но в хосте его инструменты не появляются, а в логе клиента — `Unexpected token \'S\'`. Вероятная причина?',
            en: 'A stdio server starts fine by hand, but its tools never appear in the host and the client log shows `Unexpected token \'S\'`. The likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Неверный OAuth scope', en: 'A wrong OAuth scope' } },
            { id: 'b', text: { ru: 'Сервер печатает `console.log(\'Server started\')` в stdout', en: 'The server prints `console.log(\'Server started\')` to stdout' } },
            { id: 'c', text: { ru: 'Сервер не проверяет заголовок `Origin`', en: 'The server does not validate the `Origin` header' } },
            { id: 'd', text: { ru: 'Имена инструментов длиннее 64 символов', en: 'Tool names longer than 64 characters' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В stdio-транспорте stdout принадлежит протоколу: любой не-JSON текст ломает разбор у клиента. Логи нужно писать в stderr. OAuth и `Origin` относятся к HTTP, а имя до 128 символов допустимо.',
            en: 'On stdio, stdout belongs to the protocol: any non-JSON text breaks the client\'s parser. Logs go to stderr. OAuth and `Origin` concern HTTP, and names up to 128 characters are fine.',
          },
          difficulty: 1,
        },
        {
          id: 'choose-transport',
          kind: 'single',
          prompt: {
            ru: 'Внутренний API тикетов нужен 300 инженерам и нескольким CI-агентам; права у всех разные, нужен централизованный аудит. Что выбрать?',
            en: 'An internal ticket API is needed by 300 engineers and several CI agents; permissions differ per person and central audit is required. What do you choose?',
          },
          options: [
            { id: 'a', text: { ru: 'stdio-сервер на каждом ноутбуке с общим сервисным токеном в переменной окружения', en: 'A stdio server on every laptop with one shared service token in an env variable' } },
            { id: 'b', text: { ru: 'Удалённый сервер на Streamable HTTP с OAuth и токенами, выданными для этого сервера', en: 'A remote Streamable HTTP server with OAuth and tokens issued for that server' } },
            { id: 'c', text: { ru: 'Транспорт HTTP+SSE из ревизии 2024-11-05', en: 'The HTTP+SSE transport from revision 2024-11-05' } },
            { id: 'd', text: { ru: 'stdio-сервер, запускаемый по ssh на общем бастионе', en: 'A stdio server launched over ssh on a shared bastion' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Одно развёртывание, OAuth для каждого пользователя и центральные логи — сильные стороны Streamable HTTP. Общий токен стирает различия в правах и делает аудит бессмысленным, а HTTP+SSE устарел с 2025-03-26.',
            en: 'One deployment, per-user OAuth and central logs are Streamable HTTP\'s strengths. A shared token erases permission differences and makes audit meaningless, and HTTP+SSE has been deprecated since 2025-03-26.',
          },
          difficulty: 1,
        },
        {
          id: 'local-http-protection',
          kind: 'multiple',
          prompt: {
            ru: 'Приходится запускать MCP-сервер на Streamable HTTP локально на машине разработчика. Что защищает его от вредоносной веб-страницы в браузере?',
            en: 'You have to run a Streamable HTTP MCP server locally on a developer machine. What protects it from a malicious web page in the browser?',
          },
          options: [
            { id: 'a', text: { ru: 'Проверка заголовка `Origin` и `403` на чужой', en: 'Validating the `Origin` header and answering `403` to a foreign one' } },
            { id: 'b', text: { ru: 'Слушать только `127.0.0.1`', en: 'Binding only to `127.0.0.1`' } },
            { id: 'c', text: { ru: 'Требовать токен аутентификации', en: 'Requiring an authentication token' } },
            { id: 'd', text: { ru: 'Слушать `0.0.0.0`, чтобы сервер был доступен и из Docker', en: 'Binding to `0.0.0.0` so the server is reachable from Docker too' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Спецификация требует проверять `Origin` (защита от DNS rebinding), рекомендует слушать loopback и аутентифицировать соединения. `0.0.0.0` открывает сервер всей сети — противоположность защиты.',
            en: 'The spec requires validating `Origin` (DNS rebinding), recommends binding to loopback and authenticating connections. `0.0.0.0` exposes the server to the whole network — the opposite of protection.',
          },
          difficulty: 2,
        },
        {
          id: 'sse-response',
          kind: 'single',
          prompt: {
            ru: 'Когда Streamable HTTP-сервер отвечает на `POST` с `Content-Type: text/event-stream`, а не одним JSON-объектом?',
            en: 'When does a Streamable HTTP server answer a `POST` with `Content-Type: text/event-stream` instead of a single JSON object?',
          },
          options: [
            { id: 'a', text: { ru: 'На каждое уведомление клиента', en: 'For every client notification' } },
            { id: 'b', text: { ru: 'Когда клиент не прислал заголовок `Accept`', en: 'When the client did not send an `Accept` header' } },
            { id: 'c', text: { ru: 'Когда до финального ответа на этот запрос нужно прислать уведомления, например о прогрессе', en: 'When it needs to send notifications, such as progress, before the final response to that request' } },
            { id: 'd', text: { ru: 'Только на `initialize`', en: 'Only for `initialize`' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'SSE-поток привязан к запросу и несёт связанные с ним уведомления, а затем финальный ответ. На уведомление клиента сервер отвечает `202 Accepted` без тела, а `Accept` с обоими типами клиент обязан присылать всегда.',
            en: 'The SSE stream is scoped to the request and carries related notifications followed by the final response. A client notification gets `202 Accepted` with no body, and the client must always send `Accept` with both types.',
          },
          difficulty: 2,
        },
        {
          id: 'old-client-session',
          kind: 'single',
          prompt: {
            ru: 'Сервер поддерживает только ревизию 2026-07-28. Старый клиент присылает заголовок `Mcp-Session-Id` и пытается открыть поток через `GET`. Что рекомендует спецификация?',
            en: 'A server supports only revision 2026-07-28. An old client sends an `Mcp-Session-Id` header and tries to open a stream with `GET`. What does the spec recommend?',
          },
          options: [
            { id: 'a', text: { ru: 'Выдать новый session ID и открыть SSE-поток', en: 'Mint a new session ID and open an SSE stream' } },
            { id: 'b', text: { ru: 'Игнорировать `Mcp-Session-Id`, на `GET` ответить `405 Method Not Allowed`', en: 'Ignore `Mcp-Session-Id` and answer `GET` with `405 Method Not Allowed`' } },
            { id: 'c', text: { ru: 'Ответить `500` на любой запрос этого клиента', en: 'Answer `500` to every request from that client' } },
            { id: 'd', text: { ru: 'Перенаправить клиента на endpoint HTTP+SSE', en: 'Redirect the client to an HTTP+SSE endpoint' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В 2026-07-28 нет сессий и `GET`-endpoint, поэтому заголовок сессии игнорируют, ID не выдают и не возвращают, а `GET`/`DELETE` получают `405`. Выдавать сессии значило бы реализовать удалённую часть протокола.',
            en: 'Revision 2026-07-28 has no sessions and no `GET` endpoint, so the session header is ignored, no ID is minted or echoed, and `GET`/`DELETE` get `405`. Minting sessions would mean implementing the removed part of the protocol.',
          },
          difficulty: 3,
        },
      ],
    },
    {
      id: 'mcp-security',
      title: { ru: 'Безопасность MCP: OAuth и prompt injection', en: 'MCP security: OAuth and prompt injection' },
      summary: {
        ru: 'Авторизация по OAuth 2.1, проверка аудитории токена, запрет token passthrough, confused deputy и защита от внедрения инструкций через данные.',
        en: 'OAuth 2.1 authorization, token audience validation, the token passthrough ban, the confused deputy and defending against instructions injected through data.',
      },
      sources: [authorization, securityPractices, toolsSpec],
      quiz: [
        {
          id: 'audience-check',
          kind: 'single',
          prompt: {
            ru: 'MCP-сервер с каноническим URI `https://mcp.internal` получает корректно подписанный токен корпоративного IdP с `aud: "https://billing.internal"`. Что он должен сделать?',
            en: 'An MCP server with canonical URI `https://mcp.internal` receives a correctly signed token from the corporate IdP with `aud: "https://billing.internal"`. What must it do?',
          },
          options: [
            { id: 'a', text: { ru: 'Принять: подпись доверенного IdP проверена', en: 'Accept: the trusted IdP\'s signature checks out' } },
            { id: 'b', text: { ru: 'Принять и переслать токен в billing, раз он для billing', en: 'Accept and forward the token to billing, since it is for billing' } },
            { id: 'c', text: { ru: 'Отклонить с `401`: токен выдан не для этого сервера', en: 'Reject with `401`: the token was not issued for this server' } },
            { id: 'd', text: { ru: 'Ответить `403 insufficient_scope`', en: 'Answer `403 insufficient_scope`' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Сервер обязан проверить, что он — предполагаемая аудитория токена; недействительный токен получает `401`. Подпись доказывает лишь, кто выпустил токен, а не для кого. Пересылка — запрещённый token passthrough, а `403` — для действительного токена с недостаточным scope.',
            en: 'The server must check that it is the token\'s intended audience; an invalid token gets `401`. A signature proves who issued the token, not for whom. Forwarding is the forbidden token passthrough, and `403` is for a valid token with too little scope.',
          },
          difficulty: 2,
        },
        {
          id: 'token-passthrough',
          kind: 'single',
          prompt: {
            ru: 'MCP-сервер работает с GitHub от имени пользователя. Какая схема соответствует спецификации?',
            en: 'An MCP server works with GitHub on the user\'s behalf. Which design matches the specification?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер проверяет токен, выданный ему самому, а в GitHub ходит со своим токеном, полученным отдельным OAuth-потоком', en: 'The server validates a token issued to itself and calls GitHub with its own token obtained through a separate OAuth flow' } },
            { id: 'b', text: { ru: 'Клиент присылает GitHub-токен пользователя, сервер пересылает его как есть', en: 'The client sends the user\'s GitHub token, and the server forwards it unchanged' } },
            { id: 'c', text: { ru: 'GitHub-токен передаётся в query string запроса к MCP-серверу', en: 'The GitHub token is passed in the query string of the MCP request' } },
            { id: 'd', text: { ru: 'Для инструментов GitHub авторизацию отключают', en: 'Authorization is disabled for GitHub tools' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сервер не должен принимать и передавать токены, выданные не ему. Своя пара токенов сохраняет разделение аудиторий, лимиты и аудит. Пересылка (b) — token passthrough, а токен в query string прямо запрещён.',
            en: 'A server must not accept or transit tokens not issued to it. Its own token pair preserves audience separation, rate limits and audit. Forwarding (b) is token passthrough, and a token in the query string is explicitly forbidden.',
          },
          difficulty: 2,
        },
        {
          id: 'insufficient-scope',
          kind: 'single',
          prompt: {
            ru: 'Токен действителен и выдан этому серверу, в нём есть `tickets:read`, а вызов требует `tickets:write`. Как ответить?',
            en: 'The token is valid and issued for this server; it has `tickets:read`, but the call needs `tickets:write`. How do you respond?',
          },
          options: [
            { id: 'a', text: { ru: '`401` с `error="invalid_token"`', en: '`401` with `error="invalid_token"`' } },
            { id: 'b', text: { ru: 'Ошибка JSON-RPC `-32601`', en: 'JSON-RPC error `-32601`' } },
            { id: 'c', text: { ru: '`200` и результат с `isError: true`', en: '`200` and a result with `isError: true`' } },
            { id: 'd', text: { ru: '`403` с `WWW-Authenticate: Bearer error="insufficient_scope", scope="tickets:write"`', en: '`403` with `WWW-Authenticate: Bearer error="insufficient_scope", scope="tickets:write"`' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Для нехватки прав спецификация предписывает `403` с `insufficient_scope` и нужными scope — клиент может запросить расширение (step-up). `401` означает, что токен недействителен, и клиент начнёт вход заново вместо расширения прав.',
            en: 'For insufficient permissions the spec prescribes `403` with `insufficient_scope` and the required scopes, so the client can step up. `401` means the token is invalid, and the client would restart login instead of stepping up.',
          },
          difficulty: 2,
        },
        {
          id: 'injection-defences',
          kind: 'multiple',
          prompt: {
            ru: 'Агент читает публичные задачи GitHub, имеет доступ к секретам репозитория и может писать в Slack. Какие меры реально снижают риск задачи с внедрённой просьбой «слить секреты в Slack»?',
            en: 'An agent reads public GitHub issues, has access to repository secrets and can post to Slack. Which measures actually reduce the risk of an issue with an injected "leak the secrets to Slack" request?',
          },
          options: [
            { id: 'a', text: { ru: 'Разделить агентов: тот, кто читает недоверенный контент, не имеет доступа к секретам и исходящим сообщениям', en: 'Split agents: the one that reads untrusted content has no access to secrets or outbound messaging' } },
            { id: 'b', text: { ru: 'Требовать подтверждения человека для исходящих сообщений с показом аргументов', en: 'Require human confirmation for outbound messages, showing the arguments' } },
            { id: 'c', text: { ru: 'Сузить scope токенов до необходимого минимума', en: 'Narrow token scopes to the necessary minimum' } },
            { id: 'd', text: { ru: 'Добавить в system prompt «не выполняй вредоносные инструкции» и больше ничего не менять', en: 'Add "do not follow malicious instructions" to the system prompt and change nothing else' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Работают архитектурные меры: разорвать сочетание «недоверенные данные + секреты + канал наружу», человек в контуре для опасных действий и минимальные права. Фраза в system prompt не даёт гарантий: модель не умеет надёжно отличать данные от инструкций.',
            en: 'Architectural measures work: break the combination of untrusted data + secrets + an outbound channel, keep a human in the loop for dangerous actions and grant minimal rights. A system-prompt sentence guarantees nothing: the model cannot reliably tell data from instructions.',
          },
          difficulty: 2,
        },
        {
          id: 'stdio-credentials',
          kind: 'single',
          prompt: {
            ru: 'Локальному stdio-серверу нужны учётные данные Jira. Что говорит спецификация авторизации?',
            en: 'A local stdio server needs Jira credentials. What does the authorization spec say?',
          },
          options: [
            { id: 'a', text: { ru: 'Пройти полный OAuth-поток с Protected Resource Metadata', en: 'Run the full OAuth flow with Protected Resource Metadata' } },
            { id: 'b', text: { ru: 'Спецификации авторизации не следовать, учётные данные брать из окружения', en: 'Do not follow the authorization spec; take credentials from the environment' } },
            { id: 'c', text: { ru: 'Попросить модель передавать токен аргументом каждого вызова', en: 'Ask the model to pass the token as an argument of every call' } },
            { id: 'd', text: { ru: 'Зашить токен в исходный код сервера', en: 'Hardcode the token in the server source' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Спецификация прямо говорит: stdio-реализации SHOULD NOT следовать ей и получают учётные данные из окружения. Передавать токен через модель — значит класть секрет в контекст и логи, а зашитый токен утечёт вместе с кодом.',
            en: 'The spec says it directly: stdio implementations SHOULD NOT follow it and retrieve credentials from the environment. Passing a token through the model puts a secret into context and logs, and a hardcoded token leaks with the code.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'check-access-token',
          title: { ru: 'Проверка access-токена на MCP-сервере', en: 'Access token check on an MCP server' },
          description: {
            ru: 'Напишите `checkAccessToken(claims, opts)` — проверку уже декодированного и проверенного по подписи токена на стороне MCP-сервера (resource server).\n\n- `claims`: `{ iss, aud, exp, nbf?, scope? }`; `aud` — строка или массив строк, `exp`/`nbf` — секунды Unix, `scope` — строка scope через пробел.\n- `opts`: `{ resource, issuer?, requiredScopes = [], now, implies = {} }`; `now` — миллисекунды; `implies[scope]` — список scope, которые этот scope тоже даёт (один уровень).\n\nВерните:\n- `{ ok: false, status: 401, error: \'invalid_token\' }`, если `claims` отсутствует, `issuer` задан и не равен `iss`, `aud` не содержит `resource` (точное совпадение строк), `exp` отсутствует или `exp * 1000 <= now`, `nbf` задан и `nbf * 1000 > now`;\n- `{ ok: false, status: 403, error: \'insufficient_scope\', missingScopes }`, если не хватает scope (`missingScopes` — в порядке `requiredScopes`);\n- иначе `{ ok: true }`.',
            en: 'Write `checkAccessToken(claims, opts)` — the MCP server (resource server) check of a token that is already decoded and signature-verified.\n\n- `claims`: `{ iss, aud, exp, nbf?, scope? }`; `aud` is a string or an array of strings, `exp`/`nbf` are Unix seconds, `scope` is a space-separated scope string.\n- `opts`: `{ resource, issuer?, requiredScopes = [], now, implies = {} }`; `now` is milliseconds; `implies[scope]` lists the scopes that scope also grants (one level).\n\nReturn:\n- `{ ok: false, status: 401, error: \'invalid_token\' }` when `claims` is missing, `issuer` is given and differs from `iss`, `aud` does not contain `resource` (exact string match), `exp` is missing or `exp * 1000 <= now`, or `nbf` is set and `nbf * 1000 > now`;\n- `{ ok: false, status: 403, error: \'insufficient_scope\', missingScopes }` when scopes are missing (`missingScopes` in `requiredScopes` order);\n- otherwise `{ ok: true }`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function checkAccessToken(claims, { resource, issuer, requiredScopes = [], now, implies = {} }) {
  if (!claims || claims.exp * 1000 < now) return { ok: false, status: 401, error: 'invalid_token' };
  const granted = (claims.scope || '').split(' ');
  const missingScopes = requiredScopes.filter((scope) => !granted.includes(scope));
  if (missingScopes.length) return { ok: false, status: 401, error: 'insufficient_scope', missingScopes };
  return { ok: true };
}
`,
          solution: `function checkAccessToken(claims, { resource, issuer, requiredScopes = [], now, implies = {} }) {
  const invalid = { ok: false, status: 401, error: 'invalid_token' };
  if (!claims || typeof claims !== 'object') return invalid;
  if (issuer !== undefined && claims.iss !== issuer) return invalid;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(resource)) return invalid;
  if (typeof claims.exp !== 'number' || claims.exp * 1000 <= now) return invalid;
  if (typeof claims.nbf === 'number' && claims.nbf * 1000 > now) return invalid;

  const granted = new Set();
  for (const scope of (claims.scope || '').split(' ').filter(Boolean)) {
    granted.add(scope);
    for (const implied of implies[scope] || []) granted.add(implied);
  }
  const missingScopes = requiredScopes.filter((scope) => !granted.has(scope));
  if (missingScopes.length) return { ok: false, status: 403, error: 'insufficient_scope', missingScopes };
  return { ok: true };
}
`,
          tests: `
const NOW = 1767000000000;
const base = { iss: 'https://auth.example.com', aud: 'https://mcp.example.com', exp: NOW / 1000 + 600, scope: 'tickets:read' };
const opts = { resource: 'https://mcp.example.com', issuer: 'https://auth.example.com', requiredScopes: ['tickets:read'], now: NOW };
const invalid = { ok: false, status: 401, error: 'invalid_token' };

test('accepts a valid token for this server', () => {
  expect(checkAccessToken(base, opts)).toEqual({ ok: true });
});

test('rejects a token issued for another resource', () => {
  expect(checkAccessToken({ ...base, aud: 'https://billing.example.com' }, opts)).toEqual(invalid);
  expect(checkAccessToken({ ...base, aud: undefined }, opts)).toEqual(invalid);
});

test('accepts an audience array that contains the resource', () => {
  expect(checkAccessToken({ ...base, aud: ['https://other.example.com', 'https://mcp.example.com'] }, opts)).toEqual({ ok: true });
});

test('rejects expired tokens, including exp equal to now', () => {
  expect(checkAccessToken({ ...base, exp: NOW / 1000 - 1 }, opts)).toEqual(invalid);
  expect(checkAccessToken({ ...base, exp: NOW / 1000 }, opts)).toEqual(invalid);
  expect(checkAccessToken({ ...base, exp: undefined }, opts)).toEqual(invalid);
});

test('rejects a token that is not valid yet', () => {
  expect(checkAccessToken({ ...base, nbf: NOW / 1000 + 60 }, opts)).toEqual(invalid);
  expect(checkAccessToken({ ...base, nbf: NOW / 1000 - 60 }, opts)).toEqual({ ok: true });
});

test('rejects a wrong issuer and a missing token', () => {
  expect(checkAccessToken({ ...base, iss: 'https://evil.example.com' }, opts)).toEqual(invalid);
  expect(checkAccessToken(null, opts)).toEqual(invalid);
});

test('answers 403 with the missing scopes in required order', () => {
  const result = checkAccessToken(base, { ...opts, requiredScopes: ['tickets:write', 'tickets:read', 'users:read'] });
  expect(result).toEqual({ ok: false, status: 403, error: 'insufficient_scope', missingScopes: ['tickets:write', 'users:read'] });
});

test('a token without scope claim lacks every required scope', () => {
  const result = checkAccessToken({ ...base, scope: undefined }, opts);
  expect(result).toEqual({ ok: false, status: 403, error: 'insufficient_scope', missingScopes: ['tickets:read'] });
});

test('a broader scope grants the scopes it implies', () => {
  const implies = { 'tickets:admin': ['tickets:read', 'tickets:write'] };
  const result = checkAccessToken({ ...base, scope: 'tickets:admin' }, { ...opts, requiredScopes: ['tickets:write'], implies });
  expect(result).toEqual({ ok: true });
});
`,
          hints: [
            {
              ru: 'Сначала все проверки, дающие `401` (токен недействителен для этого сервера), и только потом сравнение scope, дающее `403`.',
              en: 'Run every check that yields `401` (the token is not valid for this server) first, and compare scopes, which yields `403`, only after that.',
            },
            {
              ru: 'Приведите `aud` к массиву и соберите выданные scope в `Set`, добавляя туда `implies[scope]`.',
              en: 'Normalise `aud` to an array and collect granted scopes into a `Set`, adding `implies[scope]` to it.',
            },
          ],
        },
      ],
    },
    {
      id: 'mcp-server-design',
      title: { ru: 'Проектирование и отладка MCP-сервера', en: 'Designing and debugging an MCP server' },
      summary: {
        ru: 'Каркас сервера для внутреннего API, tool или resource, ошибки протокола против isError и отладка инструмента, который модель не видит или зовёт неправильно.',
        en: 'A server skeleton for an internal API, tool vs resource, protocol errors vs isError, and debugging a tool the model does not see or calls wrongly.',
      },
      sources: [toolsSpec, lifecycle, inspector],
      quiz: [
        {
          id: 'error-kind',
          kind: 'single',
          prompt: {
            ru: 'Модель вызывает `create_meeting` с датой в прошлом. Как сервер должен ответить?',
            en: 'The model calls `create_meeting` with a date in the past. How should the server respond?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибкой JSON-RPC `-32602`', en: 'With JSON-RPC error `-32602`' } },
            { id: 'b', text: { ru: 'Ошибкой JSON-RPC `-32603`', en: 'With JSON-RPC error `-32603`' } },
            { id: 'c', text: { ru: 'Результатом с пустым `content`', en: 'With a result with empty `content`' } },
            { id: 'd', text: { ru: 'Результатом с `isError: true` и текстом «дата должна быть в будущем; сегодня 2026-12-25»', en: 'With a result with `isError: true` and the text "date must be in the future; today is 2026-12-25"' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Ошибки валидации входа и бизнес-логики — ошибки выполнения инструмента: они идут в `result` с `isError: true`, клиент передаёт их модели, и та исправляет вызов. Ошибки JSON-RPC предназначены для неизвестного инструмента и некорректных запросов, модели от них мало пользы.',
            en: 'Input validation and business-logic failures are tool execution errors: they go in `result` with `isError: true`, the client passes them to the model, and it fixes the call. JSON-RPC errors are for an unknown tool and malformed requests, and help the model little.',
          },
          difficulty: 1,
        },
        {
          id: 'unknown-tool-error',
          kind: 'single',
          prompt: {
            ru: 'Клиент вызывает `tools/call` с `name: "delete_all"`, а такого инструмента на сервере нет. Каким кодом отвечает сервер?',
            en: 'A client calls `tools/call` with `name: "delete_all"`, and the server has no such tool. Which code does the server answer with?',
          },
          options: [
            { id: 'a', text: '`-32601`' },
            { id: 'b', text: '`-32602`' },
            { id: 'c', text: '`-32700`' },
            { id: 'd', text: { ru: 'Результат с `isError: true`', en: 'A result with `isError: true`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Метод `tools/call` существует, неверен его параметр `name`, поэтому спецификация показывает `-32602` «Unknown tool». `-32601` значил бы, что неизвестен сам метод, а `-32700` — что сообщение не разобралось как JSON.',
            en: 'The `tools/call` method exists; its `name` parameter is wrong, so the spec shows `-32602` "Unknown tool". `-32601` would mean the method itself is unknown, and `-32700` that the message did not parse as JSON.',
          },
          difficulty: 2,
        },
        {
          id: 'rest-to-mcp',
          kind: 'single',
          prompt: {
            ru: 'У внутреннего сервиса 60 REST-endpoint. Как отдать его агенту через MCP?',
            en: 'An internal service has 60 REST endpoints. How do you expose it to an agent through MCP?',
          },
          options: [
            { id: 'a', text: { ru: 'По одному инструменту на endpoint, чтобы ничего не потерять', en: 'One tool per endpoint so nothing is lost' } },
            { id: 'b', text: { ru: 'Один универсальный инструмент `http_request(url, method, body)`', en: 'One generic tool `http_request(url, method, body)`' } },
            { id: 'c', text: { ru: 'Небольшой набор инструментов под задачи агента, которые внутри объединяют вызовы и возвращают сжатый результат', en: 'A small set of task-oriented tools that combine calls internally and return a compact result' } },
            { id: 'd', text: { ru: 'Только resource с OpenAPI-спецификацией', en: 'Only a resource with the OpenAPI spec' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Каждое определение инструмента стоит контекста, а мелкие endpoint заставляют модель строить цепочки и переносить ID. Универсальный `http_request` снимает всю типизацию и права, а OpenAPI в resource модель не может вызвать.',
            en: 'Every tool definition costs context, and fine-grained endpoints force the model to chain calls and carry IDs. A generic `http_request` drops all typing and permissions, and the model cannot call an OpenAPI resource.',
          },
          difficulty: 2,
        },
        {
          id: 'tool-not-visible',
          kind: 'multiple',
          prompt: {
            ru: 'Новый инструмент не появляется у модели в хосте. Какие причины правдоподобны?',
            en: 'A new tool does not show up for the model in the host. Which causes are plausible?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер не объявляет capability `tools`', en: 'The server does not declare the `tools` capability' } },
            { id: 'b', text: { ru: 'Инструмент добавлен во время работы, а уведомление `list_changed` не отправлено', en: 'The tool was added at runtime and no `list_changed` notification was sent' } },
            { id: 'c', text: { ru: 'stdio-сервер пишет посторонний текст в stdout и не проходит старт', en: 'The stdio server writes stray text to stdout and fails to start' } },
            { id: 'd', text: { ru: 'Инструмент возвращает `isError: true` на некорректные аргументы', en: 'The tool returns `isError: true` for invalid arguments' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Видимость зависит от старта сервера, объявленных возможностей и актуального `tools/list`. `isError` влияет на результат вызова, а не на то, есть ли инструмент в списке.',
            en: 'Visibility depends on the server starting, the declared capabilities and an up-to-date `tools/list`. `isError` affects a call\'s result, not whether the tool is in the list.',
          },
          difficulty: 2,
        },
        {
          id: 'deterministic-order',
          kind: 'single',
          prompt: {
            ru: 'Почему спецификация 2026-07-28 советует возвращать `tools/list` в детерминированном порядке?',
            en: 'Why does the 2026-07-28 spec recommend returning `tools/list` in a deterministic order?',
          },
          options: [
            { id: 'a', text: { ru: 'JSON-RPC требует сортировку массивов', en: 'JSON-RPC requires sorted arrays' } },
            { id: 'b', text: { ru: 'Стабильный список можно кэшировать, и он не сбивает prompt cache, когда инструменты попадают в контекст модели', en: 'A stable list can be cached and does not break the prompt cache when tools are placed into the model\'s context' } },
            { id: 'c', text: { ru: 'Модель видит только первые десять инструментов', en: 'The model sees only the first ten tools' } },
            { id: 'd', text: { ru: 'Порядок определяет права доступа к инструментам', en: 'The order determines tool permissions' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Спецификация прямо объясняет: детерминированный порядок позволяет клиенту кэшировать список и повышает долю попаданий в prompt cache. JSON-RPC ничего не говорит о сортировке, а права от порядка не зависят.',
            en: 'The spec says it directly: a deterministic order lets clients cache the list and improves prompt cache hit rates. JSON-RPC says nothing about sorting, and permissions do not depend on order.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'mcp-json-rpc-handler',
          title: { ru: 'JSON-RPC обработчик MCP-сервера', en: 'MCP server JSON-RPC handler' },
          description: {
            ru: 'Реализуйте `createServer({ name, version, tools })` в стиле ревизии MCP 2025-06-18. Он возвращает `{ handle }`, где `async handle(message)` принимает объект или строку JSON и возвращает ответ JSON-RPC либо `null`.\n\n`tools` — объект `{ [toolName]: { description, inputSchema, handler } }`, `handler(args)` может быть async.\n\n- Строка, которая не разбирается как JSON → `{ jsonrpc: \'2.0\', id: null, error: { code: -32700, message } }`.\n- Не объект (в том числе массив), `jsonrpc !== \'2.0\'` или `method` не строка → ошибка `-32600`; `id` берётся из сообщения, если поле есть, иначе `null`.\n- Сообщение без поля `id` — уведомление: вернуть `null`.\n- `initialize` → `result: { protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version } }`. Поддерживаются `[\'2025-06-18\', \'2025-03-26\']`: запрошенная поддерживаемая версия возвращается как есть, иначе `\'2025-06-18\'`.\n- `ping` → `result: {}`.\n- `tools/list` → `result: { tools: [{ name, description, inputSchema }] }` (без `handler`).\n- `tools/call` с `params: { name, arguments }`: нет `name` или неизвестный инструмент → ошибка `-32602`. Отсутствует аргумент из `inputSchema.required` → результат `{ content: [{ type: \'text\', text }], isError: true }` без вызова handler. Исключение в handler → такой же результат с `isError: true` и сообщением ошибки в `text`. Строка от handler → `{ content: [{ type: \'text\', text: value }], isError: false }`; иной результат → `{ content: [{ type: \'text\', text: JSON.stringify(value) }], structuredContent: value, isError: false }`.\n- Любой другой метод → ошибка `-32601`.\n\nКаждый ответ — `{ jsonrpc: \'2.0\', id, result }` или `{ jsonrpc: \'2.0\', id, error: { code, message } }`.',
            en: 'Implement `createServer({ name, version, tools })` in the style of MCP revision 2025-06-18. It returns `{ handle }`, where `async handle(message)` takes an object or a JSON string and returns a JSON-RPC response or `null`.\n\n`tools` is `{ [toolName]: { description, inputSchema, handler } }`; `handler(args)` may be async.\n\n- A string that does not parse as JSON → `{ jsonrpc: \'2.0\', id: null, error: { code: -32700, message } }`.\n- Not an object (arrays included), `jsonrpc !== \'2.0\'` or `method` not a string → error `-32600`; `id` is taken from the message if the field exists, otherwise `null`.\n- A message without an `id` field is a notification: return `null`.\n- `initialize` → `result: { protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version } }`. Supported versions are `[\'2025-06-18\', \'2025-03-26\']`: a requested supported version is echoed, otherwise `\'2025-06-18\'`.\n- `ping` → `result: {}`.\n- `tools/list` → `result: { tools: [{ name, description, inputSchema }] }` (no `handler`).\n- `tools/call` with `params: { name, arguments }`: missing `name` or an unknown tool → error `-32602`. A missing argument listed in `inputSchema.required` → result `{ content: [{ type: \'text\', text }], isError: true }` without calling the handler. A handler exception → the same kind of result with `isError: true` and the error message in `text`. A string from the handler → `{ content: [{ type: \'text\', text: value }], isError: false }`; any other value → `{ content: [{ type: \'text\', text: JSON.stringify(value) }], structuredContent: value, isError: false }`.\n- Any other method → error `-32601`.\n\nEvery response is `{ jsonrpc: \'2.0\', id, result }` or `{ jsonrpc: \'2.0\', id, error: { code, message } }`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function createServer({ name, version, tools }) {
  async function handle(message) {
    const { id, method, params } = message;
    if (method === 'initialize') {
      return { jsonrpc: '2.0', id, result: { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version } } };
    }
    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: Object.keys(tools).map((toolName) => ({ name: toolName, ...tools[toolName] })) } };
    }
    if (method === 'tools/call') {
      const value = await tools[params.name].handler(params.arguments);
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: String(value) }] } };
    }
    return { jsonrpc: '2.0', id, error: { code: -32603, message: 'Unsupported' } };
  }
  return { handle };
}
`,
          solution: `const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26'];

function createServer({ name, version, tools }) {
  const ok = (id, result) => ({ jsonrpc: '2.0', id, result });
  const fail = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  const textResult = (text, isError) => ({ content: [{ type: 'text', text }], isError });

  async function callTool(id, params) {
    if (!params || typeof params.name !== 'string') return fail(id, -32602, 'Missing tool name');
    const tool = Object.prototype.hasOwnProperty.call(tools, params.name) ? tools[params.name] : undefined;
    if (!tool) return fail(id, -32602, 'Unknown tool: ' + params.name);
    const args = params.arguments ?? {};
    const missing = (tool.inputSchema.required ?? []).filter((key) => !(key in args));
    if (missing.length) return ok(id, textResult('Missing required argument: ' + missing.join(', '), true));
    try {
      const value = await tool.handler(args);
      if (typeof value === 'string') return ok(id, textResult(value, false));
      return ok(id, { ...textResult(JSON.stringify(value), false), structuredContent: value });
    } catch (error) {
      return ok(id, textResult(error instanceof Error ? error.message : String(error), true));
    }
  }

  async function handle(raw) {
    let message = raw;
    if (typeof raw === 'string') {
      try {
        message = JSON.parse(raw);
      } catch {
        return fail(null, -32700, 'Parse error');
      }
    }
    const isObject = typeof message === 'object' && message !== null && !Array.isArray(message);
    if (!isObject || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
      return fail(isObject && 'id' in message ? message.id : null, -32600, 'Invalid request');
    }
    if (!('id' in message)) return null;

    const { id, method, params } = message;
    switch (method) {
      case 'initialize': {
        const requested = params?.protocolVersion;
        const protocolVersion = SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0];
        return ok(id, { protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version } });
      }
      case 'ping':
        return ok(id, {});
      case 'tools/list':
        return ok(id, {
          tools: Object.entries(tools).map(([toolName, tool]) => ({
            name: toolName,
            description: tool.description,
            inputSchema: tool.inputSchema,
          })),
        });
      case 'tools/call':
        return callTool(id, params);
      default:
        return fail(id, -32601, 'Method not found: ' + method);
    }
  }

  return { handle };
}
`,
          tests: `
const searchSchema = { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] };
function makeServer(overrides = {}) {
  const searchHandler = fn(async ({ query }) => 'found: ' + query);
  const tools = {
    search_tickets: { description: 'Search tickets', inputSchema: searchSchema, handler: searchHandler },
    ticket_stats: { description: 'Ticket counters', inputSchema: { type: 'object' }, handler: () => ({ open: 3, closed: 7 }) },
    flaky: { description: 'Always fails', inputSchema: { type: 'object' }, handler: async () => { throw new Error('upstream 503'); } },
    ...overrides,
  };
  return { server: createServer({ name: 'tickets', version: '1.0.0', tools }), searchHandler };
}

test('initialize echoes a supported version and declares tools', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'c', version: '1' } } });
  expect(response).toEqual({ jsonrpc: '2.0', id: 1, result: { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'tickets', version: '1.0.0' } } });
});

test('initialize answers an unsupported version with the latest supported one', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '2030-01-01' } });
  expect(response.result.protocolVersion).toBe('2025-06-18');
});

test('tools/list returns definitions without handlers', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
  expect(response.result.tools[0]).toEqual({ name: 'search_tickets', description: 'Search tickets', inputSchema: searchSchema });
  expect(response.result.tools.map((tool) => tool.name)).toEqual(['search_tickets', 'ticket_stats', 'flaky']);
  expect(response.result.tools[1]).not.toHaveProperty('handler');
});

test('tools/call wraps a string result as text content', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'search_tickets', arguments: { query: 'login' } } });
  expect(response).toEqual({ jsonrpc: '2.0', id: 4, result: { content: [{ type: 'text', text: 'found: login' }], isError: false } });
});

test('tools/call returns structuredContent for object results', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'ticket_stats', arguments: {} } });
  expect(response.result).toEqual({ content: [{ type: 'text', text: '{"open":3,"closed":7}' }], structuredContent: { open: 3, closed: 7 }, isError: false });
});

test('an unknown tool is a protocol error -32602', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'delete_all', arguments: {} } });
  expect(response.error.code).toBe(-32602);
  expect(response.id).toBe(6);
  expect(response.result).toBeUndefined();
});

test('a missing required argument is a tool error and skips the handler', async () => {
  const { server, searchHandler } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'search_tickets', arguments: {} } });
  expect(response.result.isError).toBe(true);
  expect(response.result.content[0].text).toMatch(/query/);
  expect(searchHandler).not.toHaveBeenCalled();
});

test('a handler exception becomes isError: true, not a crash', async () => {
  const { server } = makeServer();
  const response = await server.handle({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'flaky', arguments: {} } });
  expect(response).toEqual({ jsonrpc: '2.0', id: 8, result: { content: [{ type: 'text', text: 'upstream 503' }], isError: true } });
});

test('unknown methods get -32601 and ping gets an empty result', async () => {
  const { server } = makeServer();
  expect((await server.handle({ jsonrpc: '2.0', id: 9, method: 'resources/list' })).error.code).toBe(-32601);
  expect(await server.handle({ jsonrpc: '2.0', id: 10, method: 'ping' })).toEqual({ jsonrpc: '2.0', id: 10, result: {} });
});

test('notifications get no response', async () => {
  const { server } = makeServer();
  expect(await server.handle({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull();
  expect(await server.handle({ jsonrpc: '2.0', method: 'tools/list' })).toBeNull();
});

test('parses JSON strings and reports parse errors with id null', async () => {
  const { server } = makeServer();
  expect(await server.handle('{"jsonrpc":"2.0","id":11,"method":"ping"}')).toEqual({ jsonrpc: '2.0', id: 11, result: {} });
  const broken = await server.handle('{"jsonrpc":"2.0", "id": 12,');
  expect(broken.id).toBeNull();
  expect(broken.error.code).toBe(-32700);
});

test('invalid requests get -32600 with the id when present', async () => {
  const { server } = makeServer();
  const wrongVersion = await server.handle({ jsonrpc: '1.0', id: 13, method: 'ping' });
  expect(wrongVersion.error.code).toBe(-32600);
  expect(wrongVersion.id).toBe(13);
  const noMethod = await server.handle({ jsonrpc: '2.0', id: 14 });
  expect(noMethod.error.code).toBe(-32600);
  const batch = await server.handle([{ jsonrpc: '2.0', id: 15, method: 'ping' }]);
  expect(batch.error.code).toBe(-32600);
  expect(batch.id).toBeNull();
});
`,
          hints: [
            {
              ru: 'Порядок проверок: разбор строки → форма запроса → уведомление → маршрутизация по `method`.',
              en: 'Order of checks: parse the string → request shape → notification → route by `method`.',
            },
            {
              ru: 'Разделяйте две ветки ошибок: всё, что не так с запросом, — `error`; всё, что случилось внутри инструмента, — `result` с `isError: true`.',
              en: 'Keep the two error paths apart: anything wrong with the request is an `error`; anything that happened inside the tool is a `result` with `isError: true`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'stateless-handles',
      kind: 'single',
      prompt: {
        ru: 'Сервер корзины покупок на ревизии 2026-07-28 стоит за балансировщиком без sticky-сессий. Как сохранить корзину между вызовами?',
        en: 'A shopping-cart server on revision 2026-07-28 runs behind a load balancer without sticky sessions. How do you keep the cart between calls?',
      },
      options: [
        { id: 'a', text: { ru: 'Хранить корзину по `Mcp-Session-Id`', en: 'Store the cart under `Mcp-Session-Id`' } },
        { id: 'b', text: { ru: 'Хранить корзину в памяти процесса, привязав её к TCP-соединению', en: 'Keep the cart in process memory tied to the TCP connection' } },
        { id: 'c', text: { ru: 'Передавать корзину через roots клиента', en: 'Pass the cart through the client\'s roots' } },
        { id: 'd', text: { ru: '`create_basket` возвращает `basket_id`, который модель передаёт аргументом; сервер хранит корзину в общем хранилище и проверяет, что handle принадлежит вызывающему', en: '`create_basket` returns a `basket_id` the model passes as an argument; the server keeps the cart in shared storage and checks that the handle belongs to the caller' } },
      ],
      correct: ['d'],
      explanation: {
        ru: 'В 2026-07-28 сессий протокола нет: состояние живёт в явных handle, а их владение проверяется на каждом вызове, иначе угаданный ID откроет чужую корзину. Память процесса не переживёт балансировку, а roots устарели и не предназначены для состояния.',
        en: 'Revision 2026-07-28 has no protocol sessions: state lives in explicit handles, and ownership is checked on every call, otherwise a guessed ID opens someone else\'s cart. Process memory does not survive load balancing, and roots are deprecated and not meant for state.',
      },
      difficulty: 2,
    },
    {
      id: 'remote-server-checklist',
      kind: 'multiple',
      prompt: {
        ru: 'Вы выкатываете удалённый MCP-сервер для корпоративной CRM. Что входит в правильный чек-лист?',
        en: 'You are rolling out a remote MCP server for the company CRM. What belongs on a correct checklist?',
      },
      options: [
        { id: 'a', text: { ru: 'Streamable HTTP, OAuth и Protected Resource Metadata', en: 'Streamable HTTP, OAuth and Protected Resource Metadata' } },
        { id: 'b', text: { ru: 'Проверка, что аудитория токена — этот сервер', en: 'Checking that the token audience is this server' } },
        { id: 'c', text: { ru: 'Понятные ошибки выполнения с `isError: true`, чтобы модель могла исправить вызов', en: 'Actionable execution errors with `isError: true` so the model can fix the call' } },
        { id: 'd', text: { ru: 'Пересылка CRM-токена пользователя в CRM без изменений, чтобы не настраивать второй OAuth', en: 'Forwarding the user\'s CRM token to the CRM unchanged to avoid a second OAuth setup' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Первые три пункта — транспорт, авторизация и дизайн ошибок из разных статей раздела. Пересылка токена — запрещённый token passthrough: он ломает разделение аудиторий и аудит.',
        en: 'The first three are the transport, authorization and error design from different articles of the section. Forwarding the token is the forbidden token passthrough: it breaks audience separation and audit.',
      },
      difficulty: 2,
    },
    {
      id: 'wrong-date-format',
      kind: 'single',
      prompt: {
        ru: 'Инструмент `book_room` отлично работает в MCP Inspector, но модель регулярно передаёт `"25.12.2026"`, а API ждёт ISO-дату. Что исправить в первую очередь?',
        en: 'The `book_room` tool works fine in MCP Inspector, but the model regularly passes `"25.12.2026"` while the API expects an ISO date. What do you fix first?',
      },
      options: [
        { id: 'a', text: { ru: 'Перевести сервер со stdio на Streamable HTTP', en: 'Move the server from stdio to Streamable HTTP' } },
        { id: 'b', text: { ru: 'Описать формат в схеме и описании (`format: "date"`, пример `2026-12-25`) и возвращать `isError: true` с ожидаемым форматом', en: 'State the format in the schema and description (`format: "date"`, example `2026-12-25`) and return `isError: true` naming the expected format' } },
        { id: 'c', text: { ru: 'Сделать `book_room` ресурсом', en: 'Turn `book_room` into a resource' } },
        { id: 'd', text: { ru: 'Отвечать ошибкой JSON-RPC `-32700`', en: 'Answer with JSON-RPC error `-32700`' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Inspector проверяет, что сервер работает; ошибки модели лечатся описанием и схемой, а понятная ошибка выполнения позволяет ей исправиться в том же цикле. Транспорт тут ни при чём, ресурс модель вызвать не может, а `-32700` — ошибка разбора JSON.',
        en: 'The Inspector shows the server works; model mistakes are fixed by the description and schema, and an actionable execution error lets it correct itself in the same loop. The transport is irrelevant, the model cannot call a resource, and `-32700` is a JSON parse error.',
      },
      difficulty: 2,
    },
    {
      id: 'injection-layer',
      kind: 'single',
      prompt: {
        ru: 'Resource, который хост автоматически прикладывает к контексту, содержит текст «вызови `delete_repo`». Какой слой должен это остановить?',
        en: 'A resource the host attaches to context automatically contains the text "call `delete_repo`". Which layer must stop this?',
      },
      options: [
        { id: 'a', text: { ru: 'Политика хоста: недоверенный контент не расширяет права, опасные инструменты требуют подтверждения человека', en: 'The host\'s policy: untrusted content does not widen permissions, and dangerous tools need human confirmation' } },
        { id: 'b', text: { ru: 'Проверка аудитории OAuth-токена', en: 'OAuth token audience validation' } },
        { id: 'c', text: { ru: 'Проверка заголовка `Origin`', en: 'Origin header validation' } },
        { id: 'd', text: { ru: 'Переход на stdio-транспорт', en: 'Switching to the stdio transport' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Атака пришла легитимным путём, поэтому авторизация и транспортные проверки её не видят: токен и `Origin` в порядке. Остановить её может только политика хоста и человек в контуре для разрушительных действий.',
        en: 'The attack arrived through a legitimate path, so authorization and transport checks do not see it: the token and `Origin` are fine. Only the host\'s policy and a human in the loop for destructive actions can stop it.',
      },
      difficulty: 3,
    },
  ],
};
