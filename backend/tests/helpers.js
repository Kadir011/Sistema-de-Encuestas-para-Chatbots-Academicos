/**
 * Utilidades compartidas por los tests.
 * Todos los datos son ficticios; ningún test se conecta a la base de datos
 * ni a servicios externos.
 */

// Variables mínimas para que los módulos carguen sin un .env real.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'secreto-solo-para-tests';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';

/** Request falso de Express. */
export const mockReq = (overrides = {}) => ({
    headers: {},
    params: {},
    body: {},
    query: {},
    method: 'GET',
    path: '/',
    baseUrl: '',
    originalUrl: '/',
    ip: '127.0.0.1',
    ...overrides,
});

/** Response falso de Express que guarda status y body. */
export const mockRes = () => {
    const res = {
        statusCode: 200,
        body: undefined,
        headers: {},
        status(code) { this.statusCode = code; return this; },
        set(name, value) { this.headers[name] = value; return this; },
        json(body) { this.body = body; return this; },
    };
    return res;
};

/** next() falso que registra si se llamó. */
export const mockNext = () => {
    const fn = () => { fn.called = true; };
    fn.called = false;
    return fn;
};

/** Usuarios ficticios. */
export const USERS = {
    student: { id: 10, username: 'estudiante_demo', email: 'estudiante@demo.test', role: 'student' },
    otherStudent: { id: 11, username: 'otro_demo', email: 'otro@demo.test', role: 'student' },
    teacher: { id: 20, username: 'docente_demo', email: 'docente@demo.test', role: 'teacher' },
    admin: { id: 1, username: 'admin_demo', email: 'admin@demo.test', role: 'admin' },
};
