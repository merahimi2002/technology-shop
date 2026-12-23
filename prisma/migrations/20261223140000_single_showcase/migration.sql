ALTER TABLE "SiteSettings"
  DROP CONSTRAINT "showcase_limits_range",
  ADD CONSTRAINT "showcase_limits_range" CHECK (
    cardinality("showcaseLimits") BETWEEN 1 AND 3
    AND "showcaseLimits" <@ ARRAY[1,2,3]
  );
