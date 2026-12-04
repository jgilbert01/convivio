import _ from 'lodash';
import debug from 'debug';

const log = debug('cvo:parse:resolvers:self');

export const resolveFromSelf = (cvo) =>
  async ({ address, defaultValue }) => {
    log('%j', { address, defaultValue, yaml: cvo.yaml });

    const section = address.split('.')[0];
    if (typeof cvo.yaml[section] === 'string' && cvo.yaml[section].includes('${')) {
      log(`${section} is not resolved yet`);
      return undefined;
    }

    const result = _.get(cvo.yaml, address, defaultValue);

    if (typeof result === 'string' && result.includes('${')) {
      log(`${address} is not resolved yet`);
      return undefined;
    }

    return result;
  };
