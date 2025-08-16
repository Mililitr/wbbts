import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('tariffs_box_daily', (t) => {
    t.increments('id').primary();
    // date of the snapshot (UTC date, no time)
    t.date('snapshot_date').notNullable().index();
    // raw json payload from WB for transparency and future-proofing
    t.jsonb('raw').notNullable();
    // derived/flattened subset for faster queries (array of rows)
    t.jsonb('items').notNullable();
    // when last updated in the day (hourly refresh)
    t.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.unique(['snapshot_date']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('tariffs_box_daily');
}
