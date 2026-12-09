/**
 * Validación y saneado de entrada en el servidor.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mockReq, mockRes, mockNext } from './helpers.js';
import { ValidatorFactory } from '../services/ValidationService.js';
import { sanitizeInput, validateLogin } from '../middlewares/validationMiddleware.js';

const VALID_REGISTER = { username: 'usuario_demo', email: 'demo@demo.test', password: 'Demo#2026pass' };

describe('Validador de registro', () => {
    const v = () => ValidatorFactory.createRegisterValidator();

    it('acepta datos válidos', () => {
        assert.deepEqual(v().validate(VALID_REGISTER), []);
    });

    for (const [caso, password] of [
        ['corta', 'Ab#1'],
        ['sin mayúscula', 'demo#2026pass'],
        ['sin número', 'Demo#password'],
        ['sin carácter especial', 'Demo2026pass'],
    ]) {
        it(`rechaza contraseña ${caso}`, () => {
            assert.ok(v().validate({ ...VALID_REGISTER, password }).length > 0);
        });
    }

    it('rechaza un rol inventado', () => {
        const errors = v().validate({ ...VALID_REGISTER, role: 'superadmin' });
        assert.ok(errors.some(e => e.includes('rol')));
    });

    it('rechaza un email mal formado', () => {
        assert.ok(v().validate({ ...VALID_REGISTER, email: 'no-es-un-email' }).length > 0);
    });

    it('rechaza un username con caracteres raros', () => {
        assert.ok(v().validate({ ...VALID_REGISTER, username: '<script>' }).length > 0);
    });
});

describe('Validador de encuesta de estudiante', () => {
    const v = () => ValidatorFactory.createStudentSurveyValidator();
    const base = {
        has_used_chatbot: true, chatbots_used: ['ChatGPT'], tasks_used_for: ['Resumir'],
        preferred_chatbot: 'ChatGPT', usefulness_rating: 4, overall_experience: 3,
    };

    it('acepta una encuesta válida', () => {
        assert.deepEqual(v().validate(base), []);
    });

    for (const rating of [0, 6, -1, 'abc']) {
        it(`rechaza usefulness_rating = ${JSON.stringify(rating)}`, () => {
            assert.ok(v().validate({ ...base, usefulness_rating: rating }).length > 0);
        });
    }

    it('exige chatbots si dice que los ha usado', () => {
        assert.ok(v().validate({ ...base, chatbots_used: [] }).length > 0);
    });
});

describe('Middleware validateLogin', () => {
    it('responde 400 si falta el rol', () => {
        const res = mockRes(); const next = mockNext();
        validateLogin(mockReq({ body: { email: 'demo@demo.test', password: 'x' } }), res, next);
        assert.equal(res.statusCode, 400);
        assert.equal(next.called, false);
    });
});

describe('sanitizeInput', () => {
    it('quita etiquetas HTML de los textos, también anidados', () => {
        const req = mockReq({
            body: {
                additional_comments: 'Hola <script>alert(1)</script>mundo <b>negrita</b>',
                nested: { name: '<img src=x onerror=alert(1)>Ana' },
                list: ['<i>uno</i>'],
            },
        });
        const next = mockNext();
        sanitizeInput(req, mockRes(), next);
        assert.equal(next.called, true);
        assert.equal(req.body.additional_comments, 'Hola mundo negrita');
        assert.equal(req.body.nested.name, 'Ana');
        assert.equal(req.body.list[0], 'uno');
    });

    it('no toca números ni booleanos', () => {
        const req = mockReq({ body: { rating: 5, ok: true } });
        sanitizeInput(req, mockRes(), mockNext());
        assert.deepEqual(req.body, { rating: 5, ok: true });
    });
});
