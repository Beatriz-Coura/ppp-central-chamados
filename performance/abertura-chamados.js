// Teste de performance - K6
// Rodar: suba a aplicação (npm start) e depois: k6 run performance/abertura-chamados.js
//
// Cenário: usuários fazendo login e listando seus chamados ao mesmo tempo.
// Critério de aceite (definido no Plano de Testes):
//   - 95% das requisições abaixo de 500 ms
//   - menos de 1% de erros
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/api';

export const options = {
  stages: [
    { duration: '10s', target: 10 }, // rampa de subida até 10 usuários virtuais
    { duration: '20s', target: 10 }, // carga constante
    { duration: '10s', target: 0 }   // rampa de descida
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01']
  }
};

const headers = { 'Content-Type': 'application/json' };

export default function () {
  // A Carla é atendente: não abre chamados, então não esbarra no limite de 3 ativos (RN05)
  const login = http.post(`${BASE_URL}/login`, JSON.stringify({ email: 'carla@suporte.com', senha: '123456' }), { headers });
  check(login, { 'login status 200': (r) => r.status === 200 });

  const token = login.json('token');
  const lista = http.get(`${BASE_URL}/chamados`, { headers: { Authorization: `Bearer ${token}` } });
  check(lista, {
    'listagem status 200': (r) => r.status === 200,
    'listagem retorna array': (r) => Array.isArray(r.json())
  });

  sleep(1);
}
