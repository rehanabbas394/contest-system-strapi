import { MigrationInterface, QueryRunner } from 'typeorm';

export class NestCoreTables1782326521717 implements MigrationInterface {
  name = 'NestCoreTables1782326521717';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."users_role_enum" AS ENUM ('ADMIN', 'VIP', 'USER');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" BIGSERIAL NOT NULL,
        "first_name" character varying(100) NOT NULL,
        "last_name" character varying(100) NOT NULL,
        "email" character varying(255) NOT NULL,
        "password" character varying(255) NOT NULL,
        "role" "public"."users_role_enum" NOT NULL DEFAULT 'USER',
        "last_login_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email")`);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."contest_participants_status_enum" AS ENUM ('IN_PROGRESS', 'SUBMITTED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contest_participants" (
        "id" BIGSERIAL NOT NULL,
        "contest_id" bigint NOT NULL,
        "user_id" bigint NOT NULL,
        "status" "public"."contest_participants_status_enum" NOT NULL DEFAULT 'IN_PROGRESS',
        "score" numeric(12,2) NOT NULL DEFAULT '0',
        "joined_at" TIMESTAMP NOT NULL DEFAULT now(),
        "submitted_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_aa049e7b688ddb700cc10895714" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_a2b6ba527f97dec8c38f366215" ON "contest_participants" ("contest_id", "user_id")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_070b6a54501fe8b00564f612c0" ON "contest_participants" ("contest_id")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_005a4088e1f40bae55d74f4806" ON "contest_participants" ("user_id")`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "participant_answers" (
        "id" BIGSERIAL NOT NULL,
        "participant_id" bigint NOT NULL,
        "question_id" bigint NOT NULL,
        "option_id" bigint NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_29f047c42befe0a7798bdb0d954" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_3680a4c98731f209ce995051d7" ON "participant_answers" ("participant_id", "question_id", "option_id")`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contest_winners" (
        "id" BIGSERIAL NOT NULL,
        "contest_id" bigint NOT NULL,
        "user_id" bigint NOT NULL,
        "prize_title" character varying(255) NOT NULL,
        "rank" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_d834c4b4b12c1a9f72fdbe77560" PRIMARY KEY ("id")
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "contest_winners"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_3680a4c98731f209ce995051d7"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "participant_answers"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_005a4088e1f40bae55d74f4806"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_070b6a54501fe8b00564f612c0"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_a2b6ba527f97dec8c38f366215"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "contest_participants"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."contest_participants_status_enum"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_97672ac88f789774dd47f7c8be"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_role_enum"`);
  }
}
