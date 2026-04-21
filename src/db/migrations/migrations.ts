// Migration manifest bundled for expo-sqlite Drizzle migrator.
// The `useMigrations` hook from 'drizzle-orm/expo-sqlite/migrator' expects
// this exact shape — journal entries + SQL strings keyed by tag.
//
// Regenerate SQL: npm run db:generate
// Then add a new entry here for each new migration file.

const migrations = {
  journal: {
    entries: [
      {
        idx: 0,
        version: '5',
        when: 1744336800000,
        tag: '0000_even_sugar_man',
        breakpoints: true,
      },
    ],
  },
  migrations: {
    m0000: `CREATE TABLE \`fill_ups\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`vehicle_id\` text NOT NULL,
	\`date\` integer NOT NULL,
	\`odometer\` real NOT NULL,
	\`volume\` real NOT NULL,
	\`price_per_unit\` real NOT NULL,
	\`total_cost\` real NOT NULL,
	\`is_full_tank\` integer DEFAULT true NOT NULL,
	\`missed_previous_fill\` integer DEFAULT false NOT NULL,
	\`station_id\` text,
	\`fuel_grade\` text,
	\`notes\` text,
	\`location\` text,
	\`created_at\` integer NOT NULL,
	FOREIGN KEY (\`vehicle_id\`) REFERENCES \`vehicles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (\`station_id\`) REFERENCES \`stations\`(\`id\`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX \`fill_ups_vehicle_date_idx\` ON \`fill_ups\` (\`vehicle_id\`,\`date\`);--> statement-breakpoint
CREATE INDEX \`fill_ups_vehicle_full_tank_idx\` ON \`fill_ups\` (\`vehicle_id\`,\`is_full_tank\`);--> statement-breakpoint
CREATE TABLE \`stations\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`name\` text NOT NULL,
	\`brand\` text,
	\`latitude\` real,
	\`longitude\` real,
	\`address\` text,
	\`created_at\` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE \`vehicles\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`name\` text NOT NULL,
	\`make\` text NOT NULL,
	\`model\` text NOT NULL,
	\`year\` integer NOT NULL,
	\`fuel_type\` text NOT NULL,
	\`tank_capacity\` real NOT NULL,
	\`odometer_unit\` text DEFAULT 'km' NOT NULL,
	\`volume_unit\` text DEFAULT 'L' NOT NULL,
	\`currency\` text DEFAULT 'AUD' NOT NULL,
	\`created_at\` integer NOT NULL,
	\`archived_at\` integer
);`,
  },
};

export default migrations;
