/**
 * Seguridad: en producción, los errores 5xx no devuelven detalles internos
 * (mensajes de PostgreSQL, stack, etc.). El detalle se registra en el log.
 * Los errores esperados (400/401/403/404/409) se devuelven tal cual.
 */
export const errorMaskMiddleware = (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
        if (res.statusCode >= 500 && process.env.NODE_ENV !== 'development') {
            console.error(`[${req.method} ${req.originalUrl}] ${res.statusCode}:`, body?.error || body?.message);
            body = { success: false, message: 'Error interno del servidor' };
        }
        return originalJson(body);
    };
    next();
};

export default errorMaskMiddleware;
