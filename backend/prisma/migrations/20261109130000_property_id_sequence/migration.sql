-- Keep imported legacy IDs intact while allowing new provider listings to get generated IDs.
CREATE SEQUENCE "Property_id_seq";

SELECT setval(
    '"Property_id_seq"',
    COALESCE((SELECT MAX("id") FROM "Property"), 0) + 1,
    false
);

ALTER TABLE "Property"
ALTER COLUMN "id" SET DEFAULT nextval('"Property_id_seq"');

ALTER SEQUENCE "Property_id_seq"
OWNED BY "Property"."id";
