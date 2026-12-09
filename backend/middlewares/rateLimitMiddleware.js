/**
 * Límite de intentos (anti fuerza bruta) para rutas de autenticación.
 *
 * - loginByEmail: máx. 5 intentos FALLIDOS por email cada 15 min
 *   (bloqueo temporal de la cuenta frente a adivinar contraseñas).
 * - authByIp:     máx. 30 peticiones por IP cada 15 min
 *   (frena que una misma IP pruebe muchas cuentas distintas).
 * - passwordChange: máx. 5 intentos fallidos por usuario cada 15 min.
 *
 * El conteo vive en memoria del servidor (suficiente para una sola instancia).
 */

import rateLimit from 'express-rate-limit';

const WINDOW_MS = 15 * 60 * 1000;

const tooMany = (message) => (req, res) =>
    res.status(429).json({ success: false, message });

export const loginByEmailLimiter = rateLimit({
    windowMs: WINDOW_MS,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => `login:${String(req.body?.email || '').trim().toLowerCase()}`,
    handler: tooMany('Demasiados intentos fallidos para esta cuenta. Intenta de nuevo en 15 minutos.'),
});

export const authByIpLimiter = rateLimit({
    windowMs: WINDOW_MS,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: tooMany('Demasiadas peticiones desde esta conexión. Intenta de nuevo en 15 minutos.'),
});

export const passwordChangeLimiter = rateLimit({
    windowMs: WINDOW_MS,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => `pwd:${req.user?.id}`,
    handler: tooMany('Demasiados intentos. Intenta de nuevo en 15 minutos.'),
});
