<?php

/**
 * Static reference data for TallinnDemoSeeder (revival, phase 1).
 * All data is synthetic except venue names/addresses, which are real public
 * places; coordinates are approximate. Titles are [en, ru, et].
 */
class TallinnDemoData
{
    public static function countries()
    {
        // iso => [title, locale, currency, phone code, lat, lng]
        return [
            'EE' => ['Estonia', 'et', 'EUR', '+372', 58.5953, 25.0136],
            'LV' => ['Latvia', 'lv', 'EUR', '+371', 56.8796, 24.6032],
            'FI' => ['Finland', 'fi', 'EUR', '+358', 61.9241, 25.7482],
        ];
    }

    public static function regions()
    {
        // [title, country iso, lat, lng]
        return [
            ['Harju County', 'EE', 59.3342, 25.2467],
            ['Tartu County', 'EE', 58.4057, 26.8010],
            ['Pärnu County', 'EE', 58.3859, 24.4971],
            ['Ida-Viru County', 'EE', 59.2592, 27.4136],
            ['Riga', 'LV', 56.9496, 24.1052],
            ['Uusimaa', 'FI', 60.2187, 24.7584],
        ];
    }

    public static function cities()
    {
        // alias => [title, country iso, lat, lng, zoom]
        return [
            'tallinn' => ['Tallinn', 'EE', 59.4370, 24.7536, 12],
            'tartu' => ['Tartu', 'EE', 58.3780, 26.7290, 13],
            'parnu' => ['Pärnu', 'EE', 58.3859, 24.4971, 13],
            'narva' => ['Narva', 'EE', 59.3797, 28.1791, 13],
            'riga' => ['Riga', 'LV', 56.9496, 24.1052, 12],
            'helsinki' => ['Helsinki', 'FI', 60.1699, 24.9384, 12],
        ];
    }

    /**
     * Real venues. [city alias, district, title, address, postal code, lat, lng]
     */
    public static function venues()
    {
        return [
            // Tallinn — Vanalinn
            ['tallinn', 'Vanalinn', 'Mustpeade Maja', 'Pikk 26', '10133', 59.4387, 24.7466],
            ['tallinn', 'Vanalinn', 'Tallinna Raekoda', 'Raekoja plats 1', '10146', 59.4370, 24.7454],
            ['tallinn', 'Vanalinn', 'Niguliste muuseum', 'Niguliste 3', '10146', 59.4362, 24.7428],
            ['tallinn', 'Vanalinn', 'Tallinna Linnateater', 'Lai 23', '10133', 59.4405, 24.7447],
            ['tallinn', 'Vanalinn', 'Von Krahli Teater', 'Rataskaevu 10', '10123', 59.4370, 24.7414],
            ['tallinn', 'Vanalinn', 'Eesti Meremuuseum (Paks Margareeta)', 'Pikk 70', '10133', 59.4416, 24.7490],
            ['tallinn', 'Vanalinn', 'Oleviste kirik', 'Lai 50', '10133', 59.4417, 24.7476],
            ['tallinn', 'Vanalinn', 'Kino Sõprus', 'Vana-Posti 8', '10146', 59.4351, 24.7437],
            // Tallinn — Kesklinn
            ['tallinn', 'Kesklinn', 'Rahvusooper Estonia', 'Estonia pst 4', '10148', 59.4352, 24.7505],
            ['tallinn', 'Kesklinn', 'Solaris Keskus', 'Estonia pst 9', '10143', 59.4339, 24.7524],
            ['tallinn', 'Kesklinn', 'Vene Teater', 'Vabaduse väljak 5', '10141', 59.4337, 24.7448],
            ['tallinn', 'Kesklinn', 'Tallinna Kunstihoone', 'Vabaduse väljak 8', '10146', 59.4342, 24.7449],
            ['tallinn', 'Kesklinn', 'Eesti Rahvusraamatukogu', 'Tõnismägi 2', '10122', 59.4311, 24.7393],
            ['tallinn', 'Kesklinn', 'Eesti Draamateater', 'Pärnu mnt 5', '10148', 59.4346, 24.7473],
            ['tallinn', 'Kesklinn', 'Tallinna Kaarli kirik', 'Toompuiestee 4', '10142', 59.4318, 24.7363],
            ['tallinn', 'Kesklinn', 'Tallinna Ülikool', 'Narva mnt 25', '10120', 59.4388, 24.7716],
            ['tallinn', 'Kesklinn', 'Kalevi staadion', 'Juhkentali 12', '10132', 59.4331, 24.7665],
            ['tallinn', 'Kesklinn', 'Tallinna Lauluväljak', 'Narva mnt 95', '10127', 59.4430, 24.8095],
            ['tallinn', 'Kesklinn', 'Saku Suurhall', 'Paldiski mnt 104b', '10617', 59.4256, 24.6519],
            // Tallinn — Rotermann
            ['tallinn', 'Rotermann', 'Eesti Arhitektuurimuuseum', 'Ahtri 2', '10151', 59.4434, 24.7586],
            ['tallinn', 'Rotermann', 'Rotermanni kvartal', 'Rotermanni 8', '10111', 59.4407, 24.7591],
            // Tallinn — Telliskivi
            ['tallinn', 'Telliskivi', 'Telliskivi Loomelinnak', 'Telliskivi 60a', '10412', 59.4398, 24.7287],
            ['tallinn', 'Telliskivi', 'Fotografiska Tallinn', 'Telliskivi 60a/8', '10412', 59.4400, 24.7280],
            ['tallinn', 'Telliskivi', 'Vaba Lava', 'Telliskivi 60a/C1', '10412', 59.4396, 24.7293],
            // Tallinn — Kalamaja / Põhja-Tallinn
            ['tallinn', 'Kalamaja', 'Kultuurikatel', 'Põhja pst 27a', '10415', 59.4452, 24.7493],
            ['tallinn', 'Kalamaja', 'Lennusadam', 'Vesilennuki 6', '10415', 59.4514, 24.7385],
            ['tallinn', 'Kalamaja', 'Salme Kultuurikeskus', 'Salme 12', '10413', 59.4440, 24.7326],
            ['tallinn', 'Kalamaja', 'Balti Jaama Turg', 'Kopli 1c', '10412', 59.4402, 24.7360],
            ['tallinn', 'Kalamaja', 'Kai kunstikeskus', 'Peetri 12', '10415', 59.4503, 24.7186],
            // Tallinn — Kadriorg
            ['tallinn', 'Kadriorg', 'Kadrioru kunstimuuseum', 'A. Weizenbergi 37', '10127', 59.4384, 24.7911],
            ['tallinn', 'Kadriorg', 'KUMU kunstimuuseum', 'A. Weizenbergi 34', '10127', 59.4359, 24.7967],
            ['tallinn', 'Kadriorg', 'Lastemuuseum Miiamilla', 'L. Koidula 21c', '10125', 59.4380, 24.7869],
            ['tallinn', 'Kadriorg', 'Eduard Vilde muuseum', 'Roheline aas 3', '10150', 59.4394, 24.7905],
            // Tallinn — Pirita
            ['tallinn', 'Pirita', 'Pirita TOP', 'Regati pst 1', '11911', 59.4672, 24.8248],
            ['tallinn', 'Pirita', 'Pirita klooster', 'Merivälja tee 18', '11911', 59.4707, 24.8358],
            ['tallinn', 'Pirita', 'Tallinna Botaanikaaed', 'Kloostrimetsa tee 52', '11913', 59.4693, 24.8783],
            ['tallinn', 'Pirita', 'Tallinna Teletorn', 'Kloostrimetsa tee 58a', '11913', 59.4712, 24.8873],
            // Tallinn — Nõmme
            ['tallinn', 'Nõmme', 'Nõmme Kultuurikeskus', 'Turu plats 2', '11615', 59.3870, 24.6855],
            ['tallinn', 'Nõmme', 'Glehni loss', 'Vana-Mustamäe 48', '12616', 59.3954, 24.6730],
            ['tallinn', 'Nõmme', 'Nõmme Turg', 'Jaama 18', '11615', 59.3866, 24.6832],
            // Tallinn — Lasnamäe
            ['tallinn', 'Lasnamäe', 'Lindakivi Kultuurikeskus', 'Ümera 44', '13816', 59.4302, 24.8616],
            ['tallinn', 'Lasnamäe', 'Lasnamäe Kergejõustikuhall', 'Punane 45', '13619', 59.4353, 24.8411],
            ['tallinn', 'Lasnamäe', 'Mustakivi Keskus', 'Mustakivi tee 13', '13912', 59.4459, 24.8848],
            // Tallinn — Mustamäe
            ['tallinn', 'Mustamäe', 'TalTech', 'Ehitajate tee 5', '19086', 59.3953, 24.6713],
            ['tallinn', 'Mustamäe', 'Kultuurikeskus Kaja', 'E. Vilde tee 118', '12618', 59.4033, 24.6655],
            // Tallinn — Ülemiste
            ['tallinn', 'Ülemiste', 'Ülemiste City (Öpiku maja)', 'Valukoja 8', '11415', 59.4213, 24.7999],
            ['tallinn', 'Ülemiste', 'T1 Mall of Tallinn', 'Peterburi tee 2', '11415', 59.4250, 24.7959],
            ['tallinn', 'Ülemiste', 'Ülemiste Keskus', 'Suur-Sõjamäe 4', '11415', 59.4224, 24.7930],
            // Tartu
            ['tartu', 'Kesklinn', 'Teater Vanemuine', 'Vanemuise 6', '51003', 58.3772, 26.7230],
            ['tartu', 'Raadi', 'Eesti Rahva Muuseum', 'Muuseumi tee 2', '60532', 58.3964, 26.7466],
            ['tartu', 'Kesklinn', 'AHHAA teaduskeskus', 'Sadama 1', '51004', 58.3773, 26.7340],
            ['tartu', 'Kesklinn', 'Tartu Ülikooli aula', 'Ülikooli 18', '50090', 58.3810, 26.7199],
            // Pärnu
            ['parnu', 'Kesklinn', 'Pärnu Kontserdimaja', 'Aida 4', '80011', 58.3839, 24.5023],
            ['parnu', 'Kesklinn', 'Endla Teater', 'Keskväljak 1', '80010', 58.3851, 24.4970],
            // Narva
            ['narva', 'Kesklinn', 'Narva Linnus', 'Peterburi mnt 2', '20308', 59.3747, 28.2033],
            ['narva', 'Kreenholm', 'Vaba Lava Narva', 'Linda 2', '20309', 59.3780, 28.1950],
            // Riga
            ['riga', 'Centrs', 'Latvian National Opera', 'Aspazijas bulvāris 3', 'LV-1050', 56.9497, 24.1153],
            ['riga', 'Centrs', 'Splendid Palace', 'Elizabetes iela 61', 'LV-1050', 56.9555, 24.1196],
            // Helsinki
            ['helsinki', 'Kluuvi', 'Musiikkitalo', 'Mannerheimintie 13a', '00100', 60.1739, 24.9361],
            ['helsinki', 'Kluuvi', 'Oodi Central Library', 'Töölönlahdenkatu 4', '00100', 60.1738, 24.9380],
        ];
    }

    /**
     * Format tree: top level => children. Child: [key, enum_format, en, ru, et].
     */
    public static function formats()
    {
        return [
            ['music', ['Music', 'Музыка', 'Muusika'], [
                ['concert', 'CONCERT', 'Concert', 'Концерт', 'Kontsert'],
                ['show', 'SHOW', 'Show', 'Шоу', 'Show'],
            ]],
            ['learning', ['Learning', 'Обучение', 'Õpe'], [
                ['masterclass', 'MASTER_CLASS_WORKSHOP', 'Master class / workshop', 'Мастер-класс', 'Töötuba'],
                ['lecture', 'LECTURE', 'Lecture', 'Лекция', 'Loeng'],
                ['course', 'COURSE', 'Course', 'Курс', 'Kursus'],
                ['literature', 'LITERATURE_GATHERING', 'Literature evening', 'Литературный вечер', 'Kirjandusõhtu'],
            ]],
            ['arts', ['Arts & exhibitions', 'Искусство и выставки', 'Kunst ja näitused'], [
                ['expo', 'EXPO', 'Exhibition', 'Выставка', 'Näitus'],
                ['tour', 'IN_DOOR_EXCURSION', 'Guided tour', 'Экскурсия', 'Ekskursioon'],
            ]],
            ['stage', ['Theatre & stage', 'Театр и сцена', 'Teater ja lava'], [
                ['theatre', 'THEATER', 'Theatre', 'Театр', 'Teater'],
                ['standup', 'STAND_UP_SHOW', 'Stand-up', 'Стендап', 'Püstijalakomöödia'],
            ]],
            ['community', ['Community', 'Сообщество', 'Kogukond'], [
                ['networking', 'MEETUP', 'Networking & meetups', 'Нетворкинг и митапы', 'Võrgustumine'],
            ]],
            ['active', ['Active & wellness', 'Активность и велнес', 'Liikumine ja heaolu'], [
                ['wellness', 'INTERACTIVE_ACTIVITY', 'Yoga & wellness', 'Йога и велнес', 'Jooga ja heaolu'],
                ['sport', 'INTERACTIVE_ACTIVITY', 'Sport', 'Спорт', 'Sport'],
                ['outdoor', 'OUT_DOOR_EXCURSION', 'Outdoor walk', 'Прогулка на природе', 'Matk'],
            ]],
            ['kids', ['Kids & family', 'Дети и семья', 'Lapsed ja pere'], [
                ['kids', 'INTERACTIVE_ACTIVITY', 'Kids activities', 'Детские занятия', 'Lastetegevused'],
                ['camp', 'HOLIDAY_CAMP', 'Holiday camp', 'Каникулярный лагерь', 'Koolivaheaja laager'],
            ]],
        ];
    }

    /**
     * Tag tree: top => children, each [key, en, ru, et].
     */
    public static function tags()
    {
        return [
            ['music', ['Music', 'Музыка', 'Muusika'], [
                ['jazz', 'Jazz', 'Джаз', 'Džäss'], ['classical', 'Classical', 'Классика', 'Klassika'],
                ['rock', 'Rock', 'Рок', 'Rokk'], ['folk', 'Folk', 'Фолк', 'Folk'],
                ['electronic', 'Electronic', 'Электроника', 'Elektrooniline'],
            ]],
            ['learning', ['Learning', 'Обучение', 'Õpe'], [
                ['it', 'IT & coding', 'IT и программирование', 'IT ja programmeerimine'],
                ['languages', 'Languages', 'Языки', 'Keeled'], ['crafts', 'Arts & crafts', 'Рукоделие', 'Käsitöö'],
                ['cooking', 'Cooking', 'Кулинария', 'Kokandus'], ['business', 'Business', 'Бизнес', 'Äri'],
            ]],
            ['wellness', ['Wellness', 'Велнес', 'Heaolu'], [
                ['yoga', 'Yoga', 'Йога', 'Jooga'], ['meditation', 'Meditation', 'Медитация', 'Meditatsioon'],
                ['dance', 'Dance', 'Танцы', 'Tants'], ['running', 'Running', 'Бег', 'Jooksmine'],
            ]],
            ['kids', ['Kids', 'Дети', 'Lapsed'], [
                ['baby', 'Babies', 'Малыши', 'Beebid'], ['toddler', 'Toddlers', 'Дошкольники', 'Väikelapsed'],
                ['school', 'School age', 'Школьники', 'Kooliealised'],
            ]],
            ['culture', ['Culture', 'Культура', 'Kultuur'], [
                ['photo', 'Photography', 'Фотография', 'Fotograafia'], ['cinema', 'Cinema', 'Кино', 'Kino'],
                ['architecture', 'Architecture', 'Архитектура', 'Arhitektuur'], ['history', 'History', 'История', 'Ajalugu'],
                ['theatre', 'Theatre', 'Театр', 'Teater'], ['comedy', 'Comedy', 'Комедия', 'Komöödia'],
            ]],
            ['community', ['Community', 'Сообщество', 'Kogukond'], [
                ['startups', 'Startups', 'Стартапы', 'Idufirmad'], ['expats', 'Expats', 'Экспаты', 'Välismaalased'],
                ['volunteering', 'Volunteering', 'Волонтёрство', 'Vabatahtlik töö'],
                ['sport', 'Sport', 'Спорт', 'Sport'],
            ]],
        ];
    }

    /**
     * Event categories used by the generator.
     * scheduling weights: [single, multi-day, weekly, exhibition]
     */
    public static function categories()
    {
        return [
            'concert' => [
                'formats' => ['concert', 'show'], 'tags' => ['jazz', 'classical', 'rock', 'folk', 'electronic'],
                'weight' => 16, 'sched' => [70, 20, 10, 0], 'duration' => [90, 150], 'times' => ['18:00', '19:00', '19:30', '20:00', '21:00'],
                'price' => [8, 45], 'free' => 15, 'audience' => 'ADULTS', 'ages' => ['TEEN', 'ADULT', 'SENIOR'],
                'activity' => 'PERFORMING_GROUP', 'pool' => 'concert',
                'titles' => [
                    ['Jazz night', 'Джазовый вечер', 'Džässiõhtu'],
                    ['Chamber music evening', 'Вечер камерной музыки', 'Kammermuusika õhtu'],
                    ['Organ concert', 'Органный концерт', 'Orelikontsert'],
                    ['Indie rock live', 'Инди-рок вживую', 'Indie-roki kontsert'],
                    ['Estonian folk songs', 'Эстонские народные песни', 'Eesti rahvalaulud'],
                    ['Electronic sounds of Tallinn', 'Электронный Таллин', 'Tallinna elektroonika'],
                    ['Piano recital', 'Фортепианный вечер', 'Klaveriõhtu'],
                    ['Choir concert', 'Хоровой концерт', 'Koorikontsert'],
                    ['Acoustic sessions', 'Акустические сессии', 'Akustilised sessioonid'],
                    ['Baltic blues night', 'Балтийский блюз', 'Balti bluusiõhtu'],
                    ['Film music gala', 'Гала музыки из кино', 'Filmimuusika gala'],
                    ['Singer-songwriter evening', 'Вечер авторской песни', 'Laulja-laulukirjutaja õhtu'],
                ],
            ],
            'masterclass' => [
                'formats' => ['masterclass', 'course'], 'tags' => ['crafts', 'cooking', 'photo', 'it'],
                'weight' => 14, 'sched' => [45, 20, 35, 0], 'duration' => [90, 180], 'times' => ['10:00', '11:00', '14:00', '17:00', '18:30'],
                'price' => [15, 60], 'free' => 10, 'audience' => 'ADULTS', 'ages' => ['ADULT'],
                'activity' => 'LEARNING_CENTER', 'pool' => 'workshop',
                'titles' => [
                    ['Ceramics for beginners', 'Керамика для начинающих', 'Keraamika algajatele'],
                    ['Estonian cuisine workshop', 'Мастер-класс эстонской кухни', 'Eesti köögi töötuba'],
                    ['Street photography walk', 'Уличная фотография', 'Tänavafotograafia'],
                    ['Watercolour basics', 'Основы акварели', 'Akvarelli alused'],
                    ['Python in one evening', 'Python за один вечер', 'Python ühe õhtuga'],
                    ['Bread baking', 'Выпечка хлеба', 'Leivaküpsetamine'],
                    ['Knitting club', 'Клуб вязания', 'Kudumisklubi'],
                    ['Woodcarving', 'Резьба по дереву', 'Puunikerdus'],
                    ['Calligraphy', 'Каллиграфия', 'Kalligraafia'],
                    ['Coffee brewing', 'Альтернативное заваривание кофе', 'Kohvi valmistamine'],
                    ['Natural cosmetics', 'Натуральная косметика', 'Looduskosmeetika'],
                    ['UX design sprint', 'UX-дизайн-спринт', 'UX-disaini sprint'],
                ],
            ],
            'lecture' => [
                'formats' => ['lecture', 'literature'], 'tags' => ['history', 'architecture', 'business', 'languages'],
                'weight' => 11, 'sched' => [70, 10, 20, 0], 'duration' => [60, 120], 'times' => ['12:00', '17:30', '18:00', '19:00'],
                'price' => [0, 15], 'free' => 50, 'audience' => 'ADULTS', 'ages' => ['TEEN', 'ADULT', 'SENIOR'],
                'activity' => 'CONSULTANT', 'pool' => 'lecture',
                'titles' => [
                    ['History of the Hanseatic Tallinn', 'История ганзейского Таллина', 'Hansa-Tallinna ajalugu'],
                    ['Soviet modernism in architecture', 'Советский модернизм в архитектуре', 'Nõukogude modernism arhitektuuris'],
                    ['How e-Estonia works', 'Как устроена e-Эстония', 'Kuidas töötab e-Eesti'],
                    ['Estonian for beginners: first steps', 'Эстонский с нуля', 'Eesti keel algajatele'],
                    ['Poetry evening', 'Поэтический вечер', 'Luuleõhtu'],
                    ['Climate and the Baltic Sea', 'Климат и Балтийское море', 'Kliima ja Läänemeri'],
                    ['Startup funding 101', 'Финансирование стартапа', 'Idufirma rahastamine'],
                    ['Art of the 1920s', 'Искусство 1920-х', '1920. aastate kunst'],
                    ['Book club: Estonian novels', 'Книжный клуб: эстонский роман', 'Raamatuklubi: eesti romaan'],
                    ['Psychology of habits', 'Психология привычек', 'Harjumuste psühholoogia'],
                ],
            ],
            'wellness' => [
                'formats' => ['wellness'], 'tags' => ['yoga', 'meditation', 'dance'],
                'weight' => 12, 'sched' => [15, 5, 80, 0], 'duration' => [60, 90], 'times' => ['07:30', '09:00', '12:00', '18:00', '19:30'],
                'price' => [8, 20], 'free' => 10, 'audience' => 'ADULTS', 'ages' => ['ADULT', 'SENIOR'],
                'activity' => 'PRIVATE_TUTOR', 'pool' => 'wellness',
                'titles' => [
                    ['Morning yoga flow', 'Утренняя йога', 'Hommikujooga'],
                    ['Hatha yoga', 'Хатха-йога', 'Hatha jooga'],
                    ['Guided meditation', 'Медитация с ведущим', 'Juhendatud meditatsioon'],
                    ['Pilates', 'Пилатес', 'Pilates'],
                    ['Sound bath', 'Звуковая медитация', 'Helivann'],
                    ['Yin yoga', 'Инь-йога', 'Yin jooga'],
                    ['Breathwork', 'Дыхательные практики', 'Hingamisharjutused'],
                    ['Contemporary dance', 'Современный танец', 'Kaasaegne tants'],
                    ['Sauna and wellness evening', 'Вечер сауны и велнеса', 'Sauna- ja heaoluõhtu'],
                ],
            ],
            'kids' => [
                'formats' => ['kids', 'camp'], 'tags' => ['baby', 'toddler', 'school', 'crafts'],
                'weight' => 13, 'sched' => [30, 15, 50, 5], 'duration' => [45, 120], 'times' => ['10:00', '11:00', '12:00', '15:00', '16:30'],
                'price' => [5, 25], 'free' => 25, 'audience' => 'KIDS', 'ages' => ['BABY', 'TODDLER', 'PRIMARY', 'JUNIOR'],
                'activity' => 'LEARNING_CENTER', 'pool' => 'kids',
                'titles' => [
                    ['Lego robotics', 'Лего-робототехника', 'Lego robootika'],
                    ['Baby music class', 'Музыка для малышей', 'Beebimuusika'],
                    ['Little scientists', 'Юные исследователи', 'Väikesed teadlased'],
                    ['Kids art studio', 'Детская арт-студия', 'Laste kunstistuudio'],
                    ['Puppet theatre for toddlers', 'Кукольный театр для малышей', 'Nukuteater väikelastele'],
                    ['Winter holiday camp', 'Зимний лагерь на каникулах', 'Talvine koolivaheaja laager'],
                    ['Family Sunday at the museum', 'Семейное воскресенье в музее', 'Pere pühapäev muuseumis'],
                    ['Chess for kids', 'Шахматы для детей', 'Male lastele'],
                    ['Story time in three languages', 'Сказки на трёх языках', 'Muinasjutud kolmes keeles'],
                    ['Kids coding club', 'Детский клуб программирования', 'Laste programmeerimisklubi'],
                ],
            ],
            'expo' => [
                'formats' => ['expo', 'tour'], 'tags' => ['photo', 'architecture', 'history'],
                'weight' => 7, 'sched' => [15, 10, 0, 75], 'duration' => [60, 420], 'times' => ['10:00', '11:00', '12:00'],
                'price' => [0, 16], 'free' => 30, 'audience' => 'FAMILY', 'ages' => ['PRIMARY', 'TEEN', 'ADULT', 'SENIOR'],
                'activity' => 'MUSEUM', 'pool' => 'expo',
                'titles' => [
                    ['Nordic light: photography', 'Северный свет: фотография', 'Põhjamaine valgus: fotograafia'],
                    ['Tallinn through the centuries', 'Таллин сквозь века', 'Tallinn läbi sajandite'],
                    ['Contemporary Estonian painting', 'Современная эстонская живопись', 'Kaasaegne eesti maal'],
                    ['Design of the 1970s', 'Дизайн 1970-х', '1970. aastate disain'],
                    ['Guided tour of the Old Town', 'Экскурсия по Старому городу', 'Vanalinna ekskursioon'],
                    ['Maritime history tour', 'Морская история', 'Meresõidu ajaloo ekskursioon'],
                    ['Textile art', 'Текстильное искусство', 'Tekstiilikunst'],
                    ['Young artists annual', 'Ежегодная выставка молодых художников', 'Noorte kunstnike aastanäitus'],
                ],
            ],
            'networking' => [
                'formats' => ['networking'], 'tags' => ['startups', 'expats', 'business', 'volunteering'],
                'weight' => 9, 'sched' => [60, 10, 30, 0], 'duration' => [90, 180], 'times' => ['08:30', '17:30', '18:00', '18:30'],
                'price' => [0, 25], 'free' => 55, 'audience' => 'ADULTS', 'ages' => ['ADULT'],
                'activity' => 'MEETUP_ENTHUSIAST', 'pool' => 'networking',
                'titles' => [
                    ['Startup breakfast', 'Стартап-завтрак', 'Idufirmade hommikusöök'],
                    ['Expats in Tallinn meetup', 'Встреча экспатов Таллина', 'Tallinna välismaalaste kohtumine'],
                    ['Women in tech', 'Женщины в IT', 'Naised tehnoloogias'],
                    ['Product managers meetup', 'Митап продакт-менеджеров', 'Tootejuhtide kohtumine'],
                    ['Freelancers coffee', 'Кофе для фрилансеров', 'Vabakutseliste kohv'],
                    ['Volunteer fair', 'Ярмарка волонтёров', 'Vabatahtlike mess'],
                    ['Founders pitch night', 'Вечер питчей основателей', 'Asutajate pitch-õhtu'],
                    ['Language exchange', 'Языковой обмен', 'Keelevahetus'],
                ],
            ],
            'sport' => [
                'formats' => ['sport', 'outdoor'], 'tags' => ['running', 'sport'],
                'weight' => 9, 'sched' => [35, 5, 60, 0], 'duration' => [60, 120], 'times' => ['08:00', '09:00', '10:00', '18:00', '19:00'],
                'price' => [0, 15], 'free' => 40, 'audience' => 'FAMILY', 'ages' => ['TEEN', 'ADULT'],
                'activity' => 'MEETUP_ENTHUSIAST', 'pool' => 'sport',
                'titles' => [
                    ['Pirita seaside run', 'Пробежка вдоль моря в Пирита', 'Pirita mererannajooks'],
                    ['Nordic walking', 'Скандинавская ходьба', 'Kepikõnd'],
                    ['Climbing for beginners', 'Скалолазание для начинающих', 'Ronimine algajatele'],
                    ['Winter swimming', 'Зимнее плавание', 'Taliujumine'],
                    ['Bog hike near Tallinn', 'Поход по болоту под Таллином', 'Rabamatk Tallinna lähedal'],
                    ['Padel open games', 'Открытые игры в падел', 'Padeli avatud mängud'],
                    ['Cross-country skiing in Nõmme', 'Беговые лыжи в Нымме', 'Suusatamine Nõmmel'],
                    ['Volleyball evening', 'Вечер волейбола', 'Võrkpalliõhtu'],
                ],
            ],
            'theatre' => [
                'formats' => ['theatre', 'standup'], 'tags' => ['theatre', 'comedy'],
                'weight' => 9, 'sched' => [40, 50, 10, 0], 'duration' => [75, 150], 'times' => ['15:00', '18:00', '19:00', '19:30'],
                'price' => [12, 40], 'free' => 5, 'audience' => 'ADULTS', 'ages' => ['TEEN', 'ADULT', 'SENIOR'],
                'activity' => 'PERFORMING_GROUP', 'pool' => 'theatre',
                'titles' => [
                    ['The Seagull', 'Чайка', 'Kajakas'],
                    ['Improv comedy night', 'Вечер импровизации', 'Improteatri õhtu'],
                    ['Stand-up in English', 'Стендап на английском', 'Püstijalakomöödia inglise keeles'],
                    ['Truth and Justice', 'Правда и справедливость', 'Tõde ja õigus'],
                    ['Physical theatre premiere', 'Премьера пластического театра', 'Füüsilise teatri esietendus'],
                    ['Shakespeare in the courtyard', 'Шекспир во дворе', 'Shakespeare hoovis'],
                    ['Russian stand-up', 'Стендап на русском', 'Püstijalakomöödia vene keeles'],
                    ['Christmas fairy tale', 'Рождественская сказка', 'Jõulumuinasjutt'],
                ],
            ],
        ];
    }

    public static function organiserNames()
    {
        $first = ['Kaja', 'Meri', 'Lumi', 'Päike', 'Tuul', 'Kuldne', 'Rahu', 'Linnu', 'Sinine', 'Vaba',
            'Hõbe', 'Laine', 'Kask', 'Mänd', 'Täht'];
        $second = ['Stuudio', 'Kool', 'Klubi', 'Keskus', 'Ühendus', 'Kollektiiv', 'Akadeemia', 'Töökoda', 'Selts', 'Lava'];
        $names = [];
        foreach ($second as $s) {
            foreach ($first as $f) {
                $names[] = $f . ' ' . $s;
            }
        }

        return $names; // 150
    }

    public static function descriptions()
    {
        return [
            'en' => 'Join us at {venue} ({district}). {title} is organised by {organiser}. Demo event with synthetic data for the Eventify revival.',
            'ru' => 'Ждём вас в {venue} ({district}). «{title}» проводит {organiser}. Демо-событие с синтетическими данными для оживления Eventify.',
            'et' => 'Ootame teid: {venue} ({district}). Üritust „{title}“ korraldab {organiser}. Demosündmus sünteetiliste andmetega.',
        ];
    }
}
