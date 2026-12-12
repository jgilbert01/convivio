/* eslint no-template-curly-in-string: 0 */
import 'mocha';
import { expect } from 'chai';
import sinon from 'sinon';

import { parse } from '../../src/parse';
import { resolveFromObject } from '../../src/resolvers';

describe('parse.js', () => {
  afterEach(sinon.restore);

  it('should not replace', async () => {
    expect(await parse('$just:a,string}')).to.equal('$just:a,string}');
  });

  it('should replace opt:stage (solo)', async () => {
    expect(await parse('${opt:stage}', {
      opt: resolveFromObject({
        stage: 'qa',
      }),
    })).to.equal('qa');
  });

  it('should replace opt:stage', async () => {
    expect(await parse('my-service-${opt:stage}', {
      opt: resolveFromObject({
        stage: 'dev',
      }),
    })).to.equal('my-service-dev');
  });

  it('should replace nested self:provider.name', async () => {
    expect(await parse('${self:provider.name}', {
      self: resolveFromObject({
        provider: {
          name: 'aws',
        },
      }),
    })).to.equal('aws');
  });

  it('should replace static default value', async () => {
    expect(await parse('my-service-${opt:region, west}-more', {
      opt: resolveFromObject({
        stage: 'dev',
        region: undefined,
      }),
    })).to.equal('my-service-west-more');
  });

  it('should replace dynamic default value', async () => {
    expect(await parse('my-service-${opt:region, ${env:AWS_REGION, west}}', {
      opt: resolveFromObject({
        stage: 'dev',
        region: undefined,
      }),
      env: resolveFromObject({
        AWS_REGION: 'east',
      }),
    })).to.equal('my-service-east');
  });

  it('should replace dynamic default value with static default', async () => {
    expect(await parse('my-service-${opt:region, ${env:AWS_REGION, west}}', {
      opt: resolveFromObject({
        stage: 'dev',
        region: undefined,
      }),
      env: resolveFromObject({
        AWS_REGION: undefined,
      }),
    })).to.equal('my-service-west');
  });

  it.skip('should replace dynamic default value with static default', async () => {
    expect(await parse('${cf(us-west-2):my-cognito-resources-${opt:stage}.userPoolArn, \'unknown\'}', {
      opt: resolveFromObject({
        stage: 'dev',
        region: undefined,
      }),
      cf: resolveFromObject({
        AWS_REGION: undefined,
      }),
    })).to.equal('my-service-west');
  });

  it('should arn-like default values', async () => {
    expect(await parse("${cf:my-service-dev.CertificateArn, 'arn:aws:acm:us-east-1:${aws:accountId}:certificate/00000000-0000-0000-0000-000000000000'}", {
      aws: resolveFromObject({
        accountId: '123456789012',
      }),
      cf: resolveFromObject({
        'my-service-dev': { CertificateArn: undefined },
      }),
    })).to.equal("'arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000'");
  });
});
