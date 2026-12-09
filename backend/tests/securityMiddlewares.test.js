/**
 * Middlewares de seguridad añadidos en la auditoría:
 *  - límite de intentos (#9)
 *  - caché de idempotencia separada por usuario
 *  - ocultar detalles internos en errores 5xx
 *
 * El test de rate limit levanta un mini servidor Express en un puerto libre
 * de localhost con una ruta falsa; no usa la app real ni la base de datos.
 */
import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { mockReq, mockRes, mockNext, USERS } from './helpers.js';
import { loginByEmailLimiter } from '../middlewares/rateLimitMiddleware.js';
import { idempotencyMiddleware } from '../middlewares/idempotencyMiddleware.js';
import { errorMaskMiddleware } from '../middlewares/errorMaskMiddleware.js';

describe('Límite de intentos de login', () => {
    const app = express();
    app.set('trust proxy', 1);
    app.use(express.json());
    // Ruta falsa: siempre "contraseña incorrecta".
    app.post('/login', loginByEmailLimiter, (req, res) => res.status(401).json({ success: false }));

    let server; let baseUrl;
    const ready = new Promise((resolve) => {
        server = app.listen(0, '127.0.0.1', () => {
            baseUrl = `http://127.0.0.1:${server.address().port}`;
            resolve();
        });
    });
    after(() => server.close());

    const tryLogin = async (email) => {
        await ready;
        const r = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email, password: 'Incorrecta#1' }),
        });
        return r.status;
    };

    it('bloquea con 429 a partir del 6.º intento fallido del mismo email', async () => {
        const codes = [];
        for (let i = 0; i < 7; i++) codes.push(await tryLogin('victima@demo.test'));
        assert.deepEqual(codes, [401, 401, 401, 401, 401, 429, 429]);
    });

    it('cuenta igual el email en mayúsculas o con espacios', async () => {
        for (let i = 0; i < 5; i++) await tryLogin('mayus@demo.test');
        assert.equal(await tryLogin('  MAYUS@demo.test '), 429);
    });

    it('no bloquea a otras cuentas', async () => {
        assert.equal(await tryLogin('otra.cuenta@demo.test'), 401);
    });
});

describe('Caché de idempotencia', () => {
    const run = (user, key, path = '/') => {
        const req = mockReq({
            method: 'POST', baseUrl: '/api/student-surveys', path,
            headers: { 'idempotency-key': key }, user,
        });
        const res = mockRes(); const next = mockNext();
        idempotencyMiddleware(req, res, next);
        return { res, next };
    };

    it('repite la respuesta guardada para el mismo usuario y la misma clave', () => {
        const first = run(USERS.student, 'clave-test-1');
        assert.equal(first.next.called, true);
        first.res.status(201).json({ success: true, survey: { id: 1 } });

        const second = run(USERS.student, 'clave-test-1');
        assert.equal(second.next.called, false);
        assert.equal(second.res.headers['Idempotent-Replayed'], 'true');
        assert.deepEqual(second.res.body, { success: true, survey: { id: 1 } });
    });

    it('NO entrega la respuesta de otro usuario aunque use su misma clave', () => {
        const victim = run(USERS.student, 'clave-compartida');
        victim.res.status(201).json({ success: true, secreto: 'dato del estudiante' });

        const attacker = run(USERS.otherStudent, 'clave-compartida');
        assert.equal(attacker.next.called, true, 'debe procesarse como petición nueva');
        assert.equal(attacker.res.body, undefined);
    });

    it('no guarda respuestas de error', () => {
        const first = run(USERS.teacher, 'clave-error');
        first.res.status(400).json({ success: false });
        const second = run(USERS.teacher, 'clave-error');
        assert.equal(second.next.called, true);
    });

    it('rechaza claves de más de 255 caracteres', () => {
        const { res } = run(USERS.student, 'x'.repeat(256));
        assert.equal(res.statusCode, 400);
    });
});

describe('Ocultar detalles en errores 5xx', () => {
    const originalEnv = process.env.NODE_ENV;
    const originalConsoleError = console.error;
    after(() => { process.env.NODE_ENV = originalEnv; console.error = originalConsoleError; });

    const respond = (status, body) => {
        const req = mockReq(); const res = mockRes();
        errorMaskMiddleware(req, res, mockNext());
        res.status(status).json(body);
        return res.body;
    };

    it('en producción sustituye el mensaje interno por uno genérico', () => {
        process.env.NODE_ENV = 'production';
        console.error = () => {}; // silenciar el log esperado
        const body = respond(500, { success: false, message: 'relation "users" does not exist', error: 'detalle' });
        assert.deepEqual(body, { success: false, message: 'Error interno del servidor' });
    });

    it('mantiene los errores esperados (409) para que el usuario los vea', () => {
        process.env.NODE_ENV = 'production';
        const body = respond(409, { success: false, message: 'Ya existe una encuesta registrada para hoy.' });
        assert.equal(body.message, 'Ya existe una encuesta registrada para hoy.');
    });

    it('en desarrollo deja ver el detalle', () => {
        process.env.NODE_ENV = 'development';
        const body = respond(500, { success: false, message: 'detalle interno' });
        assert.equal(body.message, 'detalle interno');
    });
});
