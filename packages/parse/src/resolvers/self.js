import _ from 'lodash';
import debug from 'debug';

const log = debug('cvo:parse:resolvers:self');

export const resolveFromSelf = (cvo) =>
  async ({ address, defaultValue }) => {
    log('%j', { address, defaultValue, yaml: cvo.yaml });

    const sections = address.split('.');
    if (undefined === sections.reduce((yaml, section) => {
      if (yaml === undefined) return yaml;

      // console.log(`section: ${section}`);

      if (typeof yaml[section] === 'string' && yaml[section].includes('${')) {
        log(`${section} is not resolved yet`);
        return undefined;
      }

      return yaml[section];
    }, cvo.yaml)) {
      return undefined;
    }

    const result = _.get(cvo.yaml, address, defaultValue);

    if (typeof result === 'string' && result.includes('${')) {
      log(`${address} is not resolved yet`);
      return undefined;
    }

    // console.log(`result: ${result}`);
    return result;
  };
