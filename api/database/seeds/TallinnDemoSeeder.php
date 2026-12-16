<?php

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Synthetic demo data for the Eventify revival (REQ-EVF-01, phase 1).
 *
 * - Idempotent: wipes all content tables and recreates them.
 * - Deterministic for a given day: fixed random seed; dates are relative to today.
 * - Window: 21 days back .. 92 days ahead; ~1500 sessions (expanded event instances).
 * - Writes through the query builder to skip model observers (they send mail).
 *
 * Run:  php artisan db:seed --class=TallinnDemoSeeder --force
 * Accounts: see docs/DEMO-ACCOUNTS.md (password below is a public test value).
 */
class TallinnDemoSeeder extends Seeder
{
    const SEED = 20180512;
    const PASSWORD = 'eventify-demo-2018';
    const TARGET_SESSIONS = 1500;
    const DAYS_BACK = 21;
    const DAYS_AHEAD = 92;

    /** @var Carbon */
    protected $today;
    /** @var Carbon */
    protected $from;
    /** @var Carbon */
    protected $to;
    protected $now;
    protected $faker;
    protected $passwordHash;

    // id maps
    protected $countryIds = [];
    protected $cityIds = [];
    protected $formatIds = [];
    protected $tagIds = [];
    protected $priceCategoryIds = [];
    protected $users = [];          // special accounts: key => id
    protected $participantIds = [];
    protected $organisers = [];     // id => [category, city, owner, media[], locations[], contact, breaks[], forms[], urls[]]
    protected $organisersByCategory = [];
    protected $venuesByCity = [];   // city alias => [venue rows with place_id, address_id]
    protected $onlineAddressId;
    protected $sessions = 0;
    protected $stats = [];

    public function run()
    {
        mt_srand(self::SEED);
        $this->faker = Faker\Factory::create('et_EE');
        $this->faker->seed(self::SEED);

        $this->today = Carbon::today();
        $this->from = $this->today->copy()->subDays(self::DAYS_BACK);
        $this->to = $this->today->copy()->addDays(self::DAYS_AHEAD);
        $this->now = Carbon::now()->toDateTimeString();
        $this->passwordHash = Hash::make(self::PASSWORD);

        DB::transaction(function () {
            $this->wipe();
            $this->seedGeo();
            $this->seedFormatsAndTags();
            $this->seedPriceCategories();
            $this->seedUsers();
            $this->seedOrganisers();
            $this->seedPlaces();
            $this->seedLocationsAndOrganiserExtras();
            $this->seedEvents();
            $this->seedPlansAndOrders();
            $this->seedCalendars();
            $this->seedAffichesAndSubscriptions();
            $this->seedSocial();
        });

        $this->call(DemoMediaSeeder::class);

        if ($this->command) {
            $this->command->info(sprintf(
                'TallinnDemoSeeder: %d sessions in window %s..%s, %s',
                $this->sessions,
                $this->from->toDateString(),
                $this->to->toDateString(),
                json_encode($this->stats)
            ));
        }
    }

    // ---------------------------------------------------------------- helpers

    protected function rnd($min, $max)
    {
        return mt_rand($min, $max);
    }

    protected function chance($percent)
    {
        return mt_rand(1, 100) <= $percent;
    }

    protected function pick(array $items)
    {
        return $items[mt_rand(0, count($items) - 1)];
    }

    protected function pickMany(array $items, $count)
    {
        $count = min($count, count($items));
        $keys = array_keys($items);
        $picked = [];
        while (count($picked) < $count) {
            $k = $keys[mt_rand(0, count($keys) - 1)];
            $picked[$k] = $items[$k];
        }

        return array_values($picked);
    }

    protected function weighted(array $weights)
    {
        $total = array_sum($weights);
        $r = mt_rand(1, max(1, $total));
        foreach ($weights as $key => $w) {
            $r -= $w;
            if ($r <= 0) {
                return $key;
            }
        }

        return key($weights);
    }

    protected function uuid()
    {
        $b = '';
        for ($i = 0; $i < 16; $i++) {
            $b .= chr(mt_rand(0, 255));
        }
        $b[6] = chr(ord($b[6]) & 0x0f | 0x40);
        $b[8] = chr(ord($b[8]) & 0x3f | 0x80);

        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
    }

    protected function insert($table, array $row)
    {
        return DB::table($table)->insertGetId($row);
    }

    protected function json($value)
    {
        return json_encode($value, JSON_UNESCAPED_UNICODE);
    }

    protected function point($lat, $lng)
    {
        return sprintf('(%F,%F)', $lat, $lng);
    }

    protected function lls($table, $fk, $id, array $titles, array $extra = [])
    {
        $locales = ['en', 'ru', 'et'];
        foreach ($locales as $i => $locale) {
            $row = ['locale' => $locale, $fk => $id];
            foreach ($titles as $column => $values) {
                $row[$column] = is_array($values) ? $values[$i] : $values;
            }
            foreach ($extra as $column => $values) {
                $row[$column] = is_array($values) ? $values[$i] : $values;
            }
            DB::table($table)->insert($row);
        }
    }

    protected function count($key, $n = 1)
    {
        $this->stats[$key] = (isset($this->stats[$key]) ? $this->stats[$key] : 0) + $n;
    }

    // ---------------------------------------------------------------- wipe

    protected function wipe()
    {
        $tables = [
            'votes', 'tickets', 'clients', 'form_ticket_config', 'forms', 'ticket_configs', 'orders', 'plans_lls',
            'plans', 'filter_subscriptions', 'affiche_user', 'affiche_place', 'affiche_organiser', 'affiches',
            'external_organiser_calendars', 'organiser_calendars', 'event_holiday_break', 'holiday_breaks_lls',
            'holiday_breaks', 'event_url', 'urls', 'video_urls', 'contact_event', 'event_tag', 'event_media', 'prices',
            'price_groups', 'price_categories_lls', 'price_categories', 'event_instances', 'events_lls', 'events',
            'location_payment_option', 'payment_options_lls', 'payment_options', 'locations_lls', 'locations',
            'place_memberships_lls', 'place_memberships', 'places_lls', 'places', 'contacts', 'addresses',
            'organiser_tag', 'organiser_media', 'organiser_follower', 'organiser_user', 'organisers_lls', 'organisers',
            'media', 'tags_lls', 'tags', 'formats_lls', 'formats', 'role_user', 'email_confirmations',
            'password_resets', 'oauth_identities', 'users', 'regions', 'cities', 'countries',
        ];
        DB::statement('TRUNCATE ' . implode(', ', $tables) . ' RESTART IDENTITY CASCADE');
    }

    // ---------------------------------------------------------------- reference data

    protected function seedGeo()
    {
        foreach (TallinnDemoData::countries() as $iso => $c) {
            $this->countryIds[$iso] = $this->insert('countries', [
                'iso' => $iso, 'title' => $c[0], 'locale' => $c[1], 'currency_iso' => $c[2], 'phone_code' => $c[3],
                'point' => $this->point($c[4], $c[5]), 'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
        }
        foreach (TallinnDemoData::regions() as $r) {
            $this->insert('regions', [
                'title' => $r[0], 'country_id' => $this->countryIds[$r[1]], 'point' => $this->point($r[2], $r[3]),
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
        }
        foreach (TallinnDemoData::cities() as $alias => $c) {
            $this->cityIds[$alias] = $this->insert('cities', [
                'alias' => $alias, 'title' => $c[0], 'country_id' => $this->countryIds[$c[1]],
                'point' => $this->point($c[2], $c[3]), 'zoom' => $c[4],
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
        }
    }

    /**
     * Nested sets (_lft/_rgt) are computed here for a two-level tree.
     */
    protected function seedFormatsAndTags()
    {
        $lft = 1;
        foreach (TallinnDemoData::formats() as $top) {
            list($key, $titles, $children) = $top;
            $rgt = $lft + 2 * count($children) + 1;
            $parentId = $this->insert('formats', [
                'published' => true, '_lft' => $lft, '_rgt' => $rgt, 'parent_id' => null, 'enum_format' => null,
            ]);
            $this->lls('formats_lls', 'format_id', $parentId, ['title' => $titles]);
            $childLft = $lft + 1;
            foreach ($children as $child) {
                $id = $this->insert('formats', [
                    'published' => true, '_lft' => $childLft, '_rgt' => $childLft + 1,
                    'parent_id' => $parentId, 'enum_format' => $child[1],
                ]);
                $this->lls('formats_lls', 'format_id', $id, ['title' => [$child[2], $child[3], $child[4]]]);
                $this->formatIds[$child[0]] = $id;
                $childLft += 2;
            }
            $lft = $rgt + 1;
        }

        $lft = 1;
        foreach (TallinnDemoData::tags() as $top) {
            list($key, $titles, $children) = $top;
            $rgt = $lft + 2 * count($children) + 1;
            $parentId = $this->insert('tags', [
                'published' => true, '_lft' => $lft, '_rgt' => $rgt, 'parent_id' => null,
                'published_at' => $this->now,
            ]);
            $this->lls('tags_lls', 'tag_id', $parentId, ['title' => $titles]);
            $childLft = $lft + 1;
            foreach ($children as $child) {
                $id = $this->insert('tags', [
                    'published' => true, '_lft' => $childLft, '_rgt' => $childLft + 1, 'parent_id' => $parentId,
                    'published_at' => $this->now,
                ]);
                $this->lls('tags_lls', 'tag_id', $id, ['title' => [$child[1], $child[2], $child[3]]]);
                $this->tagIds[$child[0]] = $id;
                $childLft += 2;
            }
            $lft = $rgt + 1;
        }
    }

    protected function seedPriceCategories()
    {
        $cats = [
            'adult' => [18, 64, ['ADULT'], ['Adult', 'Взрослый', 'Täiskasvanu']],
            'child' => [3, 12, ['TODDLER', 'PRIMARY'], ['Child', 'Детский', 'Laps']],
            'student' => [13, 26, ['TEEN', 'JUNIOR'], ['Student', 'Студенческий', 'Õpilane/üliõpilane']],
            'senior' => [65, 120, ['SENIOR'], ['Senior', 'Пенсионный', 'Pensionär']],
            'family' => [null, null, ['ADULT', 'PRIMARY'], ['Family (2+2)', 'Семейный (2+2)', 'Pere (2+2)']],
        ];
        foreach ($cats as $key => $c) {
            $id = $this->insert('price_categories', [
                'organiser_id' => null, 'age_from' => $c[0], 'age_to' => $c[1],
                'age_categories' => $this->json($c[2]), 'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $this->lls('price_categories_lls', 'price_category_id', $id, ['title' => $c[3]]);
            $this->priceCategoryIds[$key] = $id;
        }
    }

    // ---------------------------------------------------------------- users

    protected function user($email, $name, $lang = 'en', array $languages = ['en'])
    {
        return $this->insert('users', [
            'name' => $name, 'email' => $email, 'password' => $this->passwordHash, 'activated' => true,
            'interface_language' => $lang, 'languages' => $this->json($languages),
            'created_at' => $this->now, 'updated_at' => $this->now,
        ]);
    }

    protected function seedUsers()
    {
        $this->users['admin'] = $this->user('admin@example.test', 'Demo Admin');
        $adminRole = DB::table('roles')->where('name', 'admin')->value('id');
        if ($adminRole) {
            DB::table('role_user')->insert(['user_id' => $this->users['admin'], 'role_id' => $adminRole]);
        }
        $this->users['organiser'] = $this->user('organiser@example.test', 'Demo Organiser', 'en', ['et', 'en']);
        $this->users['manager'] = $this->user('manager@example.test', 'Demo Manager', 'ru', ['ru', 'en']);
        $this->users['participant'] = $this->user('participant@example.test', 'Demo Participant', 'en', ['en', 'ru']);
        $this->participantIds[] = $this->users['participant'];

        $langs = [['et'], ['ru'], ['en'], ['et', 'en'], ['ru', 'en'], ['et', 'ru', 'en']];
        for ($i = 1; $i <= 300; $i++) {
            $l = $this->pick($langs);
            $this->participantIds[] = $this->user(
                sprintf('user-%03d@example.test', $i),
                $this->faker->firstName . ' ' . $this->faker->lastName,
                in_array('ru', $l) && !in_array('et', $l) ? 'ru' : 'en',
                $l
            );
        }
        $this->count('users', 304);
    }

    // ---------------------------------------------------------------- organisers

    protected function seedOrganisers()
    {
        $categories = TallinnDemoData::categories();
        $weights = array_map(function ($c) {
            return $c['weight'];
        }, $categories);
        $cityWeights = ['tallinn' => 80, 'tartu' => 6, 'parnu' => 4, 'narva' => 3, 'riga' => 4, 'helsinki' => 3];
        $names = TallinnDemoData::organiserNames();
        $langs = [['et'], ['et', 'en'], ['ru', 'et'], ['ru'], ['en'], ['et', 'ru', 'en']];

        foreach ($names as $i => $name) {
            $n = $i + 1;
            $category = $n === 1 ? 'masterclass' : $this->weighted($weights);
            $city = $n <= 3 ? 'tallinn' : $this->weighted($cityWeights);
            if ($n === 1) {
                $owner = $this->users['organiser'];
            } else {
                $owner = $this->user(sprintf('org-%03d@example.test', $n), $name . ' (owner)', 'en', ['et', 'en']);
                $this->count('users');
            }
            $published = $n > 144 ? false : true;
            $status = $n > 147 ? 'IN_REVIEW' : ($n > 144 ? '' : 'APPROVED');
            $slug = str_slug($name);
            $id = $this->insert('organisers', [
                'name' => $name, 'slug' => $slug, 'alias' => $slug, 'created_by' => $owner, 'updated_by' => $owner,
                'activity_types' => $this->json([$categories[$category]['activity']]),
                'languages' => $this->json($this->pick($langs)), 'published' => $published, 'status' => $status,
                'status_changed_by' => $this->users['admin'], 'status_changed_at' => $this->now,
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $cityTitle = TallinnDemoData::cities()[$city][0];
            $this->lls('organisers_lls', 'organiser_id', $id, ['title' => $name], ['description' => [
                "$name runs {$category} events in $cityTitle. Synthetic demo organiser.",
                "$name проводит события ({$category}) в городе $cityTitle. Демо-организатор.",
                "$name korraldab üritusi ($category) linnas $cityTitle. Demokorraldaja.",
            ]]);
            DB::table('organiser_user')->insert(['organiser_id' => $id, 'user_id' => $owner, 'chosen' => true]);
            if ($n <= 2) {
                DB::table('organiser_user')->insert([
                    'organiser_id' => $id, 'user_id' => $this->users['manager'], 'chosen' => $n === 1 ? false : true,
                ]);
            }
            foreach ($this->pickMany($categories[$category]['tags'], 2) as $tagKey) {
                DB::table('organiser_tag')->insert(['organiser_id' => $id, 'tag_id' => $this->tagIds[$tagKey]]);
            }

            // media library: 3 covers per organiser, first is the organiser cover
            $media = [];
            for ($m = 0; $m < 3; $m++) {
                $pool = $categories[$category]['pool'] . '-' . (($n + $m) % 3);
                $mediaId = $this->insert('media', [
                    'model_type' => 'organisers', 'model_id' => $id, 'collection_name' => 'default',
                    'name' => "demo-$pool", 'file_name' => "demo-$pool.jpg", 'mime_type' => 'image/jpeg',
                    'disk' => 'media', 'size' => 0, 'manipulations' => '[]',
                    'custom_properties' => $this->json(['demo_pool' => $pool]),
                    'order_column' => $m + 1, 'created_at' => $this->now, 'updated_at' => $this->now,
                ]);
                DB::table('organiser_media')->insert(['organiser_id' => $id, 'media_id' => $mediaId]);
                $media[] = $mediaId;
            }
            DB::table('organisers')->where('id', $id)->update(['cover_media_id' => $media[0]]);

            $this->organisers[$id] = [
                'n' => $n, 'name' => $name, 'category' => $category, 'city' => $city, 'owner' => $owner,
                'media' => $media, 'locations' => [], 'online' => null, 'contact' => null, 'breaks' => [],
                'forms' => [], 'urls' => [], 'published' => $published && $status === 'APPROVED',
            ];
            if ($this->organisers[$id]['published']) {
                $this->organisersByCategory[$category][] = $id;
            }
        }
        $this->count('organisers', count($names));
    }

    // ---------------------------------------------------------------- places

    protected function seedPlaces()
    {
        $firstOrganiser = key($this->organisers);
        foreach (TallinnDemoData::venues() as $v) {
            list($city, $district, $title, $address, $postal, $lat, $lng) = $v;
            $addressId = $this->insert('addresses', [
                'city_id' => $this->cityIds[$city], 'address' => "$address, " . TallinnDemoData::cities()[$city][0],
                'postal_code' => $postal, 'point' => $this->point($lat, $lng),
                'created_by' => $this->users['admin'], 'updated_by' => $this->users['admin'],
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $placeId = $this->insert('places', [
                'address_id' => $addressId, 'status' => 'APPROVED', 'published' => true,
                'created_by' => $this->users['admin'], 'updated_by' => $this->users['admin'],
                'status_changed_by' => $this->users['admin'], 'status_changed_at' => $this->now,
                'published_by' => $this->users['admin'], 'published_at' => $this->now,
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $this->lls('places_lls', 'place_id', $placeId, ['title' => $title], ['description' => [
                "$district, $address", "$district, $address", "$district, $address",
            ]]);
            if ($this->chance(20)) {
                $mid = $this->insert('place_memberships', ['place_id' => $placeId]);
                $this->lls('place_memberships_lls', 'place_membership_id', $mid, ['title' => [
                    'Season pass', 'Абонемент на сезон', 'Hooajapilet',
                ]], ['description' => ['Unlimited visits during the season.', 'Безлимитные посещения в сезон.', 'Piiramatult külastusi hooaja jooksul.']]);
            }
            $this->venuesByCity[$city][] = [
                'place_id' => $placeId, 'address_id' => $addressId, 'title' => $title, 'district' => $district,
                'lat' => $lat, 'lng' => $lng,
            ];
        }
        $this->count('places', count(TallinnDemoData::venues()));

        // Address used by online events (no online flag in the 2018 schema)
        $this->onlineAddressId = $this->insert('addresses', [
            'city_id' => $this->cityIds['tallinn'], 'address' => 'Online — link after registration',
            'postal_code' => null, 'point' => $this->point(59.4370, 24.7536),
            'created_by' => $this->users['admin'], 'updated_by' => $this->users['admin'],
            'created_at' => $this->now, 'updated_at' => $this->now,
        ]);
    }

    protected function seedLocationsAndOrganiserExtras()
    {
        $methods = ['CASH', 'BANK_TRANSFER', 'BANK_CARD', 'ONLINE_BOOKING'];
        $methodTitles = [
            'CASH' => ['Cash at the door', 'Наличными на входе', 'Sularahas kohapeal'],
            'BANK_TRANSFER' => ['Bank transfer', 'Банковский перевод', 'Pangaülekanne'],
            'BANK_CARD' => ['Card at the door', 'Картой на месте', 'Kaardiga kohapeal'],
            'ONLINE_BOOKING' => ['Online booking', 'Онлайн-бронирование', 'Veebibroneering'],
        ];
        $year = (int) $this->today->format('Y');
        $xmasYear = (int) $this->today->format('m') >= 6 ? $year : $year - 1;

        foreach ($this->organisers as $id => &$o) {
            $owner = $o['owner'];
            // payment options
            $paymentIds = [];
            foreach ($this->pickMany($methods, $this->rnd(1, 3)) as $method) {
                $pid = $this->insert('payment_options', [
                    'organiser_id' => $id, 'payment_method' => $method,
                    'url' => $method === 'ONLINE_BOOKING' ? "https://org-{$o['n']}.example.test/booking" : null,
                ]);
                $this->lls('payment_options_lls', 'payment_option_id', $pid, ['title' => $methodTitles[$method]], [
                    'details' => null,
                ]);
                $paymentIds[] = $pid;
            }

            // locations at 1-3 real venues in the organiser's city
            $venues = $this->pickMany($this->venuesByCity[$o['city']], $o['n'] === 1 ? 4 : $this->rnd(1, 3));
            foreach ($venues as $v) {
                $lid = $this->insert('locations', [
                    'point' => $this->point($v['lat'], $v['lng']), 'address_id' => $v['address_id'],
                    'organiser_id' => $id, 'place_id' => $v['place_id'],
                    'created_at' => $this->now, 'updated_at' => $this->now,
                ]);
                $this->lls('locations_lls', 'location_id', $lid, ['title' => $v['title']], ['description' => null]);
                foreach ($paymentIds as $pid) {
                    DB::table('location_payment_option')->insert(['payment_option_id' => $pid, 'location_id' => $lid]);
                }
                $o['locations'][] = ['id' => $lid, 'title' => $v['title'], 'district' => $v['district']];
            }

            // contact
            $o['contact'] = $this->insert('contacts', [
                'organiser_id' => $id, 'title' => $o['name'],
                'phones' => $this->json(['+372 5' . $this->rnd(100, 999) . ' ' . $this->rnd(1000, 9999)]),
                'emails' => $this->json([sprintf('info@org-%03d.example.test', $o['n'])]),
                'languages' => $this->json(['et', 'en']), 'created_at' => $this->now, 'updated_at' => $this->now,
            ]);

            // urls and videos
            $o['urls'][] = $this->insert('urls', [
                'organiser_id' => $id, 'type' => 'GLOBE', 'title' => 'Website',
                'url' => sprintf('https://org-%03d.example.test', $o['n']),
            ]);
            if ($this->chance(60)) {
                $o['urls'][] = $this->insert('urls', [
                    'organiser_id' => $id, 'type' => $this->pick(['FACEBOOK', 'INSTAGRAM', 'YOUTUBE']),
                    'title' => 'Social', 'url' => sprintf('https://social.example.test/org-%03d', $o['n']),
                ]);
            }
            $o['signup_url'] = $this->insert('urls', [
                'organiser_id' => $id, 'type' => 'EXTERNAL_SIGNUP', 'title' => 'Registration',
                'url' => sprintf('https://org-%03d.example.test/register', $o['n']),
            ]);
            if ($this->chance(15)) {
                $this->insert('video_urls', [
                    'organiser_id' => $id, 'title' => 'Promo video',
                    'url' => sprintf('https://video.example.test/org-%03d', $o['n']),
                ]);
            }

            // holiday breaks (Christmas, New Year) for half of the organisers
            if ($o['n'] === 1 || $this->chance(50)) {
                $hb1 = $this->insert('holiday_breaks', [
                    'organiser_id' => $id, 'from_date' => "$xmasYear-12-24", 'to_date' => "$xmasYear-12-26",
                    'created_at' => $this->now, 'updated_at' => $this->now,
                ]);
                $this->lls('holiday_breaks_lls', 'holiday_break_id', $hb1, ['title' => ['Christmas break', 'Рождественские каникулы', 'Jõulupuhkus']]);
                $hb2 = $this->insert('holiday_breaks', [
                    'organiser_id' => $id, 'from_date' => "$xmasYear-12-31", 'to_date' => ($xmasYear + 1) . '-01-02',
                    'created_at' => $this->now, 'updated_at' => $this->now,
                ]);
                $this->lls('holiday_breaks_lls', 'holiday_break_id', $hb2, ['title' => ['New Year break', 'Новогодние каникулы', 'Uusaasta puhkus']]);
                $o['breaks'] = [
                    [$hb1, "$xmasYear-12-24", "$xmasYear-12-26"],
                    [$hb2, "$xmasYear-12-31", ($xmasYear + 1) . '-01-02'],
                ];
            }

            // registration forms
            if ($o['n'] === 1 || $this->chance(30)) {
                foreach (['en', 'ru'] as $lang) {
                    $o['forms'][] = $this->insert('forms', [
                        'organiser_id' => $id, 'title' => $lang === 'en' ? 'Registration form' : 'Форма регистрации',
                        'lang' => $lang, 'json_schema' => $this->json($this->formSchema($lang)),
                        'ui_schema' => $this->json(['comment' => ['ui:widget' => 'textarea']]),
                        'data' => $this->json([]),
                        'organiser_email_tmpl' => 'New registration: {{name}}',
                        'client_email_tmpl' => 'Thank you for registering, {{name}}!',
                        'created_by' => $owner, 'updated_by' => $owner,
                        'created_at' => $this->now, 'updated_at' => $this->now,
                    ]);
                }
            }
        }
        unset($o);
    }

    protected function formSchema($lang)
    {
        $t = $lang === 'en'
            ? ['Registration', 'Name', 'Phone', 'Number of participants', 'Comment']
            : ['Регистрация', 'Имя', 'Телефон', 'Количество участников', 'Комментарий'];

        return [
            'title' => $t[0], 'type' => 'object', 'required' => ['name', 'phone'],
            'properties' => [
                'name' => ['type' => 'string', 'title' => $t[1]],
                'phone' => ['type' => 'string', 'title' => $t[2]],
                'participants' => ['type' => 'integer', 'title' => $t[3], 'minimum' => 1, 'maximum' => 5, 'default' => 1],
                'comment' => ['type' => 'string', 'title' => $t[4]],
            ],
        ];
    }

    protected function onlineLocation($organiserId)
    {
        $o = &$this->organisers[$organiserId];
        if (!$o['online']) {
            $lid = $this->insert('locations', [
                'point' => $this->point(59.4370, 24.7536), 'address_id' => $this->onlineAddressId,
                'organiser_id' => $organiserId, 'place_id' => null,
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $this->lls('locations_lls', 'location_id', $lid, ['title' => ['Online (Zoom)', 'Онлайн (Zoom)', 'Veebis (Zoom)']], ['description' => null]);
            $o['online'] = ['id' => $lid, 'title' => 'Online (Zoom)', 'district' => 'online'];
        }

        return $o['online'];
    }

    // ---------------------------------------------------------------- events

    protected function windowDates()
    {
        $dates = [];
        for ($d = $this->from->copy(); $d->lte($this->to); $d->addDay()) {
            $dates[] = $d->copy();
        }

        return $dates;
    }

    protected function randomDate($weekendBoost = true)
    {
        $days = $this->from->diffInDays($this->to);
        // 75% future, 25% past
        $offset = $this->chance(75)
            ? $this->rnd(self::DAYS_BACK, $days)
            : $this->rnd(0, self::DAYS_BACK - 1);
        $d = $this->from->copy()->addDays($offset);
        if ($weekendBoost && !$d->isWeekend() && $this->chance(40)) {
            $d = $d->copy()->next(Carbon::SATURDAY);
            if ($this->chance(50)) {
                $d->addDay();
            }
            if ($d->gt($this->to)) {
                $d = $this->to->copy();
            }
        }

        return $d;
    }

    protected function inBreak(Carbon $d, array $breaks)
    {
        $s = $d->toDateString();
        foreach ($breaks as $b) {
            if ($s >= $b[1] && $s <= $b[2]) {
                return true;
            }
        }

        return false;
    }

    /**
     * Expand instances to concrete dates inside the window, like get_repeats_for() does.
     */
    protected function expand(array $instances, $dateFrom, $dateTo, array $breaks)
    {
        $dates = [];
        foreach ($instances as $ins) {
            if ($ins['date']) {
                $d = Carbon::parse($ins['date']);
                if ($d->between($this->from, $this->to) && !$this->inBreak($d, $breaks)) {
                    $dates[] = [$d->toDateString(), $ins['starts_at']];
                }
                continue;
            }
            foreach ($this->windowDates() as $d) {
                if ($d->dayOfWeekIso != $ins['week_day']) {
                    continue;
                }
                if ($dateFrom && $d->toDateString() < $dateFrom) {
                    continue;
                }
                if ($dateTo && $d->toDateString() > $dateTo) {
                    continue;
                }
                if ($this->inBreak($d, $breaks)) {
                    continue;
                }
                $dates[] = [$d->toDateString(), $ins['starts_at']];
            }
        }

        return $dates;
    }

    protected function seedEvents()
    {
        $categories = TallinnDemoData::categories();
        $weights = array_map(function ($c) {
            return $c['weight'];
        }, $categories);

        // Peaks: New Year's Eve, New Year's Day, Independence Day (24.02)
        $peaks = [];
        foreach ([[12, 31, 16], [1, 1, 6], [2, 24, 18]] as $p) {
            $d = Carbon::create((int) $this->today->format('Y'), $p[0], $p[1]);
            if ($d->lt($this->from)) {
                $d->addYear();
            }
            if ($d->between($this->from, $this->to)) {
                $peaks[] = [$d, $p[2]];
            }
        }
        foreach ($peaks as $peak) {
            for ($i = 0; $i < $peak[1]; $i++) {
                $category = $this->pick(['concert', 'concert', 'theatre', 'kids', 'sport', 'expo']);
                $this->createEvent($category, $categories[$category], 'single', $peak[0]);
            }
            $this->count('peak_events', $peak[1]);
        }

        // Guarantee each special scenario for the demo organiser (#1)
        $demoOrg = key($this->organisers);
        $this->createEvent('masterclass', $categories['masterclass'], 'weekly', null, $demoOrg, ['registration' => true, 'status' => 'live']);
        $this->createEvent('masterclass', $categories['masterclass'], 'single', $this->today->copy()->addDays(5), $demoOrg, ['registration' => true, 'fill' => 'sold_out', 'status' => 'live']);
        $this->createEvent('masterclass', $categories['masterclass'], 'single', $this->today->copy()->addDays(9), $demoOrg, ['registration' => true, 'fill' => 'almost', 'status' => 'live']);
        $this->createEvent('masterclass', $categories['masterclass'], 'multi', null, $demoOrg, ['status' => 'live']);
        $this->createEvent('lecture', $categories['lecture'], 'single', $this->today->copy()->addDays(3), $demoOrg, ['online' => true, 'status' => 'live']);
        $this->createEvent('masterclass', $categories['masterclass'], 'single', $this->today->copy()->addDays(20), $demoOrg, ['status' => 'draft']);
        $this->createEvent('masterclass', $categories['masterclass'], 'single', $this->today->copy()->addDays(12), $demoOrg, ['status' => 'cancelled']);
        $this->createEvent('masterclass', $categories['masterclass'], 'single', $this->today->copy()->addDays(15), $demoOrg, ['status' => 'review']);

        $guard = 0;
        while ($this->sessions < self::TARGET_SESSIONS && $guard++ < 2000) {
            $category = $this->weighted($weights);
            $cat = $categories[$category];
            $sched = $this->weighted(array_combine(['single', 'multi', 'weekly', 'exhibition'], $cat['sched']));
            $this->createEvent($category, $cat, $sched);
        }
    }

    protected function createEvent($category, array $cat, $sched, Carbon $date = null, $organiserId = null, array $opts = [])
    {
        if (!$organiserId) {
            $pool = isset($this->organisersByCategory[$category]) ? $this->organisersByCategory[$category] : [];
            if (!$pool) {
                $pool = array_keys(array_filter($this->organisers, function ($o) {
                    return $o['published'];
                }));
            }
            $organiserId = $this->pick($pool);
        }
        $o = $this->organisers[$organiserId];
        $online = !empty($opts['online'])
            || (in_array($category, ['lecture', 'networking', 'masterclass']) && $this->chance(6));
        $location = $online ? $this->onlineLocation($organiserId) : $this->pick($o['locations']);

        // status
        if (isset($opts['status'])) {
            $statusKey = $opts['status'];
        } else {
            $statusKey = $this->weighted(['live' => 86, 'draft' => 5, 'review' => 3, 'rejected' => 2, 'cancelled' => 4]);
        }
        $statusMap = [
            'live' => ['APPROVED', true], 'draft' => ['', false], 'review' => ['IN_REVIEW', false],
            'rejected' => ['DISAPPROVED', false], 'cancelled' => ['APPROVED', false],
        ];
        list($status, $published) = $statusMap[$statusKey];

        // schedule
        $times = $cat['times'];
        $instances = [];
        $dateFrom = null;
        $dateTo = null;
        $schedulingType = 'SPECIFIC_DATES';
        switch ($sched) {
            case 'single':
                $d = $date ?: $this->randomDate();
                $instances[] = ['date' => $d->toDateString(), 'week_day' => null, 'starts_at' => $this->pick($times)];
                $dateFrom = $dateTo = $d->toDateString();
                break;
            case 'multi':
                $d = $date ?: $this->randomDate(false);
                $n = $this->rnd(2, 4);
                $step = $this->pick([1, 1, 7]);
                $time = $this->pick($times);
                for ($i = 0; $i < $n; $i++) {
                    $instances[] = ['date' => $d->copy()->addDays($i * $step)->toDateString(), 'week_day' => null, 'starts_at' => $time];
                    if ($category === 'theatre' && $this->chance(30)) {
                        $instances[] = ['date' => $d->copy()->addDays($i * $step)->toDateString(), 'week_day' => null, 'starts_at' => '15:00'];
                    }
                }
                $dateFrom = $d->toDateString();
                $dateTo = $d->copy()->addDays(($n - 1) * $step)->toDateString();
                break;
            case 'weekly':
                $schedulingType = 'REGULAR';
                $start = $this->today->copy()->subDays($this->rnd(10, 60));
                $dateFrom = $start->toDateString();
                $dateTo = $this->chance(20) ? null : $start->copy()->addWeeks($this->rnd(10, 20))->toDateString();
                $days = $this->pickMany([1, 2, 3, 4, 5, 6, 7], $this->chance(70) ? 1 : 2);
                $time = $this->pick($times);
                foreach ($days as $wd) {
                    $instances[] = ['date' => null, 'week_day' => $wd, 'starts_at' => $time];
                }
                break;
            case 'exhibition':
                $schedulingType = 'EXHIBITION';
                $start = $this->today->copy()->addDays($this->rnd(-30, 45));
                $dateFrom = $start->toDateString();
                $dateTo = $start->copy()->addDays($this->rnd(14, 35))->toDateString();
                foreach ([2, 3, 4, 5, 6, 7] as $wd) {
                    $instances[] = ['date' => null, 'week_day' => $wd, 'starts_at' => '11:00'];
                }
                break;
        }

        $breaks = ($schedulingType !== 'SPECIFIC_DATES' && $o['breaks']) ? $o['breaks'] : [];
        $occurrences = $this->expand($instances, $dateFrom, $dateTo, $breaks);

        // content
        $title = $this->pick($cat['titles']);
        $langs = $this->pick([['et'], ['ru'], ['en'], ['et', 'en'], ['ru', 'en'], ['et', 'ru', 'en'], ['et', 'ru']]);
        $isFree = $this->chance($cat['free']);
        $ages = $this->pickMany($cat['ages'], $this->rnd(1, count($cat['ages'])));
        $withKids = $cat['audience'] !== 'ADULTS' || $this->chance(15);
        $audience = $cat['audience'] === 'ADULTS' && $withKids ? 'FAMILY' : $cat['audience'];
        $adultPresence = $audience === 'KIDS'
            ? (count(array_intersect($ages, ['BABY', 'TODDLER'])) ? 'MANDATORY' : 'OPTIONAL')
            : ($withKids ? 'OPTIONAL' : 'NOT_ALLOWED');
        $ageFrom = $audience === 'KIDS' ? $this->pick([0, 1, 3, 6]) : ($withKids ? 0 : $this->pick([16, 18]));
        $ageTo = $audience === 'KIDS' ? $ageFrom + $this->pick([3, 5, 8]) : null;
        $cover = $this->pick($o['media']);
        $registration = !empty($opts['registration'])
            || ($o['forms'] && $published && $this->chance(45))
            || ($published && $this->chance(12));

        $eventId = $this->insert('events', [
            'organiser_id' => $organiserId, 'cover_media_id' => $cover,
            'date_from' => $dateFrom, 'date_to' => $dateTo,
            'age_from' => $ageFrom, 'age_to' => $ageTo, 'is_free_event' => $isFree,
            'age_categories' => $this->json($ages), 'languages' => $this->json($langs),
            'published' => $published, 'approved' => $status === 'APPROVED',
            'status' => $status, 'status_changed_by' => $this->users['admin'], 'status_changed_at' => $this->now,
            'audience' => $audience, 'adult_presence' => $adultPresence, 'scheduling_type' => $schedulingType,
            'format_id' => $this->formatIds[$this->pick($cat['formats'])],
            'slug' => str_slug($title[0]),
            'metadata' => $this->json([
                'demo' => true, 'category' => $category, 'withKids' => $withKids, 'online' => $online,
                'cancelled' => $statusKey === 'cancelled', 'registration' => $registration,
            ]),
            'created_by' => $o['owner'], 'updated_by' => $o['owner'],
            'created_at' => $this->now, 'updated_at' => $this->now,
        ]);

        $desc = TallinnDemoData::descriptions();
        $vars = ['{venue}' => $location['title'], '{district}' => $location['district'], '{organiser}' => $o['name']];
        foreach (['en' => 0, 'ru' => 1, 'et' => 2] as $locale => $i) {
            $text = strtr($desc[$locale], $vars + ['{title}' => $title[$i]]);
            if ($statusKey === 'cancelled') {
                $text = ['en' => 'CANCELLED. ', 'ru' => 'ОТМЕНЕНО. ', 'et' => 'TÜHISTATUD. '][$locale] . $text;
            }
            DB::table('events_lls')->insert([
                'event_id' => $eventId, 'locale' => $locale, 'title' => $title[$i], 'description' => $text,
                'pricing_comment' => $isFree ? null : ['Prices include VAT.', 'Цены с НДС.', 'Hinnad sisaldavad käibemaksu.'][$i],
            ]);
        }

        DB::table('event_media')->insert(['event_id' => $eventId, 'media_id' => $cover]);
        foreach ($o['media'] as $m) {
            if ($m != $cover && $this->chance(20)) {
                DB::table('event_media')->insert(['event_id' => $eventId, 'media_id' => $m]);
            }
        }
        foreach ($this->pickMany($cat['tags'], $this->rnd(1, 3)) as $tagKey) {
            DB::table('event_tag')->insert(['event_id' => $eventId, 'tag_id' => $this->tagIds[$tagKey]]);
        }
        if ($this->chance(50)) {
            DB::table('contact_event')->insert(['event_id' => $eventId, 'contact_id' => $o['contact']]);
        }
        if ($this->chance(30)) {
            DB::table('event_url')->insert(['event_id' => $eventId, 'url_id' => $o['urls'][0]]);
        }
        if (!$registration && !$isFree && $this->chance(15)) {
            DB::table('event_url')->insert(['event_id' => $eventId, 'url_id' => $o['signup_url']]);
        }
        foreach ($breaks as $b) {
            DB::table('event_holiday_break')->insert(['event_id' => $eventId, 'holiday_break_id' => $b[0]]);
        }

        // prices
        $priceGroupId = null;
        $prices = [];
        if (!$isFree) {
            $priceGroupId = $this->insert('price_groups', ['created_at' => $this->now, 'updated_at' => $this->now]);
            $currency = ($online || $o['city'] === 'helsinki') && $this->chance(40)
                ? $this->pick(['USD', 'GBP'])
                : 'EUR';
            $base = $this->rnd(max(1, $cat['price'][0]), max(2, $cat['price'][1]));
            $prices[] = ['price_category_id' => $this->priceCategoryIds['adult'], 'amount' => $base, 'per' => 'SESSION'];
            if ($this->chance(50)) {
                $prices[] = ['price_category_id' => $this->priceCategoryIds[$audience === 'KIDS' ? 'child' : 'student'], 'amount' => round($base * 0.6, 2), 'per' => 'SESSION'];
            }
            if ($this->chance(25)) {
                $prices[] = ['price_category_id' => $this->priceCategoryIds[$withKids ? 'family' : 'senior'], 'amount' => round($base * ($withKids ? 2.5 : 0.7), 2), 'per' => 'SESSION'];
            }
            if ($schedulingType === 'REGULAR' && $this->chance(50)) {
                $prices[] = ['price_category_id' => $this->priceCategoryIds['adult'], 'amount' => $base * 8, 'per' => $this->pick(['PACK', 'MONTH'])];
            }
            foreach ($prices as $p) {
                DB::table('prices')->insert($p + ['price_group_id' => $priceGroupId, 'currency_iso' => $currency]);
            }
            $prices[0]['currency'] = $currency;
        }

        // instances
        $duration = $schedulingType === 'EXHIBITION' ? 420 : $this->rnd($cat['duration'][0], $cat['duration'][1]);
        $duration = (int) (round($duration / 15) * 15);
        foreach ($instances as $ins) {
            $dt = $ins['date'] ? Carbon::parse($ins['date']) : null;
            DB::table('event_instances')->insert([
                'event_id' => $eventId, 'location_id' => $location['id'], 'price_group_id' => $priceGroupId,
                'starts_at' => $ins['starts_at'] . ':00', 'duration' => $duration, 'date' => $ins['date'],
                'week_day' => $dt ? $dt->dayOfWeekIso : $ins['week_day'], 'week_number' => null,
            ]);
        }

        $this->sessions += count($occurrences);
        $this->count('events');
        $this->count('events_' . $statusKey);
        $this->count('sched_' . $schedulingType);
        if ($online) {
            $this->count('online_events');
        }

        if ($registration && $published && $occurrences) {
            $this->createTickets($eventId, $organiserId, $location['id'], $occurrences, $duration, $prices, $opts);
        }
    }

    // ---------------------------------------------------------------- tickets

    protected function createTickets($eventId, $organiserId, $locationId, array $occurrences, $duration, array $prices, array $opts)
    {
        $o = $this->organisers[$organiserId];
        $occurrences = array_slice(array_values(array_filter($occurrences, function ($oc) {
            return $oc[0] >= $this->today->copy()->subDays(14)->toDateString();
        })), 0, 10);
        $clients = [];
        $ticketRows = [];
        $todayStr = $this->today->toDateString();

        foreach ($occurrences as $oc) {
            $capacity = $this->pick([8, 10, 12, 15, 20, 25, 30, 40]);
            $configId = $this->insert('ticket_configs', [
                'event_id' => $eventId, 'location_id' => $locationId, 'organiser_id' => $organiserId,
                'capacity' => $capacity, 'date' => $oc[0], 'starts_at' => $oc[1] . ':00', 'duration' => $duration,
                'enabled' => true, 'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $this->count('ticket_configs');
            foreach ($o['forms'] as $formId) {
                DB::table('form_ticket_config')->insert(['form_id' => $formId, 'ticket_config_id' => $configId]);
            }

            $fill = isset($opts['fill']) ? $opts['fill'] : $this->weighted(['sold_out' => 15, 'almost' => 15, 'normal' => 70]);
            if ($fill === 'sold_out') {
                $taken = $capacity;
                $this->count('sold_out_sessions');
            } elseif ($fill === 'almost') {
                $taken = $capacity - $this->rnd(1, 2);
                $this->count('almost_sold_out_sessions');
            } else {
                $taken = (int) round($capacity * $this->rnd(10, 70) / 100);
            }
            $past = $oc[0] < $todayStr;
            $users = $this->pickMany($this->participantIds, $taken + 3);
            foreach ($users as $k => $userId) {
                // taken spots = RESERVED + CONFIRMED (see TicketConfig::getTakenSpotsAttribute)
                if ($k < $taken) {
                    $status = $past ? 'CONFIRMED' : $this->pick(['RESERVED', 'CONFIRMED', 'CONFIRMED']);
                } else {
                    $status = $this->pick(['CANCELED', 'PAID']);
                    if ($status === 'PAID' && $fill === 'sold_out') {
                        $status = 'CANCELED';
                    }
                    if (!$this->chance(50)) {
                        continue;
                    }
                }
                $key = $userId;
                if (!isset($clients[$key])) {
                    $clients[$key] = $this->insert('clients', [
                        'organiser_id' => $organiserId, 'user_id' => $userId,
                        'form_data' => $this->json(['name' => "Participant $userId", 'phone' => '+372 5000 ' . sprintf('%04d', $userId)]),
                        'created_at' => $this->now, 'updated_at' => $this->now,
                    ]);
                }
                $ticketRows[] = [
                    'ticket_config_id' => $configId, 'user_id' => $userId, 'client_id' => $clients[$key],
                    'status' => $status, 'message' => $this->chance(10) ? 'Demo comment' : null,
                    'price' => $prices ? (int) round($prices[0]['amount']) : 0,
                    'price_currency' => $prices ? $prices[0]['currency'] : 'EUR',
                    'price_per' => $prices ? $prices[0]['per'] : 'SESSION',
                    'form_data' => $this->json(['name' => "Participant $userId", 'participants' => 1]),
                    'form_language' => $this->pick(['en', 'ru']),
                    'created_at' => $this->now, 'updated_at' => $this->now,
                ];
            }
        }
        foreach (array_chunk($ticketRows, 500) as $chunk) {
            DB::table('tickets')->insert($chunk);
        }
        $this->count('tickets', count($ticketRows));
    }

    // ---------------------------------------------------------------- orders, calendars, social

    protected function seedPlansAndOrders()
    {
        $plans = [
            ['DAY', 14, 0, ['Trial', 'Пробный', 'Prooviperiood']],
            ['MONTH', 1, 1900, ['Basic monthly', 'Базовый, месяц', 'Põhipakett, kuu']],
            ['YEAR', 1, 19000, ['Pro yearly', 'Профи, год', 'Pro, aasta']],
        ];
        $planIds = [];
        foreach ($plans as $i => $p) {
            $id = $this->insert('plans', [
                'unit' => $p[0], 'duration' => $p[1], 'cost' => $p[2], 'currency_iso' => 'EUR', 'locale' => 'en',
                'starts_at' => $this->today->copy()->subYear()->toDateTimeString(),
                'ends_at' => $this->today->copy()->addYears(2)->toDateTimeString(),
                'published' => true, 'ordering' => $i + 1, 'state' => 1,
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $this->lls('plans_lls', 'plan_id', $id, ['title' => $p[3]], ['description' => [
                'Embedded calendar for your website.', 'Встраиваемый календарь для вашего сайта.', 'Veebilehe kalender.',
            ]]);
            $planIds[] = $id;
        }
        $statuses = ['PAID' => 40, 'OPEN' => 8, 'PENDING' => 8, 'CANCELLED' => 8, 'EXPIRED' => 8,
            'FAILED' => 8, 'PAIDOUT' => 8, 'REFUNDED' => 6, 'CHARGED_BACK' => 6];
        $i = 0;
        foreach (array_slice($this->organisers, 0, 60, true) as $id => $o) {
            $status = $i < count($statuses) ? array_keys($statuses)[$i] : $this->weighted($statuses);
            $this->insert('orders', [
                'id' => $this->uuid(), 'plan_id' => $this->pick($planIds), 'payed_by' => $o['owner'],
                'product_id' => 'organiser-calendar', 'payment_id' => 'tr_demo' . $this->rnd(100000, 999999),
                'payment_status' => $status,
                'created_at' => $this->today->copy()->subDays($this->rnd(1, 200))->toDateTimeString(),
                'updated_at' => $this->now,
            ]);
            $i++;
        }
        $this->count('orders', $i);
    }

    protected function seedCalendars()
    {
        $n = 0;
        foreach ($this->organisers as $id => $o) {
            if ($o['n'] !== 1 && !$this->chance(20)) {
                continue;
            }
            $calendarId = $this->uuid();
            DB::table('organiser_calendars')->insert([
                'id' => $calendarId, 'organiser_id' => $id, 'created_by' => $o['owner'], 'updated_by' => $o['owner'],
                'enabled' => true, 'enabled_at' => $this->now, 'seconds_left' => $this->rnd(1, 365) * 86400,
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            $n++;
            if ($o['n'] === 1 || $this->chance(40)) {
                DB::table('external_organiser_calendars')->insert([
                    'calendar_id' => $calendarId, 'organiser_id' => $id,
                    'external_id' => sprintf('org-%03d-site', $o['n']),
                    'options' => $this->json(['site' => sprintf('https://org-%03d.example.test', $o['n']), 'theme' => 'light', 'lang' => 'en']),
                    'created_at' => $this->now, 'updated_at' => $this->now,
                ]);
                $this->count('external_calendars');
            }
        }
        $this->count('organiser_calendars', $n);
    }

    protected function seedAffichesAndSubscriptions()
    {
        $tallinnPlaces = array_column($this->venuesByCity['tallinn'], 'place_id');
        $affiches = [
            ['tallinn-weekend', '(cityAlias:=:tallinn)', ['city' => 'tallinn', 'weekend' => true]],
            ['tallinn-kids', '(cityAlias:=:tallinn),(formatId:in:' . $this->formatIds['kids'] . ' ' . $this->formatIds['camp'] . ')', ['city' => 'tallinn', 'audience' => 'KIDS']],
            ['telliskivi-culture', '(cityAlias:=:tallinn)', ['city' => 'tallinn', 'district' => 'Telliskivi']],
            ['tartu-all', '(cityAlias:=:tartu)', ['city' => 'tartu']],
            ['demo-organiser-embed', '(organiserId:=:' . key($this->organisers) . ')', ['organiser' => key($this->organisers)]],
        ];
        foreach ($affiches as $k => $a) {
            // affiches.id is not auto-incremented (Affiche::$incrementing = false)
            $id = 1000 + $k;
            DB::table('affiches')->insert([
                'id' => $id, 'alias' => $a[0], 'filter_string' => $a[1], 'search_config' => $this->json($a[2]),
                'created_by' => $this->users['admin'], 'updated_by' => $this->users['admin'],
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
            foreach ($this->pickMany(array_keys($this->organisers), 3) as $oid) {
                DB::table('affiche_organiser')->insert(['affiche_id' => $id, 'organiser_id' => $oid]);
            }
            foreach ($this->pickMany($tallinnPlaces, 3) as $pid) {
                DB::table('affiche_place')->insert(['affiche_id' => $id, 'place_id' => $pid]);
            }
            DB::table('affiche_user')->insert(['affiche_id' => $id, 'user_id' => $this->users['organiser']]);
        }
        $this->count('affiches', count($affiches));

        $cities = array_keys($this->cityIds);
        for ($i = 0; $i < 60; $i++) {
            $userId = $i === 0 ? $this->users['participant'] : $this->pick($this->participantIds);
            $params = ['city' => $i < 48 ? 'tallinn' : $this->pick($cities), 'lang' => $this->pick(['en', 'ru'])];
            if ($this->chance(60)) {
                $params['formats'] = $this->pickMany(array_values($this->formatIds), 2);
            }
            if ($this->chance(40)) {
                $params['languages'] = [$this->pick(['et', 'ru', 'en'])];
            }
            if ($this->chance(30)) {
                $params['isFree'] = true;
            }
            $this->insert('filter_subscriptions', [
                'created_by' => $userId, 'updated_by' => $userId, 'url_params' => $this->json($params),
                'created_at' => $this->now, 'updated_at' => $this->now,
            ]);
        }
        $this->count('filter_subscriptions', 60);
    }

    protected function seedSocial()
    {
        $organiserIds = array_keys($this->organisers);
        $pairs = [];
        for ($i = 0; $i < 500; $i++) {
            $pairs[$this->pick($organiserIds) . '-' . $this->pick($this->participantIds)] = true;
        }
        foreach (array_keys($pairs) as $pair) {
            list($oid, $uid) = explode('-', $pair);
            DB::table('organiser_follower')->insert(['organiser_id' => $oid, 'user_id' => $uid]);
        }
        $this->count('followers', count($pairs));

        $eventIds = DB::table('events')->where('published', true)->pluck('id')->all();
        $votes = [];
        foreach ([['events', $eventIds, 700], ['organisers', $organiserIds, 250]] as $spec) {
            list($type, $ids, $n) = $spec;
            $seen = [];
            for ($i = 0; $i < $n; $i++) {
                $id = $this->pick($ids);
                $uid = $this->pick($this->participantIds);
                if (isset($seen["$id-$uid"])) {
                    continue;
                }
                $seen["$id-$uid"] = true;
                $votes[] = [
                    'voteable_id' => $id, 'voteable_type' => $type, 'user_id' => $uid,
                    'vote' => $this->weighted([5 => 45, 4 => 30, 3 => 15, 2 => 6, 1 => 4]),
                    'created_at' => $this->now, 'updated_at' => $this->now,
                ];
            }
        }
        foreach (array_chunk($votes, 500) as $chunk) {
            DB::table('votes')->insert($chunk);
        }
        $this->count('votes', count($votes));
    }
}
