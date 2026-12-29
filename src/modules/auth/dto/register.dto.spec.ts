import { validate } from "class-validator";
import { RegisterDto } from "./register.dto.js";

const validData = {
    email: 'example@local.test',
    password: 'ChangeMe123!',
    firstName: 'Test',
    lastName: 'User'
};

// Validates a copy of the valid data with some fields replaced.
// Returns the error messages of each rejected field, or {} if all is valid.
const errorsFor = async (changes: Record<string, unknown>) => {
    const dto = Object.assign(new RegisterDto(), validData, changes);
    const errors = await validate(dto);
    return Object.fromEntries(
        errors.map((error) => [error.property, Object.values(error.constraints ?? {})])
    );
};

describe('RegisterDto', () => {
    it('accepts valid data', async () => {
        expect(await errorsFor({})).toEqual({});
    });

    describe('email', () => {
        it.each([
            ['is not a string', {address: 'example', domain: 'local.test'}, 'must be a string'],
            ['is missing', null, 'Email is Required'],
            ['has no @', 'example.local.test', 'valid email address'],
        ])('is rejected when it %s', async (_case, email, message) => {
            expect(await errorsFor({email})).toEqual({
                email: expect.arrayContaining([expect.stringContaining(message)])
            });
        });
    });

    describe('password', () => {
        it.each([
            ['is not a string', 123456789, 'must be a string'],
            ['is empty', '', 'Password is Required'],
        ])('is rejected when it %s', async (_case, password, message) => {
            expect(await errorsFor({password})).toEqual({
                password: expect.arrayContaining([expect.stringContaining(message)])
            });
        });

        // Each password breaks one rule only, so exactly one message is expected.
        it.each([
            ['is shorter than 8 characters', 'Aa@1', 'at least have 8'],
            ['has no lowercase letter', 'CHANGEME123!', 'one lowercase'],
            ['has no uppercase letter', 'changeme123!', 'one uppercase'],
            ['has no digit', 'ChangeMePassword!', 'one digit'],
            ['has no special character', 'ChangeMe1234', 'one special'],
            ['has a space', 'Change Me 123!', 'whitespaces'],
            ['is 73 bytes long', 'Aa1!' + 'a'.repeat(69), 'too long'],
            ['is under 72 characters but over 72 bytes', 'Aa1!' + 'م'.repeat(40), 'too long'],
        ])('is rejected when it %s', async (_case, password, message) => {
            expect(await errorsFor({password})).toEqual({
                password: [expect.stringContaining(message)]
            });
        });

        it.each([
            ['8 characters', 'Aa1!aaaa'],
            ['72 bytes', 'Aa1!' + 'a'.repeat(68)],
        ])('is accepted when it is exactly %s long', async (_case, password) => {
            expect(await errorsFor({password})).toEqual({});
        });
    });

    describe.each([
        ['firstName', 'First Name'],
        ['lastName', 'Last Name'],
    ])('%s', (field, label) => {
        it('is rejected when it is empty', async () => {
            expect(await errorsFor({[field]: ''})).toEqual({
                [field]: [`Please provide a ${label}`]
            });
        });

        it('is rejected when it is not a string', async () => {
            expect(await errorsFor({[field]: 123})).toEqual({
                [field]: [`${field} must be a string`]
            });
        });
    });
});
