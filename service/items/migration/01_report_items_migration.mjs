
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export const up = async (knex) => {
  return knex.schema.createTable("report_items", function(table){
    table.increments()
    table.uuid("user_uuid").notNullable()
    table.string("user_username").notNullable()
    table.text("image")
    table.string("title").notNullable()
    table.text("description").notNullable()
    table.text("location").notNullable()
    table.enum("category", ["Animal", "Items", "Human"])
    table.timestamp("time")
    table.enum("status", ["lost", "found", "clear"])
    table.string("reward").defaultTo("Free")
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export const down = async (knex) => {
  return knex.schema.dropTable("report_items")
};
