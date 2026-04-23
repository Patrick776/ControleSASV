const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'storage.json');
const MAX_BODY_SIZE = 2 * 1024 * 1024;
const DEFAULT_STATE = {
    socios: [],
    participantes: [],
    despesas: []
};
const COLLECTIONS = new Set(['socios', 'participantes', 'despesas']);
const MIME_TYPES = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain; charset=utf-8'
};
const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
};

const server = http.createServer(async (req, res) => {
    try {
        if (req.method === 'OPTIONS') {
            res.writeHead(204, CORS_HEADERS);
            res.end();
            return;
        }

        const requestUrl = new URL(req.url || '/', `http://${req.headers.host || `127.0.0.1:${PORT}`}`);
        const pathParts = requestUrl.pathname.split('/').filter(Boolean);

        if (requestUrl.pathname.startsWith('/api/')) {
            await handleApiRequest(req, res, requestUrl, pathParts);
            return;
        }

        await serveStaticFile(res, requestUrl.pathname);
    } catch (error) {
        console.error('Erro no servidor:', error);
        sendJson(res, 500, { error: 'Erro interno no servidor.' });
    }
});

server.listen(PORT, () => {
    console.log(`SASV API local ativa em http://127.0.0.1:${PORT}`);
    console.log(`Arquivos estaticos: ${ROOT_DIR}`);
    console.log(`Banco local JSON: ${DATA_FILE}`);
});

async function handleApiRequest(req, res, requestUrl, pathParts) {
    if (requestUrl.pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, {
            ok: true,
            mode: 'json-file',
            port: PORT,
            dataFile: DATA_FILE
        });
        return;
    }

    if (requestUrl.pathname === '/api/state') {
        if (req.method === 'GET') {
            sendJson(res, 200, await readState());
            return;
        }

        if (req.method === 'PUT') {
            const payload = await parseJsonBody(req);
            const nextState = await writeState(payload);
            sendJson(res, 200, nextState);
            return;
        }
    }

    const collectionName = pathParts[1];

    if (!COLLECTIONS.has(collectionName)) {
        sendJson(res, 404, { error: 'Rota de API nao encontrada.' });
        return;
    }

    const state = await readState();
    const collection = state[collectionName];
    const id = pathParts[2] ? Number(pathParts[2]) : null;

    if (req.method === 'GET' && pathParts.length === 2) {
        sendJson(res, 200, collection);
        return;
    }

    if (req.method === 'POST' && pathParts.length === 2) {
        const payload = await parseJsonBody(req);
        const item = {
            ...payload,
            id: Number(payload.id) || generateId()
        };

        collection.push(item);
        await writeState(state);
        sendJson(res, 201, item);
        return;
    }

    if (!Number.isFinite(id)) {
        sendJson(res, 400, { error: 'ID invalido.' });
        return;
    }

    const itemIndex = collection.findIndex((item) => Number(item.id) === id);

    if (itemIndex === -1) {
        sendJson(res, 404, { error: 'Registro nao encontrado.' });
        return;
    }

    if (req.method === 'GET') {
        sendJson(res, 200, collection[itemIndex]);
        return;
    }

    if (req.method === 'PUT') {
        const payload = await parseJsonBody(req);
        const updatedItem = {
            ...payload,
            id
        };

        collection[itemIndex] = updatedItem;
        await writeState(state);
        sendJson(res, 200, updatedItem);
        return;
    }

    if (req.method === 'DELETE') {
        const [removedItem] = collection.splice(itemIndex, 1);
        await writeState(state);
        sendJson(res, 200, removedItem);
        return;
    }

    sendJson(res, 405, { error: 'Metodo nao permitido.' });
}

async function serveStaticFile(res, pathname) {
    const requestedPath = pathname === '/' ? '/index.html' : pathname;
    const decodedPath = decodeURIComponent(requestedPath);
    const resolvedPath = path.normalize(path.join(ROOT_DIR, decodedPath));

    if (!resolvedPath.startsWith(ROOT_DIR)) {
        sendText(res, 403, 'Acesso negado.');
        return;
    }

    try {
        const stats = await fsp.stat(resolvedPath);

        if (!stats.isFile()) {
            sendText(res, 404, 'Arquivo nao encontrado.');
            return;
        }

        const extension = path.extname(resolvedPath).toLowerCase();
        const contentType = MIME_TYPES[extension] || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': stats.size
        });

        fs.createReadStream(resolvedPath).pipe(res);
    } catch (error) {
        sendText(res, 404, 'Arquivo nao encontrado.');
    }
}

async function ensureDataFile() {
    await fsp.mkdir(DATA_DIR, { recursive: true });

    try {
        await fsp.access(DATA_FILE);
    } catch {
        await fsp.writeFile(DATA_FILE, JSON.stringify(DEFAULT_STATE, null, 2), 'utf8');
    }
}

async function readState() {
    await ensureDataFile();

    try {
        const rawContent = await fsp.readFile(DATA_FILE, 'utf8');
        return normalizeState(JSON.parse(rawContent));
    } catch {
        await fsp.writeFile(DATA_FILE, JSON.stringify(DEFAULT_STATE, null, 2), 'utf8');
        return { ...DEFAULT_STATE };
    }
}

async function writeState(payload) {
    const normalizedState = normalizeState(payload);
    await ensureDataFile();
    await fsp.writeFile(DATA_FILE, JSON.stringify(normalizedState, null, 2), 'utf8');
    return normalizedState;
}

function normalizeState(payload) {
    return {
        socios: Array.isArray(payload && payload.socios) ? payload.socios : [],
        participantes: Array.isArray(payload && payload.participantes) ? payload.participantes : [],
        despesas: Array.isArray(payload && payload.despesas) ? payload.despesas : []
    };
}

async function parseJsonBody(req) {
    let rawBody = '';

    for await (const chunk of req) {
        rawBody += chunk;

        if (rawBody.length > MAX_BODY_SIZE) {
            throw new Error('Payload excedeu o limite permitido.');
        }
    }

    if (!rawBody) {
        return {};
    }

    return JSON.parse(rawBody);
}

function sendJson(res, statusCode, payload) {
    const body = JSON.stringify(payload, null, 2);

    res.writeHead(statusCode, {
        ...CORS_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body)
    });
    res.end(body);
}

function sendText(res, statusCode, text) {
    res.writeHead(statusCode, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': Buffer.byteLength(text)
    });
    res.end(text);
}

function generateId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}
