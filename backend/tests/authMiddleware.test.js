/**
 * Control de acceso en el servidor: roles, propiedad de recursos y JWT.
 * Cubre los puntos #1 (/admin) y #2 (IDs en la URL) de la auditoría.
 */
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { mockReq, mockRes, mockNext, USERS } from './helpers.js';
import User from '../models/User.js';
import {
    verifyToken, verifyAdmin, verifyTeacher, verifyOwnership,
} from '../middlewares/authMiddleware.js';

describe('verifyAdmin', () => {
    it('devuelve 401 si no hay sesión', () => {
        const res = mockRes(); const next = mockNext();
        verifyAdmin(mockReq(), res, next);
        assert.equal(res.statusCode, 401);
        assert.equal(next.called, false);
    });

    it('devuelve 403 a un estudiante', () => {
        const res = mockRes(); const next = mockNext();
        verifyAdmin(mockReq({ user: USERS.student }), res, next);
        assert.equal(res.statusCode, 403);
        assert.equal(next.called, false);
    });

    it('devuelve 403 a un docente', () => {
        const res = mockRes(); const next = mockNext();
        verifyAdmin(mockReq({ user: USERS.teacher }), res, next);
        assert.equal(res.statusCode, 403);
    });

    it('deja pasar a un admin', () => {
        const next = mockNext();
        verifyAdmin(mockReq({ user: USERS.admin }), mockRes(), next);
        assert.equal(next.called, true);
    });
});

describe('verifyTeacher', () => {
    it('bloquea a un estudiante', () => {
        const res = mockRes(); const next = mockNext();
        verifyTeacher(mockReq({ user: USERS.student }), res, next);
        assert.equal(res.statusCode, 403);
        assert.equal(next.called, false);
    });

    it('deja pasar a docente y admin', () => {
        for (const user of [USERS.teacher, USERS.admin]) {
            const next = mockNext();
            verifyTeacher(mockReq({ user }), mockRes(), next);
            assert.equal(next.called, true, `debería pasar ${user.role}`);
        }
    });
});

describe('verifyOwnership (GET/PUT /api/users/:id)', () => {
    const check = verifyOwnership('id');

    it('deja que un usuario vea su propio perfil (id de la URL es string)', () => {
        const next = mockNext();
        check(mockReq({ user: USERS.student, params: { id: '10' } }), mockRes(), next);
        assert.equal(next.called, true);
    });

    it('impide ver el perfil de otro usuario (IDOR)', () => {
        const res = mockRes(); const next = mockNext();
        check(mockReq({ user: USERS.student, params: { id: String(USERS.otherStudent.id) } }), res, next);
        assert.equal(res.statusCode, 403);
        assert.equal(next.called, false);
    });

    it('el admin puede ver cualquier perfil', () => {
        const next = mockNext();
        check(mockReq({ user: USERS.admin, params: { id: '999' } }), mockRes(), next);
        assert.equal(next.called, true);
    });

    it('devuelve 401 sin sesión', () => {
        const res = mockRes();
        check(mockReq({ params: { id: '10' } }), res, mockNext());
        assert.equal(res.statusCode, 401);
    });
});

describe('verifyToken', () => {
    const originalFindById = User.findById;
    afterEach(() => { User.findById = originalFindById; });

    it('devuelve 401 sin cabecera Authorization', async () => {
        const res = mockRes(); const next = mockNext();
        await verifyToken(mockReq(), res, next);
        assert.equal(res.statusCode, 401);
        assert.equal(next.called, false);
    });

    it('devuelve 401 con un token firmado con otra clave', async () => {
        const forged = jwt.sign({ id: USERS.admin.id }, 'clave-del-atacante');
        const res = mockRes(); const next = mockNext();
        await verifyToken(mockReq({ headers: { authorization: `Bearer ${forged}` } }), res, next);
        assert.equal(res.statusCode, 401);
        assert.equal(next.called, false);
    });

    it('devuelve 401 con un token caducado', async () => {
        const expired = jwt.sign({ id: USERS.student.id }, process.env.JWT_SECRET, { expiresIn: -10 });
        const res = mockRes();
        await verifyToken(mockReq({ headers: { authorization: `Bearer ${expired}` } }), res, mockNext());
        assert.equal(res.statusCode, 401);
    });

    it('toma el rol de la base de datos, no del token', async () => {
        // Aunque el token diga "admin", el rol válido es el guardado en BD.
        User.findById = async () => ({ ...USERS.student });
        const token = jwt.sign({ id: USERS.student.id, role: 'admin' }, process.env.JWT_SECRET);
        const req = mockReq({ headers: { authorization: `Bearer ${token}` } });
        const next = mockNext();
        await verifyToken(req, mockRes(), next);
        assert.equal(next.called, true);
        assert.equal(req.user.role, 'student');
    });

    it('devuelve 401 si el usuario del token ya no existe', async () => {
        User.findById = async () => null;
        const token = jwt.sign({ id: 12345 }, process.env.JWT_SECRET);
        const res = mockRes();
        await verifyToken(mockReq({ headers: { authorization: `Bearer ${token}` } }), res, mockNext());
        assert.equal(res.statusCode, 401);
    });
});
