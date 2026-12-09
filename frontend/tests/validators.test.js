/**
 * Validaciones de formularios del frontend (src/utils/validators.js).
 * Deben coincidir con las reglas del backend para que el usuario vea el
 * error antes de enviar. Datos ficticios.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    isValidEmail, isValidUsername, isValidPassword, getPasswordStrength,
    isValidRating, validateRegisterForm, validatePasswordChangeForm,
    validateLoginForm, validateStudentSurvey, validateTeacherSurvey,
} from '../src/utils/validators.js';

const GOOD_PASSWORD = 'Demo#2026pass';

describe('isValidEmail', () => {
    it('acepta emails normales', () => {
        assert.equal(isValidEmail('demo@unemi.test'), true);
    });
    for (const bad of ['', 'demo', 'demo@', '@demo.test', 'de mo@demo.test']) {
        it(`rechaza "${bad}"`, () => assert.equal(isValidEmail(bad), false));
    }
});

describe('isValidUsername', () => {
    it('acepta letras, números y _', () => assert.equal(isValidUsername('usuario_2026'), true));
    it('rechaza menos de 3 caracteres', () => assert.equal(isValidUsername('ab'), false));
    it('rechaza HTML', () => assert.equal(isValidUsername('<b>hola</b>'), false));
});

describe('isValidPassword (misma regla que el backend)', () => {
    it('acepta una contraseña fuerte', () => assert.equal(isValidPassword(GOOD_PASSWORD), true));
    for (const [caso, pwd] of [
        ['vacía', ''], ['corta', 'Ab#1x'], ['sin mayúscula', 'demo#2026pass'],
        ['sin minúscula', 'DEMO#2026PASS'], ['sin número', 'Demo#password'],
        ['sin especial', 'Demo2026pass'],
    ]) {
        it(`rechaza contraseña ${caso}`, () => assert.equal(isValidPassword(pwd), false));
    }
});

describe('getPasswordStrength', () => {
    it('vacía → score 0', () => assert.equal(getPasswordStrength('').score, 0));
    it('fuerte → score 4 y todas las comprobaciones en verde', () => {
        const r = getPasswordStrength(GOOD_PASSWORD);
        assert.equal(r.score, 4);
        assert.ok(Object.values(r.checks).every(Boolean));
    });
});

describe('isValidRating', () => {
    for (const ok of [1, 3, 5, '4']) it(`acepta ${ok}`, () => assert.equal(isValidRating(ok), true));
    for (const bad of [0, 6, -2, 'x']) it(`rechaza ${bad}`, () => assert.equal(isValidRating(bad), false));
});

describe('validateRegisterForm', () => {
    const base = { username: 'usuario_demo', email: 'demo@demo.test', password: GOOD_PASSWORD, confirmPassword: GOOD_PASSWORD };

    it('sin errores con datos válidos', () => assert.deepEqual(validateRegisterForm(base), {}));

    it('detecta contraseñas que no coinciden', () => {
        const e = validateRegisterForm({ ...base, confirmPassword: 'Otra#2026pass' });
        assert.ok(e.confirmPassword);
    });

    it('marca todos los campos vacíos', () => {
        const e = validateRegisterForm({});
        assert.deepEqual(Object.keys(e).sort(), ['confirmPassword', 'email', 'password', 'username']);
    });
});

describe('validatePasswordChangeForm', () => {
    it('no permite repetir la contraseña actual', () => {
        const e = validatePasswordChangeForm({
            currentPassword: GOOD_PASSWORD, newPassword: GOOD_PASSWORD, confirmPassword: GOOD_PASSWORD,
        });
        assert.ok(e.newPassword);
    });
});

describe('validateLoginForm', () => {
    it('exige seleccionar el tipo de acceso', () => {
        const e = validateLoginForm({ email: 'demo@demo.test', password: 'x' });
        assert.ok(e.role);
    });
});

describe('validateStudentSurvey', () => {
    it('exige responder si ha usado chatbots', () => {
        assert.ok(validateStudentSurvey({}).has_used_chatbot);
    });

    it('si los ha usado, exige chatbots, tareas y preferido', () => {
        const e = validateStudentSurvey({ has_used_chatbot: true });
        assert.ok(e.chatbots_used && e.tasks_used_for && e.preferred_chatbot);
    });

    it('rechaza un rating fuera de 1-5', () => {
        const e = validateStudentSurvey({
            has_used_chatbot: true, chatbots_used: ['ChatGPT'], tasks_used_for: ['Resumir'],
            preferred_chatbot: 'ChatGPT', usefulness_rating: 9,
        });
        assert.ok(e.usefulness_rating);
    });

    it('si no los ha usado, basta con eso', () => {
        assert.deepEqual(validateStudentSurvey({ has_used_chatbot: false }), {});
    });
});

describe('validateTeacherSurvey', () => {
    it('siempre exige al menos un país', () => {
        assert.ok(validateTeacherSurvey({ has_used_chatbot: false }).countries);
    });

    it('acepta una encuesta completa', () => {
        const e = validateTeacherSurvey({
            has_used_chatbot: true, chatbots_used: ['Gemini'], courses_used: ['Programación'],
            purposes: ['Preparar clases'], countries: ['Ecuador'],
        });
        assert.deepEqual(e, {});
    });
});
