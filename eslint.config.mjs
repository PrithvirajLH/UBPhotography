// PD-009: this file only composes fragments from config/eslint/*.mjs. Add rules in a fragment, not here.
import base from './config/eslint/base.mjs';
import boundaries from './config/eslint/boundaries.mjs';
import tokens from './config/eslint/tokens.mjs';
import security from './config/eslint/security.mjs';

export default [...base, ...boundaries, ...tokens, ...security];
