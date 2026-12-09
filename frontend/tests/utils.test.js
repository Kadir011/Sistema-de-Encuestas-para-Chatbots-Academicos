/**
 * Funciones puras de formato y ayuda (src/utils/formatters.js y helpers.js).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    formatRole, formatPercentage, truncateText, capitalize, formatArrayToString,
} from '../src/utils/formatters.js';
import {
    sortByField, filterBySearch, groupBy, getUniqueValues, calculateAverage, getInitials,
} from '../src/utils/helpers.js';

const USERS = [
    { username: 'carla', role: 'teacher', score: 3 },
    { username: 'ana', role: 'student', score: 5 },
    { username: 'beto', role: 'student', score: 4 },
];

describe('formatters', () => {
    it('formatRole traduce los roles y deja igual los desconocidos', () => {
        assert.equal(formatRole('student'), 'Estudiante');
        assert.equal(formatRole('teacher'), 'Profesor');
        assert.equal(formatRole('admin'), 'Administrador');
        assert.equal(formatRole('otro'), 'otro');
    });

    it('formatPercentage', () => {
        assert.equal(formatPercentage(12.345), '12.3%');
        assert.equal(formatPercentage(0), '0.0%');
        assert.equal(formatPercentage(null), '0%');
    });

    it('truncateText corta y añade puntos suspensivos', () => {
        assert.equal(truncateText('abcdef', 3), 'abc...');
        assert.equal(truncateText('abc', 3), 'abc');
        assert.equal(truncateText(null), '');
    });

    it('capitalize', () => {
        assert.equal(capitalize('hOLA'), 'Hola');
        assert.equal(capitalize(''), '');
    });

    it('formatArrayToString', () => {
        assert.equal(formatArrayToString(['ChatGPT', 'Gemini']), 'ChatGPT, Gemini');
        assert.equal(formatArrayToString([]), '');
        assert.equal(formatArrayToString('no-array'), '');
    });
});

describe('helpers', () => {
    it('sortByField ordena sin modificar el array original', () => {
        const asc = sortByField(USERS, 'username');
        assert.deepEqual(asc.map(u => u.username), ['ana', 'beto', 'carla']);
        assert.deepEqual(sortByField(USERS, 'score', 'desc').map(u => u.score), [5, 4, 3]);
        assert.equal(USERS[0].username, 'carla');
    });

    it('filterBySearch no distingue mayúsculas', () => {
        assert.deepEqual(filterBySearch(USERS, 'AN', ['username']).map(u => u.username), ['ana']);
        assert.equal(filterBySearch(USERS, '', ['username']).length, 3);
    });

    it('groupBy agrupa por campo', () => {
        const g = groupBy(USERS, 'role');
        assert.equal(g.student.length, 2);
        assert.equal(g.teacher.length, 1);
    });

    it('getUniqueValues', () => {
        assert.deepEqual(getUniqueValues(USERS, 'role').sort(), ['student', 'teacher']);
    });

    it('calculateAverage', () => {
        assert.equal(calculateAverage([3, 4, 5]), 4);
        assert.equal(calculateAverage([]), 0);
    });

    it('getInitials devuelve máximo 2 letras', () => {
        assert.equal(getInitials('melanie demo prueba'), 'MD');
        assert.equal(getInitials(''), '');
    });
});
