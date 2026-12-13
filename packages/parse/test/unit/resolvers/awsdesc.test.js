/* eslint no-template-curly-in-string: 0 */
import 'mocha';
import { expect } from 'chai';
import sinon from 'sinon';

import {
  DescribeTableCommand,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
} from '@aws-sdk/lib-dynamodb';

import { mockClient } from 'aws-sdk-client-mock';

import { resolveFromAwsDesc } from '../../../src/resolvers';

const options = {
  stage: 'dev',
  region: 'us-west-2',
};

const config = {};

const yaml = {
  provider: {
    name: 'aws',
    region: '${opt:region}',
  },
};

describe('resolves/awsdesc.js', () => {
  let mockDDB;

  beforeEach(() => {
    mockDDB = mockClient(DynamoDBDocumentClient);
    // TABLE_ARN: ${awsdesc:DynamoDB.describeTable.TableName.${self:provider.environment.ENTITY_TABLE_NAME}.Table.TableArn}
    const spy = sinon.spy((_) => ({
      Table: {
        TableArn: 'arn:aws:dynamodb:region:123456789012:table/Table1',
      },
    }));
    mockDDB.on(DescribeTableCommand).callsFake(spy);
  });

  afterEach(() => {
    mockDDB.restore();
    sinon.restore();
  });

  it('should resolve table arn', async () => {
    const awsdesc = resolveFromAwsDesc({ options, config, yaml });
    const value = await awsdesc({ address: 'DynamoDB.describeTable.TableName.Table1.Table.TableArn' });
    expect(value).to.equal('arn:aws:dynamodb:region:123456789012:table/Table1');
  });
});
