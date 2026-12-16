# Revival patch

Copy of shanginn/Pogoquent (package `shanginn/eloquent-postgresql`), branch `l5`,
commit `72406ebb90f3741ad529bde8cfdc435ff8b765bb` (2018-04-11), MIT licence.

Change: `BlueprintPostgresGeometricTypes::point($column, $srid = null)` — Laravel 5.6.40
added `$srid`; without it PHP reports an incompatible declaration. 5.6.40 is needed because
older 5.6.x cannot read Composer 2's `installed.json`.
