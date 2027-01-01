export const NAME = 'scFigures';
export const REPO = 'https://github.com/SDE-Lab-dev/scfigures';
/** A page of the SDE Lab website in the language of the page that links to it. */
export const sdeLab = (lang: 'en' | 'ja', path = '') => `https://sde-lab.com/${lang === 'en' ? 'en/' : ''}${path}`;
/** The one link target for the developer. Mark links with data-profile="<place>" so that clicks are counted. */
export const profile = (lang: 'en' | 'ja') => sdeLab(lang, 'profile/');
export const DEVELOPER = { photo: '/developer.webp' };
