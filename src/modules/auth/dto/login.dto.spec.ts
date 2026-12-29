import { validate } from "class-validator";
import { LoginDto } from "./login.dto.js";

const validData = {
    email: 'example@local.test',
    password: 'ChangeMe123!'
};

// Validates a copy of the valid data with some fields replaced.
// Returns the error messages of each rejected field, or {} if all is valid.
const errorsFor = async (changes: Record<string, unknown>) => {
    const dto = Object.assign(new LoginDto(), validData, changes);
    const errors = await validate(dto);
    return Object.fromEntries(
        errors.map((error) => [error.property, Object.values(error.constraints ?? {})])
    );
};

describe('LoginDto', () => {
    it('accepts valid data', async () => {
        expect(await errorsFor({})).toEqual({});
    });

    describe('email', () => {
        it.each([
            ['is missing', null, 'Email is Required'],
            ['is empty', '', 'Email is Required'],
            ['is not a string', {address: 'example', domain: 'local.test'}, 'valid email address'],
            ['has no @', 'example.local.test', 'valid email address'],
        ])('is rejected when it %s', async (_case, email, message) => {
            expect(await errorsFor({email})).toEqual({
                email: expect.arrayContaining([expect.stringContaining(message)])
            });
        });
    });

    describe('password', () => {
        it.each([
            ['is missing', null, 'Password is Required'],
            ['is empty', '', 'Password is Required'],
            ['is not a string', 123456789, 'must be a string'],
        ])('is rejected when it %s', async (_case, password, message) => {
            expect(await errorsFor({password})).toEqual({
                password: expect.arrayContaining([expect.stringContaining(message)])
            });
        });

        // The strength rules belong to registration. Login only compares the password.
        it('is accepted when it is weak', async () => {
            expect(await errorsFor({password: 'a'})).toEqual({});
        });
    });
});
