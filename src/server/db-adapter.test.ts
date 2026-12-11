import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaPg } from '@prisma/adapter-pg'
import { describe, expect, it } from 'vitest'
import { dbAdapter } from './db-adapter'

describe('dbAdapter', () => {
  it('uses the serverless driver for Neon', () => {
    expect(
      dbAdapter('postgresql://u:p@ep-x-pooler.c-5.ap-southeast-1.aws.neon.tech/db?sslmode=require'),
    ).toBeInstanceOf(PrismaNeon)
  })
  it('uses the TCP driver for any other Postgres', () => {
    expect(dbAdapter('postgresql://postgres:ci@localhost:5432/qalbi')).toBeInstanceOf(PrismaPg)
  })
})
