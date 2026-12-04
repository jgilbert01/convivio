/* eslint no-template-curly-in-string: 0 */
import 'mocha';
import { expect } from 'chai';
import sinon from 'sinon';

import { resolveFromSelf } from '../../../src/resolvers';

const yaml = {
  yaml: {
    service: '${self:custom.sys}-thing-service',
    params: '${file(cvo/config.yml):params}',
    custom: {
      sys: 'my',
    },
  },
};

describe.only('resolves/self.js', () => {
  afterEach(sinon.restore);

  it('should resolve self:custom', async () => {
    const param = resolveFromSelf(yaml);
    const value = await param({ address: 'custom.sys' });
    expect(value).to.equal('my');
  });

  it('should resolve self:service unresolved', async () => {
    const param = resolveFromSelf(yaml);
    const value = await param({ address: 'service' });
    expect(value).to.be.undefined;
  });

  it('should resolve self:params unresolved', async () => {
    const param = resolveFromSelf(yaml);
    const value = await param({ address: 'params.dev.f1' });
    expect(value).to.be.undefined;
  });
});
