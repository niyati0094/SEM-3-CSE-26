const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Create HTTP Server
const server = http.createServer((req, res) => {

    // Common Custom Headers
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Powered-By', 'Node.js');

    // Route 1: Home Page
    if (req.method === 'GET' && req.url === '/') {

        res.writeHead(200, {
            'Content-Type': 'text/plain'
        });

        res.end('Welcome to Node.js HTTP Server!');

    }

    // Route 2: Serve Static HTML File
    else if (req.method === 'GET' && req.url === '/about') {

        const filePath = path.join(__dirname, 'public', 'about.html');

        fs.readFile(filePath, 'utf8', (err, data) => {

            if (err) {
                res.writeHead(404, {
                    'Content-Type': 'text/plain'
                });

                res.end('404 - HTML File Not Found');
                return;
            }

            res.writeHead(200, {
                'Content-Type': 'text/html',
                'Cache-Control': 'public, max-age=3600',
                'X-Custom-Header': 'My Custom Node.js Server'
            });

            res.end(data);
        });

    }

    // Route 3: Server and Request Information
    else if (req.method === 'GET' && req.url === '/info') {

        const serverInfo = {
            serverName: 'Node.js HTTP Server',
            port: PORT,
            method: req.method,
            url: req.url,
            httpVersion: req.httpVersion,
            requestHeaders: req.headers,
            currentTime: new Date().toISOString()
        };

        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify(serverInfo, null, 2));

    }
    // Extra Route: Resource Created
    else if (req.method === 'POST' && req.url === '/create') {

        res.writeHead(201, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        });

        res.end(JSON.stringify({
            message: 'Resource created successfully',
            status: 201
        }));

    }

    // Route 4: Page Not Found
    else {

        res.writeHead(404, {
            'Content-Type': 'text/plain',
            'Cache-Control': 'no-cache'
        });

        res.end('404 Not Found - Requested Route Does Not Exist');

    }

});

// Start the Server
server.listen(PORT, () => {

    console.log('================================');
    console.log('Node.js HTTP Server Started');
    console.log('Server URL: http://localhost:' + PORT);
    console.log('Port Number: ' + PORT);
    console.log('================================');

});