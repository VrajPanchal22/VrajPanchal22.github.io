/** Path to a file in /public that also works when the site lives in a subfolder. */
export const asset = (file: string) => import.meta.env.BASE_URL + file;
