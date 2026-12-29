import { hashToken } from "./hash-token.util.js";

describe('hashToken', () => {
    it(
        'returns a 64-character hash', // test name
        () => {
            const token = "my-token"; // test input token to test with
            const hashedToken = hashToken(token); // execute function on test data
            expect(hashedToken).toHaveLength(64); // validate output
        }
    )

    it(
        'returns the same hash for the same token', 
        () => {
            const token1 = "my-token";
            const hashedToken1 = hashToken(token1);

            const token2 = "my-token";
            const hashedToken2 = hashToken(token2);
            expect(hashedToken1).toBe(hashedToken2); 
        }
    )


    it(
        'different tokens return different hashes', 
        () => {
            const token1 = "token-123";
            const hashedToken1 = hashToken(token1);

            const token2 = "token-321";
            const hashedToken2 = hashToken(token2);
            expect(hashedToken1).not.toBe(hashedToken2); 
        }
    )
})
