CREATE SCHEMA "aiqfome";
--> statement-breakpoint
CREATE TABLE "aiqfome"."clients" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clients_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "aiqfome"."client_favorites" (
	"client_id" uuid NOT NULL,
	"product_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "client_favorites_client_id_product_id_unique" UNIQUE("client_id","product_id")
);
--> statement-breakpoint
ALTER TABLE "aiqfome"."client_favorites" ADD CONSTRAINT "client_favorites_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "aiqfome"."clients"("id") ON DELETE no action ON UPDATE no action;