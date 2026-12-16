<?php

namespace App\Console\Commands;

use App\Event;
use App\Organiser;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Filesystem\Filesystem;

class SitemapGenerate extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sitemap:generate';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'XML Sitemap generator';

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
     * @throws \Throwable
     */
    public function handle()
    {
        $this->info(now()->format('H:i:s') . ' - Start sitemap generator');

        $fs = new Filesystem();
        $sitemaps = [];

        /* @var $partsEvents array */
        $partsEvents = collect(Event::published()->approved()->get())->keyBy(function ($item) {
            return $item->id . '-' . $item->slug;
        })->chunk(5000);


        $this->info(now()->format('H:i:s') . ' - Collect events');

        foreach ($partsEvents as $key => $events) {
            //Sitemap xml filename
            $loc = "sitemap_evt_$key.xml";

            //Render sitemap content
            $xml = view('sitemap', [
                'data' => $events,
                'path' => 'events/',
                'column' => 'id'
            ])->render();

            //Create sitemap object for sitemap index file
            $sitemaps[] = (object) [
                'loc' => 'https://evt.life/' . $loc,
                'lastmod' => Carbon::now()->format('c')
            ];

            //Write sitemap into file
            $fs->put(public_path($loc), $xml);
        }

        $this->info(now()->format('H:i:s') . ' - Collect organisers');

        /* @var $partsOrgs array */
        $partsOrgs = collect(Organiser::published()->get())->keyBy(function ($item) {
            return $item->alias;
        })->chunk(5000);

        foreach ($partsOrgs as $key => $organisers) {
            $loc = "sitemap_org_$key.xml";
            $xml = view('sitemap', [
                'data' => $organisers,
                'path' => '',
                'column' => 'alias'
            ])->render();
            $sitemaps[] = (object) [
                'loc' => 'https://evt.life/' . $loc,
                'lastmod' => Carbon::now()->format('c')
            ];
            $fs->put(public_path($loc), $xml);
        }

        $this->info(now()->format('H:i:s') . ' - Write sitemap');

        $xmlIndex = view('sitemapindex', compact('sitemaps'))->render();
        $fs->put(public_path('sitemap.xml'), $xmlIndex);
    }
}
