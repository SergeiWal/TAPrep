import type { SectionDef } from '../../../types';

export const networkFundamentals: SectionDef = {
  id: 'network-fundamentals',
  title: { ru: 'Основы сетей', en: 'Network fundamentals' },
  summary: {
    ru: 'Модели OSI и TCP/IP, IP-адреса, CIDR, порты и NAT, TCP и UDP, управление перегрузкой и DNS.',
    en: 'The OSI and TCP/IP models, IP addresses, CIDR, ports and NAT, TCP and UDP, congestion control and DNS.',
  },
  articles: [
    {
      id: 'osi-tcp-ip',
      title: { ru: 'Модели OSI и TCP/IP', en: 'OSI and TCP/IP models' },
      summary: {
        ru: 'Семь уровней OSI и четыре уровня TCP/IP, инкапсуляция, L4 и L7, где живут TLS и QUIC.',
        en: 'Seven OSI layers and four TCP/IP layers, encapsulation, L4 versus L7, where TLS and QUIC live.',
      },
      sources: [
        { title: 'Cloudflare — What is the OSI model?', url: 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/' },
        { title: 'RFC 1122 — Requirements for Internet Hosts', url: 'https://www.rfc-editor.org/rfc/rfc1122' },
        { title: 'MDN — How the web works', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works' },
      ],
      quiz: [
        {
          id: 'layer-of-protocol',
          kind: 'single',
          prompt: {
            ru: 'На каком уровне модели OSI работают номера портов TCP и UDP?',
            en: 'At which OSI layer do TCP and UDP port numbers operate?',
          },
          options: [
            { id: 'a', text: { ru: 'Сетевом (3)', en: 'Network (3)' } },
            { id: 'b', text: { ru: 'Транспортном (4)', en: 'Transport (4)' } },
            { id: 'c', text: { ru: 'Канальном (2)', en: 'Data link (2)' } },
            { id: 'd', text: { ru: 'Прикладном (7)', en: 'Application (7)' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'IP (уровень 3) доставляет пакет хосту, а порты транспортного уровня — конкретному процессу. MAC-адреса — канальный уровень, HTTP — прикладной.',
            en: 'IP (layer 3) delivers a packet to a host; transport-layer ports deliver it to a specific process. MAC addresses are layer 2 and HTTP is layer 7.',
          },
          difficulty: 1,
        },
        {
          id: 'l4-vs-l7',
          kind: 'single',
          prompt: {
            ru: 'Нужно направлять запросы `/api/*` на один пул серверов, а остальные — на другой. Какой балансировщик для этого нужен?',
            en: 'You need to route `/api/*` requests to one server pool and everything else to another. Which load balancer do you need?',
          },
          options: [
            { id: 'a', text: { ru: 'L7: он разбирает HTTP и видит путь', en: 'L7: it parses HTTP and sees the path' } },
            { id: 'b', text: { ru: 'L4: он маршрутизирует по IP и порту', en: 'L4: it routes by IP and port' } },
            { id: 'c', text: { ru: 'L2-коммутатор', en: 'An L2 switch' } },
            { id: 'd', text: { ru: 'Любой: путь виден на всех уровнях', en: 'Any: the path is visible at every layer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Путь — часть HTTP-сообщения, его видит только тот, кто разбирает прикладной уровень (и при HTTPS — завершает TLS). L4 видит лишь адреса и порты.',
            en: 'The path is part of the HTTP message; only a component that parses the application layer (and terminates TLS for HTTPS) can see it. L4 only sees addresses and ports.',
          },
          difficulty: 1,
        },
        {
          id: 'router-changes',
          kind: 'multiple',
          prompt: {
            ru: 'Что меняет маршрутизатор, пересылая IP-пакет дальше?',
            en: 'What does a router change when forwarding an IP packet?',
          },
          options: [
            { id: 'a', text: { ru: 'Кадр канального уровня (MAC-адреса)', en: 'The link-layer frame (MAC addresses)' } },
            { id: 'b', text: { ru: 'TTL в заголовке IP (уменьшает)', en: 'The TTL in the IP header (decrements it)' } },
            { id: 'c', text: { ru: 'Содержимое HTTP-запроса', en: 'The HTTP request contents' } },
            { id: 'd', text: { ru: 'Номера портов TCP (если нет NAT)', en: 'TCP port numbers (without NAT)' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Маршрутизатор работает на 3-м уровне: строит новый кадр для следующего звена и уменьшает TTL. Порты меняет только NAT, а прикладные данные не трогает ни тот ни другой.',
            en: 'A router works at layer 3: it builds a new frame for the next hop and decrements the TTL. Only NAT changes ports, and neither touches application data.',
          },
          difficulty: 2,
        },
        {
          id: 'cors-layer',
          kind: 'single',
          prompt: {
            ru: 'В консоли ошибка CORS для запроса к API. Что можно утверждать?',
            en: 'The console shows a CORS error for an API request. What can you conclude?',
          },
          options: [
            { id: 'a', text: { ru: 'Сетевой обмен состоялся: браузер получил HTTP-ответ и отказался отдать его странице', en: 'The network exchange happened: the browser got an HTTP response and refused to expose it to the page' } },
            { id: 'b', text: { ru: 'Пакеты не дошли до сервера', en: 'The packets never reached the server' } },
            { id: 'c', text: { ru: 'Сломалось TCP-соединение', en: 'The TCP connection broke' } },
            { id: 'd', text: { ru: 'Сервер недоступен по DNS', en: 'The server is not resolvable via DNS' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'CORS — проверка браузера на уровне HTTP-заголовков ответа (или ответа на preflight). Сеть, TCP и DNS отработали; нужно исправить заголовки на сервере.',
            en: 'CORS is a browser check on HTTP response headers (or on the preflight response). The network, TCP and DNS worked; the fix is the server headers.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'ip-addressing-nat',
      title: { ru: 'IP-адреса, порты и NAT', en: 'IP addresses, ports and NAT' },
      summary: {
        ru: 'IPv4 и IPv6, CIDR и маски, частные диапазоны, порты и пятёрка соединения, NAT, STUN и TURN.',
        en: 'IPv4 and IPv6, CIDR and masks, private ranges, ports and the 5-tuple, NAT, STUN and TURN.',
      },
      sources: [
        { title: 'RFC 4632 — Classless Inter-domain Routing (CIDR)', url: 'https://www.rfc-editor.org/rfc/rfc4632' },
        { title: 'RFC 1918 — Address Allocation for Private Internets', url: 'https://www.rfc-editor.org/rfc/rfc1918' },
        { title: 'Cloudflare — What is my IP address?', url: 'https://www.cloudflare.com/learning/dns/glossary/what-is-my-ip-address/' },
        { title: 'MDN — WebRTC protocols (ICE, STUN, TURN)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols' },
      ],
      quiz: [
        {
          id: 'cidr-size',
          kind: 'single',
          prompt: {
            ru: 'Сколько адресов в сети `10.20.0.0/20`?',
            en: 'How many addresses are in `10.20.0.0/20`?',
          },
          options: [
            { id: 'a', text: '`4096`' },
            { id: 'b', text: '`1024`' },
            { id: 'c', text: '`65536`' },
            { id: 'd', text: '`20`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'На хосты остаётся `32 − 20 = 12` бит, это `2¹² = 4096` адресов (от `10.20.0.0` до `10.20.15.255`).',
            en: '`32 − 20 = 12` bits remain for hosts, which is `2¹² = 4096` addresses (`10.20.0.0` to `10.20.15.255`).',
          },
          difficulty: 1,
        },
        {
          id: 'private-ranges',
          kind: 'multiple',
          prompt: {
            ru: 'Какие адреса относятся к частным диапазонам RFC 1918?',
            en: 'Which addresses are in the RFC 1918 private ranges?',
          },
          options: [
            { id: 'a', text: '`172.20.5.1`' },
            { id: 'b', text: '`192.168.0.10`' },
            { id: 'c', text: '`172.32.0.1`' },
            { id: 'd', text: '`10.255.255.254`' },
            { id: 'e', text: '`127.0.0.1`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Частные диапазоны: `10.0.0.0/8`, `172.16.0.0/12` (это `172.16`–`172.31`) и `192.168.0.0/16`. `172.32.0.1` уже вне `/12`, а `127.0.0.1` — петлевой адрес, а не RFC 1918.',
            en: 'Private ranges are `10.0.0.0/8`, `172.16.0.0/12` (that is `172.16`–`172.31`) and `192.168.0.0/16`. `172.32.0.1` is outside the `/12`, and `127.0.0.1` is loopback, not RFC 1918.',
          },
          difficulty: 2,
        },
        {
          id: 'five-tuple',
          kind: 'single',
          prompt: {
            ru: 'Как сервер на одном порту 443 различает тысячи одновременных TCP-соединений?',
            en: 'How does a server on a single port 443 tell thousands of simultaneous TCP connections apart?',
          },
          options: [
            { id: 'a', text: { ru: 'По пятёрке: протокол, IP и порт клиента, IP и порт сервера', en: 'By the 5-tuple: protocol, client IP and port, server IP and port' } },
            { id: 'b', text: { ru: 'По cookie в каждом пакете', en: 'By a cookie in every packet' } },
            { id: 'c', text: { ru: 'Сервер открывает для каждого клиента новый порт', en: 'The server opens a new port per client' } },
            { id: 'd', text: { ru: 'По MAC-адресу клиента', en: 'By the client’s MAC address' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У соединений одинаковы IP и порт сервера, но различаются IP или эфемерный порт клиента. Новых серверных портов не открывается; MAC-адрес клиента сервер обычно вообще не видит — он меняется на каждом звене.',
            en: 'Connections share the server IP and port but differ in client IP or ephemeral port. No new server ports are opened; the server usually never sees the client MAC, which changes at every hop.',
          },
          difficulty: 1,
        },
        {
          id: 'nat-inbound',
          kind: 'single',
          prompt: {
            ru: 'Почему устройство в домашней сети за NAT не может просто принять входящее соединение из интернета?',
            en: 'Why can a device on a home network behind NAT not simply accept an inbound connection from the internet?',
          },
          options: [
            { id: 'a', text: { ru: 'Для непрошеного пакета на публичном порту у маршрутизатора нет записи соответствия, и он его отбрасывает', en: 'The router has no mapping for an unsolicited packet on its public port, so it drops it' } },
            { id: 'b', text: { ru: 'Частные адреса не поддерживают TCP', en: 'Private addresses do not support TCP' } },
            { id: 'c', text: { ru: 'NAT шифрует входящий трафик', en: 'NAT encrypts inbound traffic' } },
            { id: 'd', text: { ru: 'Входящие соединения запрещены протоколом IP', en: 'IP forbids inbound connections' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'NAT создаёт соответствие, только когда соединение начинает внутреннее устройство. Поэтому нужны проброс портов, STUN и hole punching или ретранслятор TURN.',
            en: 'NAT creates a mapping only when the inside device starts the connection. That is why port forwarding, STUN with hole punching, or a TURN relay are needed.',
          },
          difficulty: 2,
        },
        {
          id: 'ssrf-metadata',
          kind: 'single',
          prompt: {
            ru: 'Бэкенд загружает превью по URL, присланному пользователем. Почему опасен URL `http://169.254.169.254/latest/meta-data/`?',
            en: 'A backend fetches previews of user-supplied URLs. Why is `http://169.254.169.254/latest/meta-data/` dangerous?',
          },
          options: [
            { id: 'a', text: { ru: 'Это адрес сервиса метаданных облака: запрос с сервера может раскрыть учётные данные (SSRF)', en: 'It is the cloud metadata service: a request from the server can leak credentials (SSRF)' } },
            { id: 'b', text: { ru: 'Это широковещательный адрес, запрос положит сеть', en: 'It is a broadcast address and the request will flood the network' } },
            { id: 'c', text: { ru: 'Это адрес корневого DNS-сервера', en: 'It is a root DNS server address' } },
            { id: 'd', text: { ru: 'Ничем: адрес link-local недостижим', en: 'It is harmless: link-local addresses are unreachable' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`169.254.0.0/16` — link-local, и облака публикуют на `169.254.169.254` метаданные инстанса. Сам сервер до него достаёт, поэтому валидатор должен проверять итоговый IP назначения, а не только строку хоста.',
            en: '`169.254.0.0/16` is link-local, and clouds serve instance metadata at `169.254.169.254`. The server itself can reach it, so a validator must check the resolved destination IP, not just the host string.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'parse-ipv4',
          title: { ru: 'Разбор IPv4-адреса', en: 'Parse an IPv4 address' },
          description: {
            ru: 'Напишите `parseIPv4(text)`: вернуть адрес как беззнаковое 32-битное число (`"192.168.1.20"` → `3232235796`). Выбросить `Error`, если строка некорректна: не ровно четыре части через точку, часть пустая или содержит не только цифры, значение больше 255, ведущий ноль (`"01"`; сам `"0"` допустим).',
            en: 'Write `parseIPv4(text)`: return the address as an unsigned 32-bit number (`"192.168.1.20"` → `3232235796`). Throw an `Error` for invalid input: not exactly four dot-separated parts, an empty part or one with non-digits, a value above 255, a leading zero (`"01"`; `"0"` itself is fine).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function parseIPv4(text) {\n  return text.split('.').reduce((acc, part) => acc * 256 + Number(part), 0);\n}\n",
          solution:
            "function parseIPv4(text) {\n  const parts = text.split('.');\n  if (parts.length !== 4) throw new Error('Expected four parts');\n  let result = 0;\n  for (const part of parts) {\n    if (!/^\\d{1,3}$/.test(part)) throw new Error('Invalid part: ' + part);\n    if (part.length > 1 && part[0] === '0') throw new Error('Leading zero: ' + part);\n    const value = Number(part);\n    if (value > 255) throw new Error('Out of range: ' + part);\n    result = result * 256 + value;\n  }\n  return result;\n}\n",
          tests: `
test('parses valid addresses', () => {
  expect(parseIPv4('192.168.1.20')).toBe(3232235796);
  expect(parseIPv4('0.0.0.0')).toBe(0);
  expect(parseIPv4('255.255.255.255')).toBe(4294967295);
  expect(parseIPv4('10.0.0.1')).toBe(167772161);
});

test('rejects a wrong number of parts', () => {
  expect(() => parseIPv4('1.2.3')).toThrow();
  expect(() => parseIPv4('1.2.3.4.5')).toThrow();
  expect(() => parseIPv4('1..3.4')).toThrow();
});

test('rejects bad values', () => {
  expect(() => parseIPv4('256.1.1.1')).toThrow();
  expect(() => parseIPv4('1.2.3.-4')).toThrow();
  expect(() => parseIPv4('1.2.3.a')).toThrow();
  expect(() => parseIPv4('1.2.3. 4')).toThrow();
});

test('rejects leading zeros', () => {
  expect(() => parseIPv4('01.2.3.4')).toThrow();
  expect(() => parseIPv4('1.2.3.00')).toThrow();
});
`,
          hints: [
            { ru: 'Проверяйте каждую часть регулярным выражением `^\\d{1,3}$`, отдельно — ведущий ноль и диапазон; накапливайте `result * 256 + value`, чтобы не уйти в отрицательные числа побитовых операций.', en: 'Check each part with `^\\d{1,3}$`, then the leading zero and the range; accumulate `result * 256 + value` to avoid negative bitwise results.' },
          ],
        },
        {
          id: 'ip-in-subnet',
          title: { ru: 'Принадлежность IP подсети', en: 'IP in a subnet' },
          description: {
            ru: 'Напишите `isInSubnet(ip, cidr)` для IPv4: `ip` — адрес вида `"10.1.2.3"`, `cidr` — сеть вида `"10.0.0.0/8"` (длина префикса 0–32). Вернуть `true`, если первые `n` бит адреса совпадают с первыми `n` битами сети. Помните: в JS `x << 32` равно `x`, а побитовые операции дают знаковые числа.',
            en: 'Write `isInSubnet(ip, cidr)` for IPv4: `ip` is an address like `"10.1.2.3"`, `cidr` is a network like `"10.0.0.0/8"` (prefix length 0–32). Return `true` if the first `n` bits of the address equal the first `n` bits of the network. Remember that in JS `x << 32` equals `x` and bitwise operations produce signed numbers.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function isInSubnet(ip, cidr) {\n  const [base, bits] = cidr.split('/');\n  const octets = Number(bits) / 8;\n  return ip.split('.').slice(0, octets).join('.') === base.split('.').slice(0, octets).join('.');\n}\n",
          solution:
            "function isInSubnet(ip, cidr) {\n  const toInt = (text) => text.split('.').reduce((acc, part) => acc * 256 + Number(part), 0);\n  const [base, bitsText] = cidr.split('/');\n  const bits = Number(bitsText);\n  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;\n  return ((toInt(ip) & mask) >>> 0) === ((toInt(base) & mask) >>> 0);\n}\n",
          tests: `
test('byte-aligned prefixes', () => {
  expect(isInSubnet('10.1.2.3', '10.0.0.0/8')).toBe(true);
  expect(isInSubnet('11.1.2.3', '10.0.0.0/8')).toBe(false);
  expect(isInSubnet('192.168.1.200', '192.168.1.0/24')).toBe(true);
});

test('prefixes that are not multiples of 8', () => {
  expect(isInSubnet('172.31.255.255', '172.16.0.0/12')).toBe(true);
  expect(isInSubnet('172.32.0.1', '172.16.0.0/12')).toBe(false);
  expect(isInSubnet('10.20.15.255', '10.20.0.0/20')).toBe(true);
  expect(isInSubnet('10.20.16.0', '10.20.0.0/20')).toBe(false);
});

test('/0 and /32', () => {
  expect(isInSubnet('8.8.8.8', '0.0.0.0/0')).toBe(true);
  expect(isInSubnet('203.0.113.7', '203.0.113.7/32')).toBe(true);
  expect(isInSubnet('203.0.113.8', '203.0.113.7/32')).toBe(false);
});

test('high addresses keep working', () => {
  expect(isInSubnet('255.255.255.254', '255.255.255.0/24')).toBe(true);
  expect(isInSubnet('200.1.1.1', '128.0.0.0/1')).toBe(true);
  expect(isInSubnet('100.1.1.1', '128.0.0.0/1')).toBe(false);
});
`,
          hints: [
            { ru: 'Маска для `/n` — `(~0 << (32 - n)) >>> 0`, но `/0` обработайте отдельно. Сравнивайте `(ip & mask) >>> 0` и `(base & mask) >>> 0`.', en: 'The mask for `/n` is `(~0 << (32 - n)) >>> 0`, but handle `/0` separately. Compare `(ip & mask) >>> 0` with `(base & mask) >>> 0`.' },
          ],
        },
      ],
    },
    {
      id: 'tcp-udp',
      title: { ru: 'TCP и UDP', en: 'TCP and UDP' },
      summary: {
        ru: 'Рукопожатие, надёжность, управление потоком и перегрузкой, блокировка начала очереди и когда нужен UDP.',
        en: 'The handshake, reliability, flow and congestion control, head-of-line blocking and when UDP fits.',
      },
      sources: [
        { title: 'RFC 9293 — Transmission Control Protocol', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
        { title: 'RFC 5681 — TCP Congestion Control', url: 'https://www.rfc-editor.org/rfc/rfc5681' },
        { title: 'RFC 768 — User Datagram Protocol', url: 'https://www.rfc-editor.org/rfc/rfc768' },
        { title: 'Cloudflare — What is TCP/IP?', url: 'https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/' },
      ],
      quiz: [
        {
          id: 'handshake-cost',
          kind: 'single',
          prompt: {
            ru: 'RTT до сервера 80 мс. Сколько времени пройдёт до отправки первого байта HTTP-запроса по новому соединению HTTPS поверх TCP с TLS 1.3 (без 0-RTT, без учёта DNS)?',
            en: 'The RTT to a server is 80 ms. How long until the first byte of an HTTP request is sent over a new HTTPS connection on TCP with TLS 1.3 (no 0-RTT, ignoring DNS)?',
          },
          options: [
            { id: 'a', text: { ru: '≈160 мс: 1 RTT на TCP и 1 RTT на TLS 1.3', en: '≈160 ms: 1 RTT for TCP and 1 RTT for TLS 1.3' } },
            { id: 'b', text: { ru: '≈80 мс', en: '≈80 ms' } },
            { id: 'c', text: { ru: '≈240 мс', en: '≈240 ms' } },
            { id: 'd', text: { ru: '0 мс', en: '0 ms' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тройное рукопожатие TCP — один RTT, рукопожатие TLS 1.3 — ещё один, и запрос уходит вместе с завершающим сообщением клиента. 240 мс было бы с TLS 1.2 (два RTT на TLS).',
            en: 'The TCP 3-way handshake costs one RTT and the TLS 1.3 handshake another; the request goes out with the client’s Finished. 240 ms would be TLS 1.2 (two RTTs for TLS).',
          },
          difficulty: 2,
        },
        {
          id: 'flow-vs-congestion',
          kind: 'single',
          prompt: {
            ru: 'Чем управление потоком в TCP отличается от управления перегрузкой?',
            en: 'How does TCP flow control differ from congestion control?',
          },
          options: [
            { id: 'a', text: { ru: 'Поток защищает получателя (окно приёма), перегрузка — сеть (окно перегрузки)', en: 'Flow control protects the receiver (receive window); congestion control protects the network (congestion window)' } },
            { id: 'b', text: { ru: 'Это одно и то же', en: 'They are the same thing' } },
            { id: 'c', text: { ru: 'Поток — для UDP, перегрузка — для TCP', en: 'Flow control is for UDP, congestion control for TCP' } },
            { id: 'd', text: { ru: 'Перегрузкой управляет получатель, потоком — маршрутизаторы', en: 'Congestion is controlled by the receiver, flow by routers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Окно приёма объявляет получатель — сколько он может буферизовать. Окно перегрузки отправитель выводит из потерь и задержек. Отправляется не больше `min(cwnd, rwnd)`.',
            en: 'The receive window is advertised by the receiver: how much it can buffer. The congestion window is inferred by the sender from loss and delay. At most `min(cwnd, rwnd)` is in flight.',
          },
          difficulty: 1,
        },
        {
          id: 'slow-start',
          kind: 'single',
          prompt: {
            ru: 'Почему рекомендуют уложить критичные HTML и CSS примерно в 14 КБ?',
            en: 'Why is it recommended to fit critical HTML and CSS into about 14 KB?',
          },
          options: [
            { id: 'a', text: { ru: 'Начальное окно перегрузки — около 10 сегментов (~14 КБ), их можно отправить в первом же RTT', en: 'The initial congestion window is about 10 segments (~14 KB), which can be sent in the very first RTT' } },
            { id: 'b', text: { ru: 'Браузеры не принимают ответы больше 14 КБ', en: 'Browsers do not accept responses over 14 KB' } },
            { id: 'c', text: { ru: 'Это размер одного IP-пакета', en: 'It is the size of one IP packet' } },
            { id: 'd', text: { ru: 'Это лимит кэша DNS', en: 'It is the DNS cache limit' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В медленном старте окно растёт с начальных 10 сегментов примерно вдвое за RTT. Всё, что влезает в первое окно, приходит без дополнительных кругов. IP-пакет — около 1500 байт.',
            en: 'In slow start the window grows from its initial 10 segments, roughly doubling per RTT. Whatever fits the first window arrives without extra round trips. An IP packet is about 1500 bytes.',
          },
          difficulty: 2,
        },
        {
          id: 'hol',
          kind: 'single',
          prompt: {
            ru: 'По одному TCP-соединению HTTP/2 идут 10 потоков, и теряется один пакет потока 3. Что происходит?',
            en: 'Ten HTTP/2 streams share one TCP connection and one packet of stream 3 is lost. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Стоят все потоки, пока пакет не перешлют: TCP отдаёт данные строго по порядку', en: 'All streams stall until the packet is retransmitted: TCP delivers bytes strictly in order' } },
            { id: 'b', text: { ru: 'Стоит только поток 3', en: 'Only stream 3 stalls' } },
            { id: 'c', text: { ru: 'Пакет теряется безвозвратно', en: 'The packet is lost for good' } },
            { id: 'd', text: { ru: 'Соединение закрывается', en: 'The connection closes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'TCP не знает о потоках HTTP/2: следующие байты ждут в буфере до повторной передачи. Только поток 3 стоял бы в HTTP/3, где потоки реализует QUIC.',
            en: 'TCP knows nothing about HTTP/2 streams: later bytes wait in the buffer until the retransmission. Only stream 3 would stall in HTTP/3, where QUIC implements the streams.',
          },
          difficulty: 2,
        },
        {
          id: 'udp-uses',
          kind: 'multiple',
          prompt: {
            ru: 'Где UDP — разумный выбор?',
            en: 'Where is UDP a sensible choice?',
          },
          options: [
            { id: 'a', text: { ru: 'DNS-запросы', en: 'DNS queries' } },
            { id: 'b', text: { ru: 'Голосовой и видеозвонок', en: 'Voice and video calls' } },
            { id: 'c', text: { ru: 'QUIC/HTTP/3', en: 'QUIC/HTTP/3' } },
            { id: 'd', text: { ru: 'Передача файла, где важен каждый байт, без собственного протокола надёжности', en: 'A file transfer where every byte matters, without its own reliability layer' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'DNS — маленькие самодостаточные запросы, звонки ценят задержку выше полноты, QUIC сам реализует надёжность поверх UDP. Голый UDP для файла без собственной надёжности потеряет данные.',
            en: 'DNS sends small self-contained queries, calls value latency over completeness, and QUIC builds its own reliability on UDP. Plain UDP for a file without a reliability layer loses data.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'simulate-cwnd',
          title: { ru: 'Модель окна перегрузки TCP', en: 'TCP congestion window model' },
          description: {
            ru: 'Напишите `simulateCwnd(events, { initialCwnd, ssthresh })` — упрощённую модель Reno в сегментах. `events` — массив строк; вернуть массив значений `cwnd` после каждого события. Правила:\n\n- `\'ack\'` (RTT без потерь): если `cwnd < ssthresh`, то `cwnd = Math.min(cwnd * 2, ssthresh)` (медленный старт), иначе `cwnd += 1` (предотвращение перегрузки);\n- `\'loss\'` (три дублирующих ACK): `ssthresh = Math.max(Math.floor(cwnd / 2), 2)`, затем `cwnd = ssthresh`;\n- `\'timeout\'`: `ssthresh = Math.max(Math.floor(cwnd / 2), 2)`, затем `cwnd = 1`.',
            en: "Write `simulateCwnd(events, { initialCwnd, ssthresh })`, a simplified Reno model in segments. `events` is an array of strings; return the array of `cwnd` values after each event. Rules:\n\n- `'ack'` (an RTT without loss): if `cwnd < ssthresh` then `cwnd = Math.min(cwnd * 2, ssthresh)` (slow start), otherwise `cwnd += 1` (congestion avoidance);\n- `'loss'` (three duplicate ACKs): `ssthresh = Math.max(Math.floor(cwnd / 2), 2)`, then `cwnd = ssthresh`;\n- `'timeout'`: `ssthresh = Math.max(Math.floor(cwnd / 2), 2)`, then `cwnd = 1`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function simulateCwnd(events, { initialCwnd, ssthresh }) {\n  let cwnd = initialCwnd;\n  return events.map((event) => {\n    if (event === 'ack') cwnd *= 2;\n    else cwnd = 1;\n    return cwnd;\n  });\n}\n",
          solution:
            "function simulateCwnd(events, { initialCwnd, ssthresh }) {\n  let cwnd = initialCwnd;\n  let threshold = ssthresh;\n  return events.map((event) => {\n    if (event === 'ack') {\n      cwnd = cwnd < threshold ? Math.min(cwnd * 2, threshold) : cwnd + 1;\n    } else if (event === 'loss') {\n      threshold = Math.max(Math.floor(cwnd / 2), 2);\n      cwnd = threshold;\n    } else if (event === 'timeout') {\n      threshold = Math.max(Math.floor(cwnd / 2), 2);\n      cwnd = 1;\n    }\n    return cwnd;\n  });\n}\n",
          tests: `
test('slow start doubles up to ssthresh, then grows by one', () => {
  expect(simulateCwnd(['ack', 'ack', 'ack', 'ack', 'ack'], { initialCwnd: 1, ssthresh: 8 })).toEqual([2, 4, 8, 9, 10]);
});

test('slow start is capped at ssthresh', () => {
  expect(simulateCwnd(['ack', 'ack'], { initialCwnd: 10, ssthresh: 16 })).toEqual([16, 17]);
});

test('loss halves the window and continues linearly', () => {
  expect(simulateCwnd(['ack', 'ack', 'loss', 'ack', 'ack'], { initialCwnd: 10, ssthresh: 16 })).toEqual([16, 17, 8, 9, 10]);
});

test('timeout restarts slow start with the new threshold', () => {
  expect(simulateCwnd(['timeout', 'ack', 'ack', 'ack', 'ack'], { initialCwnd: 20, ssthresh: 64 })).toEqual([1, 2, 4, 8, 10]);
});

test('ssthresh never drops below 2', () => {
  expect(simulateCwnd(['loss', 'ack'], { initialCwnd: 3, ssthresh: 10 })).toEqual([2, 3]);
  expect(simulateCwnd(['timeout', 'ack', 'ack'], { initialCwnd: 1, ssthresh: 10 })).toEqual([1, 2, 3]);
});
`,
          hints: [
            { ru: 'Храните `cwnd` и изменяемый порог отдельно от параметров; на `loss` и `timeout` порог пересчитывается от текущего `cwnd` до его изменения.', en: 'Keep `cwnd` and a mutable threshold apart from the options; on `loss` and `timeout` compute the threshold from the current `cwnd` before changing it.' },
          ],
        },
      ],
    },
    {
      id: 'dns',
      title: { ru: 'DNS', en: 'DNS' },
      summary: {
        ru: 'Иерархия корень–TLD–авторитетные серверы, рекурсивные и итеративные запросы, типы записей, TTL и DNS во фронтенде.',
        en: 'The root–TLD–authoritative hierarchy, recursive and iterative queries, record types, TTL and DNS in the frontend.',
      },
      sources: [
        { title: 'Cloudflare — What is DNS?', url: 'https://www.cloudflare.com/learning/dns/what-is-dns/' },
        { title: 'Cloudflare — DNS records', url: 'https://www.cloudflare.com/learning/dns/dns-records/' },
        { title: 'RFC 1034 — Domain Names: Concepts and Facilities', url: 'https://www.rfc-editor.org/rfc/rfc1034' },
        { title: 'MDN — rel=preconnect', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preconnect' },
      ],
      quiz: [
        {
          id: 'recursive-vs-iterative',
          kind: 'single',
          prompt: {
            ru: 'Кто обычно выполняет итеративные запросы к корневым, TLD- и авторитетным серверам?',
            en: 'Who usually performs the iterative queries to root, TLD and authoritative servers?',
          },
          options: [
            { id: 'a', text: { ru: 'Рекурсивный резолвер (провайдера или публичный)', en: 'The recursive resolver (the ISP’s or a public one)' } },
            { id: 'b', text: { ru: 'Браузер', en: 'The browser' } },
            { id: 'c', text: { ru: 'Корневой сервер', en: 'The root server' } },
            { id: 'd', text: { ru: 'Авторитетный сервер домена', en: 'The domain’s authoritative server' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Клиент отправляет резолверу рекурсивный запрос («дай окончательный ответ»), а резолвер сам обходит иерархию итеративно и кэширует ответы. Корневые серверы только отсылают дальше.',
            en: 'The client sends the resolver a recursive query ("give me the final answer"), and the resolver walks the hierarchy iteratively and caches the answers. Root servers only refer onwards.',
          },
          difficulty: 1,
        },
        {
          id: 'record-types',
          kind: 'multiple',
          prompt: {
            ru: 'Какие сопоставления «запись — назначение» верны?',
            en: 'Which "record — purpose" pairs are correct?',
          },
          options: [
            { id: 'a', text: { ru: '`AAAA` — адрес IPv6', en: '`AAAA` — an IPv6 address' } },
            { id: 'b', text: { ru: '`MX` — почтовые серверы домена', en: '`MX` — the domain’s mail servers' } },
            { id: 'c', text: { ru: '`TXT` — подтверждение владения доменом и SPF', en: '`TXT` — domain verification and SPF' } },
            { id: 'd', text: { ru: '`NS` — адрес IPv4 сайта', en: '`NS` — the site’s IPv4 address' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`NS` указывает авторитетные серверы зоны, а адрес IPv4 хранит запись `A`. Остальные пары верны.',
            en: '`NS` names the authoritative servers of a zone; an IPv4 address lives in an `A` record. The other pairs are correct.',
          },
          difficulty: 1,
        },
        {
          id: 'cname-apex',
          kind: 'single',
          prompt: {
            ru: 'Почему нельзя добавить `example.com. CNAME myapp.hosting.net.`?',
            en: 'Why can you not add `example.com. CNAME myapp.hosting.net.`?',
          },
          options: [
            { id: 'a', text: { ru: 'У имени с CNAME не может быть других записей, а вершина зоны обязана иметь SOA и NS', en: 'A name with a CNAME may have no other records, and the zone apex must have SOA and NS' } },
            { id: 'b', text: { ru: 'CNAME работает только для поддоменов глубже третьего уровня', en: 'CNAME only works below the third level' } },
            { id: 'c', text: { ru: 'CNAME нельзя указывать на чужой домен', en: 'A CNAME cannot point to another domain' } },
            { id: 'd', text: { ru: 'Браузеры не поддерживают CNAME', en: 'Browsers do not support CNAME' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Правило «CNAME — единственная запись имени» конфликтует с обязательными SOA и NS вершины. Провайдеры обходят это записями `ALIAS`/`ANAME` или «CNAME flattening». CNAME на чужой домен — обычное дело для поддоменов.',
            en: 'The "CNAME is the only record of a name" rule conflicts with the mandatory SOA and NS at the apex. Providers work around it with `ALIAS`/`ANAME` records or "CNAME flattening". Pointing a subdomain CNAME at another domain is routine.',
          },
          difficulty: 2,
        },
        {
          id: 'ttl-migration',
          kind: 'single',
          prompt: {
            ru: 'У записи `A` TTL 86400 секунд, через неделю сайт переезжает на новый IP. Как сократить время, когда часть пользователей видит старый адрес?',
            en: 'An `A` record has a TTL of 86400 seconds and the site moves to a new IP next week. How do you shorten the window in which some users still see the old address?',
          },
          options: [
            { id: 'a', text: { ru: 'Заранее (за сутки и больше) снизить TTL, переключить адрес, затем вернуть TTL', en: 'Lower the TTL in advance (a day or more), switch the address, then raise the TTL again' } },
            { id: 'b', text: { ru: 'Снизить TTL в момент переезда', en: 'Lower the TTL at the moment of the move' } },
            { id: 'c', text: { ru: 'Попросить пользователей очистить кэш браузера', en: 'Ask users to clear their browser cache' } },
            { id: 'd', text: { ru: 'TTL ни на что не влияет', en: 'TTL has no effect' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Резолверы держат старый ответ до истечения его TTL. Если снизить TTL только в момент переезда, уже закэшированный суточный ответ проживёт до суток. Снижать нужно заранее, хотя бы на старый TTL.',
            en: 'Resolvers keep the old answer until its TTL expires. Lowering the TTL only at the move leaves already cached one-day answers alive for up to a day. Lower it in advance, by at least the old TTL.',
          },
          difficulty: 2,
        },
        {
          id: 'prefetch-preconnect',
          kind: 'single',
          prompt: {
            ru: 'Чем `<link rel="preconnect">` отличается от `<link rel="dns-prefetch">`?',
            en: 'How does `<link rel="preconnect">` differ from `<link rel="dns-prefetch">`?',
          },
          options: [
            { id: 'a', text: { ru: 'Preconnect кроме DNS заранее открывает TCP- и TLS-соединение', en: 'Preconnect also opens the TCP and TLS connection in advance, besides DNS' } },
            { id: 'b', text: { ru: 'Preconnect загружает ресурс целиком', en: 'Preconnect downloads the whole resource' } },
            { id: 'c', text: { ru: 'Ничем, это синонимы', en: 'Nothing, they are synonyms' } },
            { id: 'd', text: { ru: 'Dns-prefetch открывает соединение, preconnect только разрешает имя', en: 'Dns-prefetch opens a connection, preconnect only resolves the name' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Dns-prefetch только разрешает имя. Preconnect делает DNS, TCP и TLS, экономя несколько RTT, но держит соединение и тратит ресурсы — использовать его стоит для немногих важных источников. Загрузку ресурса делает `preload`.',
            en: 'Dns-prefetch only resolves the name. Preconnect does DNS, TCP and TLS, saving several RTTs, but holds a connection and costs resources, so use it for a few important origins. Downloading the resource is what `preload` does.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'resolve-records',
          title: { ru: 'Разрешение имени с CNAME', en: 'Resolve a name through CNAMEs' },
          description: {
            ru: 'Напишите `resolve(records, name, type)`. `records` — массив `{ name, type, value }` (например, `{ name: \'www.shop.com\', type: \'CNAME\', value: \'shop.cdn.net\' }`). Вернуть массив значений записей типа `type` для `name`. Если таких записей нет, но есть `CNAME` для `name`, продолжить поиск с его значением. Имена сравниваются без учёта регистра. Если имени нет совсем — вернуть `[]`. При цикле CNAME выбросить `Error`.',
            en: "Write `resolve(records, name, type)`. `records` is an array of `{ name, type, value }` (for example `{ name: 'www.shop.com', type: 'CNAME', value: 'shop.cdn.net' }`). Return the values of records of type `type` for `name`. If there are none but `name` has a `CNAME`, continue with its value. Names compare case-insensitively. If the name does not exist at all, return `[]`. On a CNAME loop, throw an `Error`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function resolve(records, name, type) {\n  return records.filter((r) => r.name === name && r.type === type).map((r) => r.value);\n}\n',
          solution:
            "function resolve(records, name, type) {\n  const seen = new Set();\n  let current = name.toLowerCase();\n  for (;;) {\n    if (seen.has(current)) throw new Error('CNAME loop at ' + current);\n    seen.add(current);\n    const matching = records.filter((r) => r.name.toLowerCase() === current);\n    const direct = matching.filter((r) => r.type === type).map((r) => r.value);\n    if (direct.length > 0) return direct;\n    const alias = matching.find((r) => r.type === 'CNAME');\n    if (!alias) return [];\n    current = alias.value.toLowerCase();\n  }\n}\n",
          tests: `
const records = [
  { name: 'shop.com', type: 'A', value: '203.0.113.10' },
  { name: 'shop.com', type: 'A', value: '203.0.113.11' },
  { name: 'shop.com', type: 'MX', value: 'mail.shop.com' },
  { name: 'www.shop.com', type: 'CNAME', value: 'shop.cdn.net' },
  { name: 'shop.cdn.net', type: 'CNAME', value: 'edge.cdn.net' },
  { name: 'edge.cdn.net', type: 'A', value: '198.51.100.7' },
  { name: 'edge.cdn.net', type: 'AAAA', value: '2001:db8::7' },
  { name: 'loop-a.com', type: 'CNAME', value: 'loop-b.com' },
  { name: 'loop-b.com', type: 'CNAME', value: 'LOOP-A.com' },
];

test('direct records', () => {
  expect(resolve(records, 'shop.com', 'A')).toEqual(['203.0.113.10', '203.0.113.11']);
  expect(resolve(records, 'shop.com', 'MX')).toEqual(['mail.shop.com']);
});

test('follows a CNAME chain', () => {
  expect(resolve(records, 'www.shop.com', 'A')).toEqual(['198.51.100.7']);
  expect(resolve(records, 'www.shop.com', 'AAAA')).toEqual(['2001:db8::7']);
});

test('returns the CNAME itself when asked for it', () => {
  expect(resolve(records, 'www.shop.com', 'CNAME')).toEqual(['shop.cdn.net']);
});

test('is case-insensitive and returns [] for unknown names', () => {
  expect(resolve(records, 'WWW.Shop.COM', 'A')).toEqual(['198.51.100.7']);
  expect(resolve(records, 'nope.com', 'A')).toEqual([]);
  expect(resolve(records, 'shop.com', 'TXT')).toEqual([]);
});

test('throws on a CNAME loop', () => {
  expect(() => resolve(records, 'loop-a.com', 'A')).toThrow();
});
`,
          hints: [
            { ru: 'Цикл: ищем записи нужного типа; нет — ищем CNAME и переходим к его значению. Множество посещённых имён ловит петли.', en: 'Loop: look for records of the type; if none, look for a CNAME and move to its value. A set of visited names catches loops.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'first-request-order',
      kind: 'single',
      prompt: {
        ru: 'В каком порядке происходят события при первом запросе к `https://api.example.com` из браузера (без кэшей и HTTP/3)?',
        en: 'In what order do events happen on the first browser request to `https://api.example.com` (no caches, no HTTP/3)?',
      },
      options: [
        { id: 'a', text: { ru: 'DNS → TCP-рукопожатие → TLS-рукопожатие → HTTP-запрос', en: 'DNS → TCP handshake → TLS handshake → HTTP request' } },
        { id: 'b', text: { ru: 'TCP-рукопожатие → DNS → TLS → HTTP', en: 'TCP handshake → DNS → TLS → HTTP' } },
        { id: 'c', text: { ru: 'TLS → DNS → TCP → HTTP', en: 'TLS → DNS → TCP → HTTP' } },
        { id: 'd', text: { ru: 'DNS → HTTP-запрос → TCP → TLS', en: 'DNS → HTTP request → TCP → TLS' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Чтобы открыть TCP, нужен IP — значит, сначала DNS. TLS работает поверх установленного TCP, а HTTP-запрос идёт уже внутри TLS.',
        en: 'Opening TCP needs an IP, so DNS comes first. TLS runs on top of an established TCP connection, and the HTTP request travels inside TLS.',
      },
      difficulty: 1,
    },
    {
      id: 'protocol-transport',
      kind: 'multiple',
      prompt: {
        ru: 'Какие протоколы обычно работают поверх UDP?',
        en: 'Which protocols usually run over UDP?',
      },
      options: [
        { id: 'a', text: 'DNS' },
        { id: 'b', text: 'QUIC' },
        { id: 'c', text: 'HTTP/2' },
        { id: 'd', text: 'TLS 1.3 (in HTTPS over TCP)' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'DNS по умолчанию использует UDP (TCP — для больших ответов), QUIC построен на UDP. HTTP/2 и классический TLS работают поверх TCP; TLS 1.3 внутри QUIC встроен в сам QUIC.',
        en: 'DNS uses UDP by default (TCP for large responses) and QUIC is built on UDP. HTTP/2 and classic TLS run over TCP; inside QUIC, TLS 1.3 is built into QUIC itself.',
      },
      difficulty: 1,
    },
    {
      id: 'nat-websocket',
      kind: 'single',
      prompt: {
        ru: 'WebSocket-соединение мобильного клиента молча обрывается после нескольких минут тишины. Какая причина наиболее вероятна и что делать?',
        en: 'A mobile client’s WebSocket silently dies after a few minutes of silence. What is the most likely cause and the fix?',
      },
      options: [
        { id: 'a', text: { ru: 'Истекло соответствие в NAT или прокси из-за простоя; слать heartbeat (ping/pong) и переподключаться', en: 'An idle NAT or proxy mapping expired; send heartbeats (ping/pong) and reconnect' } },
        { id: 'b', text: { ru: 'Истёк TTL записи DNS', en: 'The DNS record TTL expired' } },
        { id: 'c', text: { ru: 'TCP закрывает соединения раз в 5 минут по стандарту', en: 'TCP closes connections every 5 minutes by standard' } },
        { id: 'd', text: { ru: 'Сработало управление перегрузкой', en: 'Congestion control kicked in' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'NAT и прокси удаляют неактивные соответствия, и пакеты перестают доходить без уведомления. Периодический heartbeat держит соответствие живым и помогает заметить обрыв. TTL DNS на открытое соединение не влияет, а у TCP нет обязательного тайм-аута простоя.',
        en: 'NATs and proxies drop idle mappings, and packets stop arriving with no notice. A periodic heartbeat keeps the mapping alive and detects breaks. DNS TTL does not affect an open connection, and TCP has no mandatory idle timeout.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'parse-authority',
      title: { ru: 'Хост и порт из адреса', en: 'Host and port from an authority' },
      description: {
        ru: 'Напишите `parseAuthority(authority, scheme)`, возвращающую `{ host, port }`. `authority` — часть URL вида `example.com`, `Example.COM:8080`, `10.0.0.1:3000` или `[::1]:8443` (IPv6 в квадратных скобках). Хост приводится к нижнему регистру, скобки у IPv6 убираются. Без порта используется порт по умолчанию схемы: `http` и `ws` — 80, `https` и `wss` — 443; для другой схемы без порта выбросить `Error`. Порт — только цифры, 1–65535, иначе `Error`. Незакрытая скобка — тоже `Error`.',
        en: 'Write `parseAuthority(authority, scheme)` returning `{ host, port }`. `authority` is the URL part such as `example.com`, `Example.COM:8080`, `10.0.0.1:3000` or `[::1]:8443` (IPv6 in square brackets). The host is lower-cased and IPv6 brackets are removed. Without a port, use the scheme default: `http` and `ws` — 80, `https` and `wss` — 443; for any other scheme without a port, throw an `Error`. The port must be digits only, 1–65535, otherwise throw. An unclosed bracket also throws.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: "function parseAuthority(authority, scheme) {\n  const [host, port] = authority.split(':');\n  return { host, port: Number(port) };\n}\n",
      solution:
        "function parseAuthority(authority, scheme) {\n  const defaults = { http: 80, ws: 80, https: 443, wss: 443 };\n  let host;\n  let portText;\n  if (authority.startsWith('[')) {\n    const end = authority.indexOf(']');\n    if (end === -1) throw new Error('Unclosed IPv6 bracket');\n    host = authority.slice(1, end);\n    const rest = authority.slice(end + 1);\n    if (rest !== '' && !rest.startsWith(':')) throw new Error('Unexpected text after IPv6 address');\n    portText = rest === '' ? undefined : rest.slice(1);\n  } else {\n    const colon = authority.lastIndexOf(':');\n    host = colon === -1 ? authority : authority.slice(0, colon);\n    portText = colon === -1 ? undefined : authority.slice(colon + 1);\n  }\n  let port;\n  if (portText === undefined) {\n    if (!(scheme in defaults)) throw new Error('No default port for ' + scheme);\n    port = defaults[scheme];\n  } else {\n    if (!/^\\d+$/.test(portText)) throw new Error('Invalid port');\n    port = Number(portText);\n    if (port < 1 || port > 65535) throw new Error('Port out of range');\n  }\n  return { host: host.toLowerCase(), port };\n}\n",
      tests: `
test('default ports by scheme', () => {
  expect(parseAuthority('example.com', 'https')).toEqual({ host: 'example.com', port: 443 });
  expect(parseAuthority('example.com', 'http')).toEqual({ host: 'example.com', port: 80 });
  expect(parseAuthority('chat.example.com', 'wss')).toEqual({ host: 'chat.example.com', port: 443 });
});

test('explicit ports and lower-casing', () => {
  expect(parseAuthority('Example.COM:8080', 'http')).toEqual({ host: 'example.com', port: 8080 });
  expect(parseAuthority('10.0.0.1:3000', 'http')).toEqual({ host: '10.0.0.1', port: 3000 });
});

test('IPv6 literals', () => {
  expect(parseAuthority('[::1]:8443', 'https')).toEqual({ host: '::1', port: 8443 });
  expect(parseAuthority('[2001:DB8::1]', 'http')).toEqual({ host: '2001:db8::1', port: 80 });
});

test('rejects invalid input', () => {
  expect(() => parseAuthority('example.com:0', 'http')).toThrow();
  expect(() => parseAuthority('example.com:70000', 'http')).toThrow();
  expect(() => parseAuthority('example.com:80a', 'http')).toThrow();
  expect(() => parseAuthority('[::1', 'http')).toThrow();
  expect(() => parseAuthority('example.com', 'ftp')).toThrow();
});
`,
      hints: [
        { ru: 'Сначала обработайте случай с `[`: хост до `]`, порт после `]:`. Иначе порт — после последнего двоеточия.', en: 'Handle the `[` case first: the host is up to `]`, the port after `]:`. Otherwise the port follows the last colon.' },
      ],
    },
  ],
};
