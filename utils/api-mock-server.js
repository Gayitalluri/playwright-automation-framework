/**
 * Simple API Mock Server for Testing
 * Provides mock endpoints for integration testing
 */

const http = require('http');
const url = require('url');

const mockData = {
  users: [
    { id: 1, name: 'George Pitt', email: 'george@reqres.in' },
    { id: 2, name: 'Janet Weaver', email: 'janet@reqres.in' },
    { id: 3, name: 'Emma Wedgwood', email: 'emma@reqres.in' },
    { id: 4, name: 'Eve Holt', email: 'eve.holt@reqres.in' },
  ],
  products: [
    { id: 1, name: 'Bike Light', price: 9.99 },
    { id: 2, name: 'Bicycle', price: 49.99 },
    { id: 3, name: 'Backpack', price: 29.99 },
  ],
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  console.log(`${method} ${pathname}`);

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Health check endpoint
  if (pathname === '/health') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'healthy', timestamp: new Date().toISOString() }));
    return;
  }

  // Users endpoints
  if (pathname === '/api/users' && method === 'GET') {
    const page = parsedUrl.query.page || 1;
    const perPage = 6;
    const start = (page - 1) * perPage;
    const data = mockData.users.slice(start, start + perPage);

    res.writeHead(200);
    res.end(JSON.stringify({
      page: parseInt(page),
      per_page: perPage,
      total: mockData.users.length,
      total_pages: Math.ceil(mockData.users.length / perPage),
      data,
    }));
    return;
  }

  if (pathname.startsWith('/api/users/') && method === 'GET') {
    const id = parseInt(pathname.split('/').pop());
    const user = mockData.users.find(u => u.id === id);

    if (user) {
      res.writeHead(200);
      res.end(JSON.stringify(user));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'User not found' }));
    }
    return;
  }

  if (pathname === '/api/users' && method === 'POST') {
    const body = [];
    req.on('data', chunk => body.push(chunk));
    req.on('end', () => {
      const userData = JSON.parse(body.join());
      const newUser = {
        id: mockData.users.length + 1,
        name: userData.name || 'Unknown',
        email: userData.email || 'unknown@example.com',
      };
      mockData.users.push(newUser);

      res.writeHead(201);
      res.end(JSON.stringify(newUser));
    });
    return;
  }

  // Products endpoints
  if (pathname === '/api/products' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify(mockData.products));
    return;
  }

  if (pathname === '/api/products' && method === 'POST') {
    const body = [];
    req.on('data', chunk => body.push(chunk));
    req.on('end', () => {
      const productData = JSON.parse(body.join());
      const newProduct = {
        id: mockData.products.length + 1,
        ...productData,
      };
      mockData.products.push(newProduct);

      res.writeHead(201);
      res.end(JSON.stringify(newProduct));
    });
    return;
  }

  // Login endpoint (mock)
  if (pathname === '/api/login' && method === 'POST') {
    const body = [];
    req.on('data', chunk => body.push(chunk));
    req.on('end', () => {
      const credentials = JSON.parse(body.join());

      if (credentials.email === 'eve.holt@reqres.in' && credentials.password === 'city1017') {
        res.writeHead(200);
        res.end(JSON.stringify({ token: 'reqres_v2_token_5b61bd3c31b6c8a2e54b98d8' }));
      } else {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid credentials' }));
      }
    });
    return;
  }

  // 404 for unknown endpoints
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not Found' }));
});

const PORT = process.env.MOCK_PORT || 3001;

server.listen(PORT, () => {
  console.log(`Mock API server running on port ${PORT}`);
  console.log('Endpoints:');
  console.log('  GET  /api/users');
  console.log('  GET  /api/users/:id');
  console.log('  POST /api/users');
  console.log('  GET  /api/products');
  console.log('  POST /api/products');
  console.log('  POST /api/login');
  console.log(`  http://localhost:${PORT}`);
});

module.exports = server;