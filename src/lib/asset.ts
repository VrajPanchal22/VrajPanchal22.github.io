/** Path to a file in /public that also works when the site lives in a subfolder. */
export const asset = (file: string) => import.meta.env.BASE_URL + file;
/** Link to a section of the home page, from any page. */
export const section = (id: string) => `${import.meta.env.BASE_URL}#${id}`;
export const caseStudy = (id: string) => asset(`projects/${id}/`);
