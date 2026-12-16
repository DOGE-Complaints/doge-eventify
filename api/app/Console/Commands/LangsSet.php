<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Translation\Translator;

class LangsSet extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'langs:set {file} {locale} {json}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Create a new command instance.
     *
     * @return void
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $file = $this->argument('file');
        $locale = $this->argument('locale');
        $json = json_decode($this->argument('json'));

        if ($json === null && json_last_error() !== JSON_ERROR_NONE) {
            $this->error("JSON '$json' is incorrect");
            return;
        }

        /** @var Translator $translator */
        $translator = app('translator');

//        if (!$translator->has($file, $locale, false)) {
//            $this->error("Translations file '$file' or locale '$locale' is not found");
//            return;
//        }

        $array = [];

        foreach ($json as $key => $value) {
            array_set($array, $key, $value);
        }

        $file = base_path() . "/resources/lang/$locale/$file.php";

        file_put_contents($file, '<?php' . PHP_EOL . 'return ' . var_export($array, true) . ';' . PHP_EOL);

        $this->info(
            dump($array)
        );

        return;
    }
}
