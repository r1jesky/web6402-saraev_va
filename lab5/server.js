const http = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const files = new Map([
    ['/index.html', 'text/html; charset=utf-8'],
    ['/sport.html', 'text/html; charset=utf-8'],
    ['/movies.html', 'text/html; charset=utf-8'],
    ['/games.html', 'text/html; charset=utf-8'],
    ['/scroll.html', 'text/html; charset=utf-8'],
    ['/plan.html', 'text/html; charset=utf-8'],
    ['/css/style.css', 'text/css; charset=utf-8'],
    ['/js/movies.js', 'text/javascript; charset=utf-8'],
    ['/js/plan.js', 'text/javascript; charset=utf-8'],
    ['/img/ball.svg', 'image/svg+xml'],
    ['/img/book.svg', 'image/svg+xml'],
    ['/img/favicon.svg', 'image/svg+xml'],
    ['/img/film.svg', 'image/svg+xml'],
    ['/img/gamepad.svg', 'image/svg+xml'],
    ['/img/phone.svg', 'image/svg+xml']
]);

function reply(response, status, message, contentType = 'text/plain; charset=utf-8') {
    response.writeHead(status, { 'Content-Type': contentType });
    response.end(message);
}

const server = http.createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;

    try {
        const file = pathname === '/' ? '/index.html' : pathname;
        if (request.method === 'GET' && files.has(file)) {
            const contents = await readFile(path.join(__dirname, file.slice(1)));
            return reply(response, 200, contents, files.get(file));
        }

        reply(response, 404, 'Страница не найдена.');
    } catch (error) {
        console.error(error);
        reply(response, 500, 'Ошибка сервера.');
    }
});

const port = Number(process.env.PORT || 8080);
server.listen(port, '127.0.0.1', () => {
    console.log('Досуг: http://127.0.0.1:' + server.address().port);
});
