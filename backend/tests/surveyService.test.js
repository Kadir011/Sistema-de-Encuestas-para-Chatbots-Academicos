/**
 * Reglas de negocio de encuestas con un repositorio falso en memoria.
 * Cubre el punto #8 (user_id del body) y el #2 (propiedad de encuestas).
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { USERS } from './helpers.js';
import { SurveyService } from '../services/SurveyService.js';

/** Repositorio falso: guarda lo que recibe para poder inspeccionarlo. */
const createFakeRepo = () => {
    const store = new Map();
    let nextId = 1;
    return {
        store,
        lastCreated: null,
        async create(data) {
            const row = { id: nextId++, ...data, created_at: new Date().toISOString() };
            this.lastCreated = data;
            store.set(row.id, row);
            return row;
        },
        async findById(id) { return store.get(Number(id)) || null; },
        async update(id, data) {
            const row = { ...store.get(Number(id)), ...data };
            store.set(Number(id), row);
            return row;
        },
        async delete(id) { return store.delete(Number(id)); },
    };
};

const buildService = () => {
    const service = new SurveyService('student');
    service.repo = createFakeRepo();
    return service;
};

const SAMPLE_SURVEY = {
    has_used_chatbot: true,
    chatbots_used: ['ChatGPT'],
    tasks_used_for: ['Resumir lecturas'],
    preferred_chatbot: 'ChatGPT',
    usefulness_rating: 4,
    overall_experience: 5,
};

describe('SurveyService.create', () => {
    let service;
    beforeEach(() => { service = buildService(); });

    it('asigna la encuesta al usuario de la sesión', async () => {
        const survey = await service.create(USERS.student.id, { ...SAMPLE_SURVEY });
        assert.equal(survey.user_id, USERS.student.id);
    });

    it('ignora un user_id enviado en el body (no se puede crear a nombre de otro)', async () => {
        const survey = await service.create(USERS.student.id, {
            ...SAMPLE_SURVEY,
            user_id: USERS.otherStudent.id,
        });
        assert.equal(survey.user_id, USERS.student.id);
        assert.equal(service.repo.lastCreated.user_id, USERS.student.id);
    });

    it('ignora user_id aunque venga como string', async () => {
        const survey = await service.create(USERS.student.id, { ...SAMPLE_SURVEY, user_id: '11' });
        assert.equal(survey.user_id, USERS.student.id);
    });
});

describe('SurveyService: propiedad de la encuesta', () => {
    let service; let surveyId;
    beforeEach(async () => {
        service = buildService();
        ({ id: surveyId } = await service.create(USERS.student.id, { ...SAMPLE_SURVEY }));
    });

    it('el dueño puede verla', async () => {
        const survey = await service.getById(surveyId, USERS.student);
        assert.equal(survey.id, surveyId);
    });

    it('otro usuario NO puede verla (403)', async () => {
        await assert.rejects(
            () => service.getById(surveyId, USERS.otherStudent),
            (err) => err.statusCode === 403,
        );
    });

    it('otro usuario NO puede editarla (403)', async () => {
        await assert.rejects(
            () => service.update(surveyId, { usefulness_rating: 1 }, USERS.otherStudent),
            (err) => err.statusCode === 403,
        );
        const unchanged = await service.repo.findById(surveyId);
        assert.equal(unchanged.usefulness_rating, 4);
    });

    it('otro usuario NO puede borrarla (403)', async () => {
        await assert.rejects(
            () => service.delete(surveyId, USERS.otherStudent),
            (err) => err.statusCode === 403,
        );
        assert.ok(await service.repo.findById(surveyId));
    });

    it('el admin puede ver, editar y borrar', async () => {
        assert.ok(await service.getById(surveyId, USERS.admin));
        const updated = await service.update(surveyId, { usefulness_rating: 2 }, USERS.admin);
        assert.equal(updated.usefulness_rating, 2);
        assert.equal(await service.delete(surveyId, USERS.admin), true);
    });

    it('devuelve null si la encuesta no existe', async () => {
        assert.equal(await service.getById(9999, USERS.student), null);
    });
});
