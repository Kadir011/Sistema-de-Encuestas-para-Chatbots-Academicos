/**
 * Registro y login con un repositorio de usuarios falso.
 * Cubre el punto #8 (hacerse admin al registrarse) y la respuesta sin contraseña.
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import './helpers.js';
import AuthService from '../services/AuthService.js';

const PASSWORD = 'Demo#2026pass';

const createFakeUserRepo = async () => {
    const users = [
        {
            id: 10, username: 'estudiante_demo', email: 'estudiante@demo.test',
            role: 'student', password: await bcrypt.hash(PASSWORD, 4),
            created_at: new Date().toISOString(),
        },
    ];
    return {
        users,
        async findByEmail(email) { return users.find(u => u.email === email) || null; },
        async findByUsername(username) { return users.find(u => u.username === username) || null; },
        async findById(id) { return users.find(u => u.id === id) || null; },
        async create({ username, email, password, role }) {
            const user = { id: users.length + 100, username, email, role, password: `hash:${password}`, created_at: new Date().toISOString() };
            users.push(user);
            return user;
        },
        async verifyPassword(plain, hash) { return bcrypt.compare(plain, hash); },
    };
};

describe('AuthService.register', () => {
    let service; let repo;
    beforeEach(async () => { repo = await createFakeUserRepo(); service = new AuthService(repo); });

    it('rechaza registrarse como admin (403)', async () => {
        await assert.rejects(
            () => service.register({ username: 'nuevo', email: 'nuevo@demo.test', password: PASSWORD, role: 'admin' }),
            (err) => err.statusCode === 403,
        );
        assert.equal(repo.users.length, 1, 'no debe crear el usuario');
    });

    it('usa el rol student por defecto', async () => {
        const { user } = await service.register({ username: 'nuevo', email: 'nuevo@demo.test', password: PASSWORD });
        assert.equal(user.role, 'student');
    });

    it('no devuelve la contraseña ni el hash', async () => {
        const { user } = await service.register({ username: 'nuevo', email: 'nuevo@demo.test', password: PASSWORD });
        assert.equal('password' in user, false);
    });

    it('rechaza un email ya registrado (400)', async () => {
        await assert.rejects(
            () => service.register({ username: 'otro', email: 'estudiante@demo.test', password: PASSWORD }),
            (err) => err.statusCode === 400,
        );
    });

    it('emite un JWT que solo lleva el id (el rol se lee de la BD)', async () => {
        const { token } = await service.register({ username: 'nuevo', email: 'nuevo@demo.test', password: PASSWORD });
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        assert.ok(payload.id);
        assert.equal(payload.role, undefined);
    });
});

describe('AuthService.login', () => {
    let service;
    beforeEach(async () => { service = new AuthService(await createFakeUserRepo()); });

    it('acepta credenciales correctas y no devuelve el hash', async () => {
        const { user, token } = await service.login({ email: 'estudiante@demo.test', password: PASSWORD, role: 'student' });
        assert.equal(user.id, 10);
        assert.equal('password' in user, false);
        assert.ok(token);
    });

    it('rechaza una contraseña incorrecta (401)', async () => {
        await assert.rejects(
            () => service.login({ email: 'estudiante@demo.test', password: 'Incorrecta#1', role: 'student' }),
            (err) => err.statusCode === 401,
        );
    });

    it('rechaza entrar con un rol que no es el suyo (401)', async () => {
        await assert.rejects(
            () => service.login({ email: 'estudiante@demo.test', password: PASSWORD, role: 'admin' }),
            (err) => err.statusCode === 401,
        );
    });

    it('da el mismo error si el email no existe (no revela qué cuentas hay)', async () => {
        const errors = [];
        for (const email of ['estudiante@demo.test', 'noexiste@demo.test']) {
            try { await service.login({ email, password: 'Incorrecta#1', role: 'student' }); }
            catch (err) { errors.push(`${err.statusCode}:${err.message}`); }
        }
        assert.equal(errors[0], errors[1]);
    });
});
