const http = require('http');

// Test the comments API
const postData = JSON.stringify({
  postId: 1,
  userId: 1,
  content: 'Test comment from API test'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/comments',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  
  res.on('data', (chunk) => {
    console.log(`Body: ${chunk}`);
  });
  
  res.on('end', () => {
    console.log('Request completed');
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(postData);
req.end();