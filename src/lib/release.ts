/** Local and preview builds are kept out of search engines. Only the deploy workflow sets PUBLIC_RELEASE=true. */
export const RELEASED = process.env.PUBLIC_RELEASE === 'true';
