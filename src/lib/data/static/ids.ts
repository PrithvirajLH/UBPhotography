import { seedId } from '../../../content/ids';

/** Version ids are as stable as document ids: `version/<key>`. */
export const seedVersionId = (key: string): string => seedId(`version/${key}`);
