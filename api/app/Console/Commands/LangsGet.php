<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Translation\Translator;

class LangsGet extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'langs:get {file} {locale}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Gets translations for {file} and {locale}';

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
     *
     * @return mixed
     */
    public function handle()
    {
        $file = $this->argument('file');
        $locale = $this->argument('locale');

        /** @var Translator $translator */
        $translator = app('translator');

        if (!$translator->has($file, $locale, false)) {
            $this->error("Translations file '$file' or locale '$locale' is not found");
            return;
        }

        $this->info(
            json_encode(array_dot(
                $translator->get($file, [], $locale, false)
            ), JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE)
        );

        return;
    }
}
